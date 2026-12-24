const MAX_WIDTH_BY_FOLDER: Record<string, number> = {
    avatars: 512,
    icons: 512,
    cards: 960,
    covers: 1440,
    blog_covers: 1440,
    screenshots: 1440,
    community_posts: 1440,
    general: 1440,
};

/**
 * Compresses image files in the browser to lightweight WebP before uploading
 * so uploads are fast, stay under serverless body limits, and save CDN storage.
 */
async function compressImageToWebP(file: File, folder: string): Promise<File> {
    if (
        typeof window === 'undefined' ||
        !file.type.startsWith('image/') ||
        file.type === 'image/gif'
    ) {
        return file;
    }

    try {
        const bitmap = await createImageBitmap(file);
        const maxDim = MAX_WIDTH_BY_FOLDER[folder] || 1440;
        const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
        const targetW = Math.max(1, Math.round(bitmap.width * scale));
        const targetH = Math.max(1, Math.round(bitmap.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            bitmap.close();
            return file;
        }

        ctx.drawImage(bitmap, 0, 0, targetW, targetH);
        bitmap.close();

        const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, 'image/webp', 0.85)
        );
        if (!blob || blob.size >= file.size) {
            return file;
        }

        const baseName = file.name.replace(/\.[^.]+$/, '') || 'upload';
        return new File([blob], `${baseName}.webp`, { type: 'image/webp' });
    } catch {
        return file;
    }
}

export const uploadFile = async (
    file: File,
    folder: string = 'general',
    resourceType: 'image' | 'video' | 'auto' = 'image'
): Promise<string> => {
    const { auth } = await import('@/lib/firebase');
    const currentUser = auth.currentUser;
    if (!currentUser) {
        throw new Error('You must be logged in to upload files.');
    }

    const idToken = await currentUser.getIdToken();
    const preparedFile =
        resourceType === 'video' ? file : await compressImageToWebP(file, folder);

    const formData = new FormData();
    formData.append('file', preparedFile);
    formData.append('folder', folder);

    try {
        const response = await fetch('/api/upload-media', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${idToken}`,
            },
            body: formData,
        });

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(data.error || 'Upload failed');
        }

        return data.url;
    } catch (error) {
        console.error('Media Upload Error:', error);
        throw error;
    }
};

// Sequential upload avoids branch-head 409 conflicts on GitHub Contents API
export const uploadMultipleFiles = async (files: File[], folder: string = 'general') => {
    const urls: string[] = [];
    for (const file of files) {
        urls.push(await uploadFile(file, folder));
    }
    return urls;
};
