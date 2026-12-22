import { v2 as cloudinary } from 'cloudinary';
import { NextResponse } from 'next/server';
import { verifyFirebaseIdToken } from '@/lib/firebase-admin';

const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY || process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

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

cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
});

export async function POST(request: Request) {
    try {
        await verifyFirebaseIdToken(request.headers.get('authorization'));
    } catch {
        return NextResponse.json({ error: 'Unauthorized: Login required' }, { status: 401 });
    }

    try {
        const body = await request.json();
        const rawParams = body?.paramsToSign || {};
        const folder = typeof rawParams.folder === 'string' && rawParams.folder.trim()
            ? rawParams.folder.trim()
            : 'general';

        if (!ALLOWED_FOLDERS.has(folder)) {
            return NextResponse.json({ error: 'Invalid upload folder' }, { status: 400 });
        }

        const timestamp = Number.isFinite(Number(rawParams.timestamp))
            ? Math.round(Number(rawParams.timestamp))
            : Math.round(Date.now() / 1000);

        const safeParamsToSign = { folder, timestamp };
        const signature = cloudinary.utils.api_sign_request(
            safeParamsToSign,
            (process.env.CLOUDINARY_API_SECRET || '') as string
        );

        return NextResponse.json({
            signature,
            cloudName,
            apiKey,
        });
    } catch {
        return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }
}
