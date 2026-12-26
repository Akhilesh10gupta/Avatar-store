import { NextResponse } from 'next/server';
import { isSuperAdminEmail, verifyFirebaseIdToken } from '@/lib/firebase-admin';

const ALLOWED_FOLDERS = new Set([
    'covers',
    'cards',
    'icons',
    'videos',
    'screenshots',
    'avatars',
    'community_posts',
    'blog_covers',
    'general',
]);

const MIME_TO_EXT: Record<string, string> = {
    'image/webp': 'webp',
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/gif': 'gif',
    'image/avif': 'avif',
    'video/mp4': 'mp4',
    'video/webm': 'webm',
};

const MAX_FILE_BYTES = 4 * 1024 * 1024; // 4 MB (fits safely inside Vercel 4.5 MB serverless body limit)

async function commitToGitHubWithRetry(
    repo: string,
    branch: string,
    token: string,
    filePath: string,
    base64Content: string,
    folder: string,
    attempts = 3
) {
    const apiUrl = `https://api.github.com/repos/${repo}/contents/${filePath}`;

    for (let i = 0; i < attempts; i++) {
        const res = await fetch(apiUrl, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/vnd.github+json',
                'Content-Type': 'application/json',
                'User-Agent': 'AvatarPlay-Media-Uploader',
            },
            body: JSON.stringify({
                message: `Upload ${folder} asset ${filePath}`,
                content: base64Content,
                branch,
            }),
        });

        if (res.ok) {
            return res.json();
        }

        // GitHub returns 409 when two uploads update the branch head simultaneously; brief jitter + retry resolves it
        if (res.status === 409 && i < attempts - 1) {
            await new Promise((r) => setTimeout(r, 250 + Math.random() * 400));
            continue;
        }

        const errText = await res.text();
        throw new Error(`GitHub upload failed (${res.status}): ${errText.slice(0, 200)}`);
    }

    throw new Error('GitHub upload failed after retries');
}

export async function POST(request: Request) {
    let decodedToken;
    try {
        decodedToken = await verifyFirebaseIdToken(request.headers.get('authorization'));
    } catch {
        return NextResponse.json({ error: 'Unauthorized: Login required' }, { status: 401 });
    }

    const repo = process.env.GITHUB_MEDIA_REPO?.trim();
    const branch = process.env.GITHUB_MEDIA_BRANCH?.trim() || 'main';
    const token = process.env.GITHUB_MEDIA_TOKEN?.trim();

    if (!repo || !token) {
        return NextResponse.json(
            { error: 'Media storage is not configured on server' },
            { status: 500 }
        );
    }

    try {
        const formData = await request.formData();
        const file = formData.get('file');
        const rawFolder = formData.get('folder');

        if (!(file instanceof File)) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 });
        }

        const folder =
            typeof rawFolder === 'string' && rawFolder.trim() ? rawFolder.trim() : 'general';
        if (!ALLOWED_FOLDERS.has(folder)) {
            return NextResponse.json({ error: 'Invalid upload folder' }, { status: 400 });
        }
        if ((folder === 'blog_covers' || folder === 'community_posts') && !isSuperAdminEmail(decodedToken.email)) {
            return NextResponse.json({ error: 'Forbidden: Admin folder only' }, { status: 403 });
        }

        if (file.size === 0 || file.size > MAX_FILE_BYTES) {
            return NextResponse.json(
                { error: 'File must be between 1 byte and 4 MB' },
                { status: 400 }
            );
        }

        const mime = (file.type || '').toLowerCase();
        const ext = MIME_TO_EXT[mime];
        if (!ext) {
            return NextResponse.json(
                { error: `Unsupported file type: ${mime || 'unknown'}` },
                { status: 400 }
            );
        }

        const uniqueId = crypto.randomUUID().replace(/-/g, '').slice(0, 10);
        const filePath = `${folder}/${Date.now()}_${uniqueId}.${ext}`;
        const base64Content = Buffer.from(await file.arrayBuffer()).toString('base64');

        const ghData = await commitToGitHubWithRetry(
            repo,
            branch,
            token,
            filePath,
            base64Content,
            folder
        );

        const ref = ghData?.commit?.sha || branch;
        const cdnUrl = `https://cdn.jsdelivr.net/gh/${repo}@${ref}/${filePath}`;

        return NextResponse.json({
            url: cdnUrl,
            path: filePath,
        });
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Upload failed';
        console.error('Upload media error:', message);
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
