'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Game } from '@/lib/firestore';
import { addGameAction, updateGameAction } from '@/app/actions/gameActions';
import { fetchItchGameMetadata } from '@/app/actions/importItchAction';
import { uploadFile, uploadMultipleFiles } from '@/lib/storage';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Loader2, Upload, X, Image as ImageIcon, Monitor, Smartphone, Layers, Sparkles, Globe, Play, ExternalLink, ShieldAlert } from 'lucide-react';
import Image from 'next/image';
import { useAuth } from '@/components/AuthProvider';
import { ACTION_GAMES } from '@/lib/action-games';

interface GameFormProps {
    initialData?: Game;
}

export default function GameForm({ initialData }: GameFormProps) {
    const router = useRouter();
    const { user: currentUser } = useAuth();
    const isSuperAdmin = currentUser?.email === 'gakhilesh946@gmail.com';
    const [loading, setLoading] = useState(false);
    const [prefilledFromInbox, setPrefilledFromInbox] = useState(false);
    const staticActionEntry = initialData?.id
        ? ACTION_GAMES.find((g) => g.id === initialData.id)
        : undefined;
    const [formData, setFormData] = useState<Partial<Game>>({
        title: initialData?.title || '',
        description: initialData?.description || '',
        genre: initialData?.genre || '',
        developer: initialData?.developer || '',
        releaseDate: initialData?.releaseDate || '',
        platform: initialData?.platform || 'PC', // Default to PC if missing
        downloadLinkPC: initialData?.downloadLinkPC || initialData?.downloadLink || '', // Fallback to legacy link
        downloadLinkAndroid: initialData?.downloadLinkAndroid || '',
        webPlayUrl: initialData?.webPlayUrl || '',
        webPlayUrlAlternate: initialData?.webPlayUrlAlternate || '',
        openInNewTab: Boolean(initialData?.openInNewTab),
        mobileOrientation: initialData?.mobileOrientation || 'auto',
        hiddenFromHome: Boolean(initialData?.hiddenFromHome ?? staticActionEntry),
        showIn3dAction: Boolean(initialData?.showIn3dAction ?? (staticActionEntry || initialData?.hiddenFromHome)),
        showInIndianGames: Boolean(initialData?.showInIndianGames),
        markAsNew3d: Boolean(initialData?.markAsNew3d ?? staticActionEntry?.isNew),
        actionCategory: initialData?.actionCategory || staticActionEntry?.category || 'Action & Sports',
        coverImage: initialData?.coverImage || '',
        cardImage: initialData?.cardImage || '',
        icon: initialData?.icon || '',
        gameplayVideo: initialData?.gameplayVideo || '',
        screenshots: initialData?.screenshots || [],
        systemRequirements: initialData?.systemRequirements || {
            os: 'Windows 10',
            processor: '',
            memory: '',
            graphics: '',
            storage: '',
        },
        systemRequirementsAndroid: initialData?.systemRequirementsAndroid || {
            os: '',
            processor: '',
            memory: '',
            storage: '',
        },
    });

    const [coverFile, setCoverFile] = useState<File | null>(null);
    const [cardFile, setCardFile] = useState<File | null>(null);
    const [iconFile, setIconFile] = useState<File | null>(null);
    const [screenshotFiles, setScreenshotFiles] = useState<File[]>([]);
    const [videoFile, setVideoFile] = useState<File | null>(null);

    // Itch.io Import States
    const [itchUrl, setItchUrl] = useState('');
    const [importingItch, setImportingItch] = useState(false);
    const [importStatus, setImportStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    // Pre-fill when Super Admin clicks "Import to Game Form" from Inbox
    useEffect(() => {
        if (initialData?.id || typeof window === 'undefined') return;
        const raw = window.sessionStorage.getItem('avatarplay_inbox_import');
        if (!raw) return;
        try {
            const parsed = JSON.parse(raw);
            setFormData(prev => ({
                ...prev,
                ...parsed,
            }));
            setPrefilledFromInbox(true);
            window.sessionStorage.removeItem('avatarplay_inbox_import');
        } catch {
            // Ignore malformed draft payload
        }
    }, [initialData?.id]);

    const handleItchImport = async () => {
        if (!itchUrl.trim()) return;
        setImportingItch(true);
        setImportStatus(null);

        try {
            const res = await fetchItchGameMetadata(itchUrl);
            if (res.success && res.data) {
                const itch = res.data;
                setFormData(prev => ({
                    ...prev,
                    title: itch.title || prev.title,
                    description: itch.description || prev.description,
                    developer: itch.developer || prev.developer,
                    genre: itch.genre || prev.genre,
                    releaseDate: itch.releaseDate || prev.releaseDate,
                    platform: itch.platform,
                    coverImage: itch.coverImage || prev.coverImage,
                    icon: itch.coverImage || prev.icon,
                    screenshots: itch.screenshots?.length ? itch.screenshots : prev.screenshots,
                    webPlayUrl: itch.webPlayUrl || '',
                    webPlayUrlAlternate: itch.webPlayUrlAlternate || '',
                    downloadLinkPC: itch.downloadLinkPC || '',
                    downloadLinkAndroid: itch.downloadLinkAndroid || '',
                }));

                const platformLabel = itch.platform === 'Web' 
                    ? '🌐 Online Web Game' 
                    : itch.platform === 'Android' 
                    ? '📱 Android Download Game' 
                    : itch.platform === 'Both' 
                    ? '💻📱 PC & Android Game' 
                    : '💻 PC / Windows Download Game';

                setImportStatus({
                    type: 'success',
                    message: `✅ "${itch.title}" imported as ${platformLabel}! Ready to save.`
                });
            } else {
                setImportStatus({
                    type: 'error',
                    message: res.error || 'Failed to import itch.io game.'
                });
            }
        } catch (err: any) {
            setImportStatus({
                type: 'error',
                message: err.message || 'An unexpected error occurred while fetching.'
            });
        } finally {
            setImportingItch(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        if (name.startsWith('sys_')) {
            const field = name.replace('sys_', '');
            setFormData(prev => ({
                ...prev,
                systemRequirements: {
                    ...prev.systemRequirements!,
                    [field]: value
                }
            }));
        } else if (name.startsWith('android_')) {
            const field = name.replace('android_', '');
            setFormData(prev => ({
                ...prev,
                systemRequirementsAndroid: {
                    ...prev.systemRequirementsAndroid!,
                    os: prev.systemRequirementsAndroid?.os || '',
                    processor: prev.systemRequirementsAndroid?.processor || '',
                    memory: prev.systemRequirementsAndroid?.memory || '',
                    storage: prev.systemRequirementsAndroid?.storage || '',
                    [field]: value
                }
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'cover' | 'card' | 'icon' | 'screenshots' | 'video') => {
        if (e.target.files && e.target.files.length > 0) {
            if (type === 'cover') setCoverFile(e.target.files[0]);
            if (type === 'card') setCardFile(e.target.files[0]);
            if (type === 'icon') setIconFile(e.target.files[0]);
            if (type === 'video') setVideoFile(e.target.files[0]);
            if (type === 'screenshots') setScreenshotFiles(Array.from(e.target.files));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            let coverUrl = formData.coverImage;
            let cardUrl = formData.cardImage;
            let iconUrl = formData.icon;
            let gameplayVideoUrl = formData.gameplayVideo;
            let screenshotUrls = formData.screenshots || [];

            if (coverFile) {
                coverUrl = await uploadFile(coverFile, 'covers');
            }
            if (cardFile) {
                console.log("Uploading card file...", cardFile.name);
                cardUrl = await uploadFile(cardFile, 'cards');
                console.log("Card file uploaded, URL:", cardUrl);
            }
            if (iconFile) {
                iconUrl = await uploadFile(iconFile, 'icons');
            }
            if (videoFile) {
                // Upload video with resourceType 'video'
                gameplayVideoUrl = await uploadFile(videoFile, 'videos', 'video');
            }
            if (screenshotFiles.length > 0) {
                const newScreenshots = await uploadMultipleFiles(screenshotFiles, 'screenshots');
                screenshotUrls = [...screenshotUrls, ...newScreenshots];
            }

            // Get current user ID
            const { auth } = await import('@/lib/firebase'); // Dynamic import to avoid SSR issues if any, though regular import is fine too
            const user = auth.currentUser;

            if (!user) {
                alert("You must be logged in to create a game.");
                setLoading(false);
                return;
            }

            const gameData = {
                ...formData,
                coverImage: coverUrl || '',
                cardImage: cardUrl || '',
                icon: iconUrl || '',
                gameplayVideo: gameplayVideoUrl || '',
                screenshots: screenshotUrls,
                openInNewTab: Boolean(formData.openInNewTab),
                mobileOrientation: formData.mobileOrientation || 'auto',
                ...(isSuperAdmin
                    ? {
                          hiddenFromHome: Boolean(formData.hiddenFromHome),
                          showIn3dAction: Boolean(formData.showIn3dAction),
                          showInIndianGames: Boolean(formData.showInIndianGames),
                          markAsNew3d: Boolean(formData.markAsNew3d),
                          actionCategory: formData.actionCategory || 'Action & Sports',
                      }
                    : {}),
                // Ensure legacy field is filled if needed, or rely on new fields
                downloadLink: formData.downloadLinkPC || formData.downloadLinkAndroid || '',
                userId: user.uid, // Save owner ID
            } as Game;

            const idToken = await user.getIdToken();

            const result = initialData?.id
                ? await updateGameAction(initialData.id, gameData, idToken)
                : await addGameAction(gameData, idToken);

            if (result?.moderationStatus === 'pending') {
                alert("Game submitted for review! It will go live on Avatar Play once approved by Super Admin.");
            }

            router.push('/admin');
            router.refresh();
        } catch (error: any) {
            console.error("Error saving game:", error);
            alert(error?.message || "Failed to save game. Check console for details.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl mx-auto pb-20">
            {prefilledFromInbox && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>Pre-filled from Super Admin Inbox submission! Review placement &amp; images below, then click Create Game.</span>
                </div>
            )}
            {/* Quick 1-Click Import from Itch.io */}
            <div className="rounded-2xl border border-red-500/30 bg-gradient-to-r from-red-500/10 via-secondary/40 to-cyan-500/10 p-5 space-y-3 shadow-lg">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-red-600 flex items-center justify-center text-white font-black text-xs shadow-md">
                        itch
                    </div>
                    <div>
                        <h3 className="font-bold text-base flex items-center gap-1.5 text-foreground">
                            <span>1-Click Auto-Import from Itch.io</span>
                            <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
                        </h3>
                        <p className="text-xs text-muted-foreground">
                            Paste an itch.io game link to automatically fill Title, Cover Image, Screenshots, Description, and Play/Download links.
                        </p>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <Input
                        type="url"
                        value={itchUrl}
                        onChange={(e) => setItchUrl(e.target.value)}
                        placeholder="https://creator.itch.io/game-name"
                        className="bg-background/80 text-sm flex-1"
                    />
                    <Button
                        type="button"
                        onClick={handleItchImport}
                        disabled={importingItch || !itchUrl.trim()}
                        className="shrink-0 bg-red-600 hover:bg-red-700 text-white font-semibold flex items-center justify-center gap-2 shadow-md cursor-pointer"
                    >
                        {importingItch ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Importing...</span>
                            </>
                        ) : (
                            <>
                                <Sparkles className="w-4 h-4" />
                                <span>Fetch & Auto-Fill</span>
                            </>
                        )}
                    </Button>
                </div>

                {importStatus && (
                    <div className={`text-xs px-3 py-2 rounded-lg flex items-center gap-2 ${
                        importStatus.type === 'success' 
                            ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-medium' 
                            : 'bg-destructive/10 border border-destructive/30 text-destructive font-medium'
                    }`}>
                        {importStatus.message}
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold border-b border-border/50 pb-2">Basic Info</h3>
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Game Title</label>
                        <Input name="title" value={formData.title} onChange={handleChange} required placeholder="e.g. Cyberpunk 2077" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Genre</label>
                        <Input name="genre" value={formData.genre} onChange={handleChange} required placeholder="e.g. RPG" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Developer</label>
                        <Input name="developer" value={formData.developer} onChange={handleChange} required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Release Date</label>
                            <Input name="releaseDate" value={formData.releaseDate} onChange={handleChange} required placeholder="YYYY" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Platform</label>
                            <div className="relative">
                                <select
                                    name="platform"
                                    value={formData.platform || 'PC'}
                                    onChange={handleChange}
                                    className="flex h-10 w-full rounded-md border border-input bg-secondary/50 px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                >
                                    <option value="PC">PC (Windows)</option>
                                    <option value="Android">Android</option>
                                    <option value="Both">Both (PC & Android)</option>
                                    <option value="Web">Web / Browser Game (Online Play)</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            required
                            className="flex min-h-[120px] w-full rounded-md border border-input bg-secondary/50 px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            placeholder="Game description..."
                        />
                    </div>
                </div>

                <div className="space-y-4">
                    <h3 className="text-lg font-semibold border-b border-border/50 pb-2">Assets & Links</h3>

                    {/* Icon Upload ... (Kept same logic, just minor style check) */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Game Icon</label>
                        <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-4">
                                {formData.icon && !iconFile && (
                                    <div className="relative w-12 h-12 rounded bg-secondary overflow-hidden shrink-0">
                                        <Image src={formData.icon} alt="icon" fill className="object-cover" />
                                    </div>
                                )}
                                <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'icon')} className="text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary/20 file:text-primary hover:file:bg-primary/30 w-full" />
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">OR</span>
                                <Input name="icon" value={formData.icon} onChange={handleChange} placeholder="Paste Image URL here" className="text-xs h-8" />
                            </div>
                        </div>
                    </div>

                    {/* Cover Upload */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Cover Image</label>
                        <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-4">
                                {formData.coverImage && !coverFile && (
                                    <div className="relative w-24 h-14 rounded bg-secondary overflow-hidden shrink-0">
                                        <Image src={formData.coverImage} alt="cover" fill className="object-cover" />
                                    </div>
                                )}
                                <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'cover')} className="text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary/20 file:text-primary hover:file:bg-primary/30 w-full" />
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">OR</span>
                                <Input name="coverImage" value={formData.coverImage} onChange={handleChange} placeholder="Paste Cover Image URL here" className="text-xs h-8" />
                            </div>
                        </div>
                    </div>

                    {/* Card Image Upload (Optional) */}
                    <div className="space-y-2 pt-2 border-t border-border/50">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-medium flex items-center gap-2">
                                Card Image <span className="text-xs text-muted-foreground font-normal">(Optional)</span>
                            </label>
                            <span className="text-[10px] text-muted-foreground bg-secondary/50 px-2 py-0.5 rounded">
                                Recommended: 3:4 Ratio (e.g. 600x800)
                            </span>
                        </div>

                        <div className="p-3 bg-secondary/20 rounded-lg border border-border/50">
                            <div className="flex flex-col gap-3">
                                <p className="text-xs text-muted-foreground">
                                    If you upload a specific card image, we will use it directly.
                                    <br />
                                    <span className="text-primary/80">Otherwise, our AI will automatically generate a perfect 3:4 card from your Cover Image.</span>
                                </p>

                                <div className="flex items-center gap-4">
                                    {(formData.cardImage || cardFile) ? (
                                        <div className="relative w-16 h-20 rounded bg-black/40 overflow-hidden shrink-0 border border-white/10 shadow-lg">
                                            {/* Preview: prioritizing local file blob if needed */}
                                            {cardFile ? (
                                                <Image src={URL.createObjectURL(cardFile)} alt="preview" fill className="object-cover" />
                                            ) : (
                                                <Image src={formData.cardImage!} alt="card" fill className="object-cover" />
                                            )}
                                        </div>
                                    ) : (
                                        // "Empty" state showing AI Preview
                                        <div className="relative w-16 h-20 rounded bg-gradient-to-br from-indigo-500/20 to-purple-500/20 overflow-hidden shrink-0 border border-white/5 flex items-center justify-center">
                                            <Sparkles className="w-6 h-6 text-purple-400 opacity-80" />
                                        </div>
                                    )}

                                    <div className="flex-1 flex flex-col gap-2">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) => handleFileChange(e, 'card')}
                                            className="text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary/20 file:text-primary hover:file:bg-primary/30 w-full"
                                        />
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs text-muted-foreground">OR</span>
                                            <Input name="cardImage" value={formData.cardImage || ''} onChange={handleChange} placeholder="Paste Card Image URL" className="text-xs h-8" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Dynamic Download Links */}
                    <div className="p-4 bg-secondary/20 rounded-lg border border-border/50 space-y-4">
                        {/* Web / Online Play Link */}
                        {(formData.platform === 'Web' || formData.webPlayUrl !== undefined) && (
                            <>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium flex items-center justify-between">
                                        <span className="flex items-center gap-2">
                                            <Globe className="w-4 h-4 text-cyan-400" />
                                            Play Online URL (Primary Link) {formData.platform === 'Web' ? <span className="text-red-400 font-bold">*</span> : <span className="text-xs text-muted-foreground">(Optional)</span>}
                                        </span>
                                        <span className="text-xs text-muted-foreground">e.g. https://fightkaro.com</span>
                                    </label>
                                    <Input
                                        name="webPlayUrl"
                                        value={formData.webPlayUrl || ''}
                                        onChange={handleChange}
                                        required={formData.platform === 'Web'}
                                        placeholder="https://fightkaro.com or https://example.com/game"
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Main link for users to play directly in browser.
                                    </p>
                                </div>

                                <div className="space-y-2 pt-2 border-t border-border/30">
                                    <label className="text-sm font-medium flex items-center justify-between">
                                        <span className="flex items-center gap-2">
                                            <Globe className="w-4 h-4 text-emerald-400" />
                                            Alternate Play URL (Mirror / Backup Link) <span className="text-xs text-muted-foreground">(Optional)</span>
                                        </span>
                                        <span className="text-xs text-muted-foreground">e.g. Server 2 / Embed Link</span>
                                    </label>
                                    <Input
                                        name="webPlayUrlAlternate"
                                        value={formData.webPlayUrlAlternate || ''}
                                        onChange={handleChange}
                                        placeholder="https://backup.fightkaro.com or https://itch.io/embed/..."
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        If primary link refused to connect or is blocked in iframe, users can switch to this alternate link or play via Server 2.
                                    </p>
                                </div>

                                <div className="pt-2 border-t border-border/30">
                                    <label className="flex items-start gap-3 rounded-lg border border-amber-500/25 bg-amber-500/5 p-3 cursor-pointer hover:bg-amber-500/10 transition-colors">
                                        <input
                                            type="checkbox"
                                            checked={Boolean(formData.openInNewTab)}
                                            onChange={(e) => setFormData((prev) => ({ ...prev, openInNewTab: e.target.checked }))}
                                            className="mt-0.5 h-4 w-4 rounded border-white/20 accent-amber-500 cursor-pointer shrink-0"
                                        />
                                        <div className="space-y-0.5">
                                            <span className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                                                <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                                                Open directly in New Tab (instead of iframe embed)
                                            </span>
                                            <p className="text-xs text-muted-foreground">
                                                Tick only when the game site blocks iframe embeds (e.g. X-Frame-Options / frame-ancestors). Leave unchecked for normal embedded play.
                                            </p>
                                        </div>
                                    </label>
                                </div>

                                {!formData.openInNewTab && (
                                    <div className="space-y-2 pt-2 border-t border-border/30">
                                        <label className="text-sm font-medium flex items-center justify-between">
                                            <span className="flex items-center gap-2">
                                                <Smartphone className="w-4 h-4 text-cyan-400" />
                                                Mobile Fullscreen Orientation
                                            </span>
                                            <span className="text-xs text-muted-foreground">Mobile Only</span>
                                        </label>
                                        <select
                                            name="mobileOrientation"
                                            value={formData.mobileOrientation || 'auto'}
                                            onChange={handleChange}
                                            className="flex h-10 w-full rounded-md border border-input bg-secondary/50 px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                        >
                                            <option value="auto">Auto / Responsive (Default - No forced rotate)</option>
                                            <option value="landscape">Landscape (Auto-rotate phone on Fullscreen)</option>
                                            <option value="portrait">Portrait (Keep vertical on Fullscreen)</option>
                                        </select>
                                        <p className="text-xs text-muted-foreground">
                                            Only applies on mobile phones when the user taps Fullscreen. Exits back to Portrait on Back/Exit. Desktop is unaffected.
                                        </p>
                                    </div>
                                )}
                            </>
                        )}

                        {(formData.platform === 'PC' || formData.platform === 'Both') && (
                            <div className="space-y-2">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <Monitor className="w-4 h-4 text-primary" />
                                    PC Download Link
                                </label>
                                <Input
                                    name="downloadLinkPC"
                                    value={formData.downloadLinkPC}
                                    onChange={handleChange}
                                    required={formData.platform === 'PC'}
                                    placeholder="https://drive.google.com/.../game.exe"
                                />
                            </div>
                        )}

                        {(formData.platform === 'Android' || formData.platform === 'Both') && (
                            <div className="space-y-2">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <Smartphone className="w-4 h-4 text-green-500" />
                                    Android Download Link
                                </label>
                                <Input
                                    name="downloadLinkAndroid"
                                    value={formData.downloadLinkAndroid}
                                    onChange={handleChange}
                                    required={formData.platform === 'Android'}
                                    placeholder="https://drive.google.com/.../game.apk"
                                />
                            </div>
                        )}
                    </div>

                    {/* Gameplay Video Upload */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Gameplay Video</label>
                        <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-4">
                                {formData.gameplayVideo && !videoFile && (
                                    <div className="relative w-full max-w-[200px] aspect-video rounded bg-black overflow-hidden shrink-0 flex items-center justify-center">
                                        <video src={formData.gameplayVideo} className="w-full h-full object-cover" muted />
                                    </div>
                                )}
                                <input type="file" accept="video/*" onChange={(e) => handleFileChange(e, 'video')} className="text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary/20 file:text-primary hover:file:bg-primary/30 w-full" />
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">OR</span>
                                <Input name="gameplayVideo" value={formData.gameplayVideo} onChange={handleChange} placeholder="Paste Video, YouTube or Instagram Reel URL here" className="text-xs h-8" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Screenshots Section */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b border-border/50 pb-2 flex items-center justify-between">
                    <span>Screenshots</span>
                    <span className="text-xs font-normal text-muted-foreground">Upload multiple images</span>
                </h3>
                <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, 'screenshots')}
                    className="w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary/20 file:text-primary hover:file:bg-primary/30"
                />

                {/* Existing Screenshots Preview */}
                {formData.screenshots && formData.screenshots.length > 0 && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                        {formData.screenshots.map((shot, idx) => (
                            <div key={idx} className="relative aspect-video rounded overflow-hidden group">
                                <Image src={shot} alt="screenshot" fill className="object-cover" />
                                <button
                                    type="button"
                                    className="absolute top-1 right-1 bg-destructive p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={() => setFormData(prev => ({ ...prev, screenshots: prev.screenshots!.filter((_, i) => i !== idx) }))}
                                >
                                    <X className="w-3 h-3 text-white" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* PC System Requirements */}
            {(formData.platform === 'PC' || formData.platform === 'Both') && (
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold border-b border-border/50 pb-2 flex items-center gap-2">
                        <Monitor className="w-5 h-5 text-primary" />
                        PC System Requirements
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">OS</label>
                            <Input name="sys_os" value={formData.systemRequirements?.os} onChange={handleChange} placeholder="Windows 10 64-bit" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Processor</label>
                            <Input name="sys_processor" value={formData.systemRequirements?.processor} onChange={handleChange} placeholder="Intel Core i5..." />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Memory</label>
                            <Input name="sys_memory" value={formData.systemRequirements?.memory} onChange={handleChange} placeholder="8 GB RAM" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Graphics</label>
                            <Input name="sys_graphics" value={formData.systemRequirements?.graphics} onChange={handleChange} placeholder="NVIDIA GeForce GTX..." />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Storage</label>
                            <Input name="sys_storage" value={formData.systemRequirements?.storage} onChange={handleChange} placeholder="50 GB available space" />
                        </div>
                    </div>
                </div>
            )}

            {/* Android System Requirements */}
            {(formData.platform === 'Android' || formData.platform === 'Both') && (
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold border-b border-border/50 pb-2 flex items-center gap-2">
                        <Smartphone className="w-5 h-5 text-green-500" />
                        Android System Requirements
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Android Version (OS)</label>
                            <Input name="android_os" value={formData.systemRequirementsAndroid?.os || ''} onChange={handleChange} placeholder="Android 10+" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Processor (Chipset)</label>
                            <Input name="android_processor" value={formData.systemRequirementsAndroid?.processor || ''} onChange={handleChange} placeholder="Snapdragon 8 Gen 2 / MediaTek..." />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Memory (RAM)</label>
                            <Input name="android_memory" value={formData.systemRequirementsAndroid?.memory || ''} onChange={handleChange} placeholder="8 GB RAM" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Storage Space</label>
                            <Input name="android_storage" value={formData.systemRequirementsAndroid?.storage || ''} onChange={handleChange} placeholder="4 GB available space" />
                        </div>
                    </div>
                </div>
            )}

            {isSuperAdmin && (
                <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/5 p-5 space-y-4">
                    <div className="flex items-center gap-2 text-cyan-300 font-bold text-sm">
                        <ShieldAlert className="w-4 h-4" />
                        <span>Super Admin Placement &amp; /3d-action Controls</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Where to Show This Game</label>
                            <select
                                value={
                                    formData.showIn3dAction && formData.hiddenFromHome
                                        ? '3d-action'
                                        : formData.showIn3dAction
                                        ? 'both'
                                        : 'home'
                                }
                                onChange={(e) => {
                                    const mode = e.target.value;
                                    setFormData((prev) => ({
                                        ...prev,
                                        hiddenFromHome: mode === '3d-action',
                                        showIn3dAction: mode === '3d-action' || mode === 'both',
                                        markAsNew3d: mode === 'home' ? false : (prev.markAsNew3d ?? true),
                                    }));
                                }}
                                className="flex h-10 w-full rounded-md border border-input bg-secondary/50 px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                            >
                                <option value="home">Home Page + Store (Default)</option>
                                <option value="3d-action">3D Action Page Only (Hidden from Home)</option>
                                <option value="both">Both Home Page + 3D Action Page</option>
                            </select>
                            <p className="text-xs text-muted-foreground">
                                Choose &ldquo;3D Action Page Only&rdquo; to keep the Home Page clean while featuring the game on /3d-action.
                            </p>

                            <label className="flex items-center gap-2 pt-1 text-xs text-amber-300 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={Boolean(formData.showInIndianGames)}
                                    onChange={(e) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            showInIndianGames: e.target.checked,
                                        }))
                                    }
                                    className="h-4 w-4 rounded accent-amber-500"
                                />
                                <span>Show on Indian Games page (/indian-games)</span>
                            </label>
                        </div>

                        {formData.showIn3dAction && (
                            <div className="space-y-2">
                                <label className="text-sm font-medium">3D Action Category</label>
                                <select
                                    value={formData.actionCategory || 'Action & Sports'}
                                    onChange={(e) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            actionCategory: e.target.value as any,
                                        }))
                                    }
                                    className="flex h-10 w-full rounded-md border border-input bg-secondary/50 px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                >
                                    <option value="Action & Sports">Action &amp; Sports</option>
                                    <option value="Racing & Drift">Racing &amp; Drift</option>
                                    <option value="Open World">Open World</option>
                                </select>

                                <label className="flex items-center gap-2 pt-2 text-xs text-slate-300 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={Boolean(formData.markAsNew3d)}
                                        onChange={(e) =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                markAsNew3d: e.target.checked,
                                            }))
                                        }
                                        className="h-4 w-4 rounded accent-cyan-500"
                                    />
                                    <span>Feature in &ldquo;Newly Added · Fresh Drops&rdquo; spotlight</span>
                                </label>
                            </div>
                        )}
                    </div>
                </div>
            )}

            <div className="flex justify-end pt-6">
                <Button type="submit" size="lg" isLoading={loading}>
                    {initialData ? 'Update Game' : 'Create Game'}
                </Button>
            </div>
        </form>
    );
}
