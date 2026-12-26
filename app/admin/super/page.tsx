'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import {
    getAllGamesAdminAction,
    getAdminOverviewStatsAction,
    getContactMessagesAction,
    getSubscribersAction,
    getAllUsersAction,
    getAllBlogPostsAdminAction,
    updateBlogPostAdminAction,
    deleteBlogPostAdminAction,
    updateContactMessageStatusAction,
    moderateGameAction
} from '@/app/actions/adminActions';
import { deleteGameAction } from '@/app/actions/gameActions';
import { deletePostAction, getPostsAction } from '@/app/actions/communityActions';
import { Game, ContactMessage, UserProfile, Post } from '@/lib/firestore';
import { ACTION_GAMES } from '@/lib/action-games';
import { useRouter } from 'next/navigation';
import { Monitor, Smartphone, Download, Star, Users, ArrowUpRight, ShieldAlert, Mail, User, Trash2, Pencil, BookOpen, Loader2, RefreshCw, Check, X, Clock, Flame, Copy, FilePlus2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

// ALLOWED ADMIN EMAILS
const ADMIN_EMAILS = ['gakhilesh946@gmail.com'];

export default function SuperAdminPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [games, setGames] = useState<any[]>([]);
    const [subscribers, setSubscribers] = useState<any[]>([]);
    const [messages, setMessages] = useState<any[]>([]);
    const [users, setUsers] = useState<any[]>([]);
    const [posts, setPosts] = useState<any[]>([]);
    const [blogs, setBlogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Blog Editing Modal State
    const [editingBlog, setEditingBlog] = useState<any | null>(null);
    const [editBlogForm, setEditBlogForm] = useState({
        title: '',
        description: '',
        category: 'Technology',
        coverImage: ''
    });
    const [blogImageFile, setBlogImageFile] = useState<File | null>(null);
    const [savingBlog, setSavingBlog] = useState(false);

    // Pagination State
    const [activeTab, setActiveTab] = useState<'games' | 'subscribers' | 'inbox' | 'users' | 'posts' | 'blogs'>('games');
    const [gameFilter, setGameFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
    const [moderatingGameId, setModeratingGameId] = useState<string | null>(null);
    const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
    const [inboxFilter, setInboxFilter] = useState<'all' | 'new' | 'pending' | 'approved' | 'rejected'>('all');
    const [msgDrafts, setMsgDrafts] = useState<Record<string, { status: string; reason: string }>>({});
    const [savingMsgId, setSavingMsgId] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // Lazy-loading & quota-saving state
    const [overviewLoaded, setOverviewLoaded] = useState(false);
    const [tabLoading, setTabLoading] = useState(false);
    const [loadedTabs, setLoadedTabs] = useState<Record<'games' | 'subscribers' | 'inbox' | 'users' | 'posts' | 'blogs', boolean>>({
        games: false,
        subscribers: false,
        inbox: false,
        users: false,
        posts: false,
        blogs: false
    });
    const [tabCounts, setTabCounts] = useState<Record<'games' | 'subscribers' | 'inbox' | 'users' | 'posts' | 'blogs', number>>({
        games: 0,
        subscribers: 0,
        inbox: 0,
        users: 0,
        posts: 0,
        blogs: 0
    });

    // Stats
    const [stats, setStats] = useState({
        totalGames: 0,
        totalDownloads: 0,
        totalSubscribers: 0,
        avgRating: 0,
        totalUsers: 0
    });

    const isAdmin = Boolean(user?.email && ADMIN_EMAILS.includes(user.email));

    useEffect(() => {
        if (!authLoading && !isAdmin) {
            // Redirect unauthorized users before any admin DB calls
            router.push('/');
        }
    }, [authLoading, isAdmin, router]);

    useEffect(() => {
        if (authLoading || !isAdmin || !user || overviewLoaded) return;

        const loadOverview = async () => {
            try {
                const idToken = await user.getIdToken();
                const overview = await getAdminOverviewStatsAction(idToken, true);
                if (overview) {
                    setGames(overview.games);
                    setStats({
                        totalGames: overview.counts.games,
                        totalDownloads: overview.counts.downloads,
                        totalSubscribers: overview.counts.subscribers,
                        avgRating: overview.counts.avgRating,
                        totalUsers: overview.counts.users
                    });
                    setTabCounts({
                        games: overview.counts.games,
                        users: overview.counts.users,
                        posts: overview.counts.posts,
                        blogs: overview.counts.blogs,
                        subscribers: overview.counts.subscribers,
                        inbox: overview.counts.messages
                    });
                    setLoadedTabs(prev => ({ ...prev, games: true }));
                }
            } catch (e) {
                console.error(e);
            } finally {
                setOverviewLoaded(true);
                setLoading(false);
            }
        };
        loadOverview();
    }, [authLoading, isAdmin, user, overviewLoaded]);

    const fetchTabData = useCallback(async (
        tab: 'games' | 'subscribers' | 'inbox' | 'users' | 'posts' | 'blogs',
        forceRefresh: boolean = false
    ) => {
        if (!isAdmin || !user) return;
        if (!forceRefresh && loadedTabs[tab]) return;

        setTabLoading(true);
        try {
            const idToken = await user.getIdToken();
            if (tab === 'games') {
                const gamesData = await getAllGamesAdminAction(idToken, forceRefresh);
                setGames(gamesData);
                const totalDl = gamesData.reduce((acc: number, g: any) => acc + (g.downloadCount || 0), 0);
                const avgR = gamesData.length > 0
                    ? gamesData.reduce((acc: number, g: any) => acc + (g.rating || 0), 0) / gamesData.length
                    : 0;
                setStats(prev => ({ ...prev, totalGames: gamesData.length, totalDownloads: totalDl, avgRating: avgR }));
                setTabCounts(prev => ({ ...prev, games: gamesData.length }));
            } else if (tab === 'users') {
                const usersData = await getAllUsersAction(idToken, 100);
                setUsers(usersData);
            } else if (tab === 'posts') {
                const postsData = await getPostsAction(1, 100);
                setPosts(postsData);
            } else if (tab === 'blogs') {
                const blogsData = await getAllBlogPostsAdminAction(idToken);
                setBlogs(blogsData);
                setTabCounts(prev => ({ ...prev, blogs: blogsData.length }));
            } else if (tab === 'subscribers') {
                const subscribersData = await getSubscribersAction(idToken, 100);
                setSubscribers(subscribersData);
            } else if (tab === 'inbox') {
                const messagesData = await getContactMessagesAction(idToken);
                setMessages(messagesData);
                setTabCounts(prev => ({ ...prev, inbox: messagesData.length }));
            }
            setLoadedTabs(prev => ({ ...prev, [tab]: true }));
        } catch (e) {
            console.error(`Error loading ${tab}:`, e);
        } finally {
            setTabLoading(false);
        }
    }, [isAdmin, user, loadedTabs]);

    useEffect(() => {
        if (!authLoading && isAdmin && overviewLoaded) {
            fetchTabData(activeTab, false);
        }
    }, [activeTab, authLoading, isAdmin, overviewLoaded, fetchTabData]);

    // Reset page on tab change
    useEffect(() => {
        setCurrentPage(1);
    }, [activeTab]);

    const handleDeleteGame = async (id: string, title: string) => {
        if (!user) return;
        if (confirm(`SUPER ADMIN ACTION:\nAre you sure you want to PERMANENTLY DELETE the game "${title}"? This cannot be undone.`)) {
            try {
                const idToken = await user.getIdToken();
                await deleteGameAction(id, idToken);
                setGames(prev => prev.filter(g => g.id !== id));
                setTabCounts(prev => ({ ...prev, games: Math.max(0, prev.games - 1) }));
                setStats(prev => ({ ...prev, totalGames: Math.max(0, prev.totalGames - 1) }));
                alert("Game deleted successfully.");
            } catch (e) {
                console.error(e);
                alert("Failed to delete game.");
            }
        }
    };

    const handleDeletePost = async (id: string) => {
        if (confirm("SUPER ADMIN ACTION:\nAre you sure you want to delete this post?")) {
            try {
                await deletePostAction(id);
                setPosts(prev => prev.filter(p => p.id !== id));
                setTabCounts(prev => ({ ...prev, posts: Math.max(0, prev.posts - 1) }));
                alert("Post deleted successfully.");
            } catch (e) {
                console.error(e);
                alert("Failed to delete post.");
            }
        }
    };

    const handleDeleteBlog = async (id: string, title: string) => {
        if (!user) return;
        if (confirm(`SUPER ADMIN ACTION:\nAre you sure you want to delete the blog post "${title}"?`)) {
            try {
                const idToken = await user.getIdToken();
                await deleteBlogPostAdminAction(idToken, id);
                setBlogs(prev => prev.filter(b => b.id !== id));
                setTabCounts(prev => ({ ...prev, blogs: Math.max(0, prev.blogs - 1) }));
                alert("Blog post deleted successfully.");
            } catch (e) {
                console.error(e);
                alert("Failed to delete blog post.");
            }
        }
    };

    const handleSaveBlog = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingBlog || !user) return;
        setSavingBlog(true);
        try {
            let finalCoverUrl = editBlogForm.coverImage;
            if (blogImageFile) {
                const { uploadFile } = await import('@/lib/storage');
                finalCoverUrl = await uploadFile(blogImageFile, 'blog_covers');
            }

            const updatedData = {
                title: editBlogForm.title,
                description: editBlogForm.description,
                category: editBlogForm.category,
                coverImage: finalCoverUrl
            };

            const idToken = await user.getIdToken();
            const result = await updateBlogPostAdminAction(idToken, editingBlog.id, updatedData);
            if (result.success) {
                setBlogs(prev => prev.map(b => b.id === editingBlog.id ? { ...b, ...updatedData } : b));
                setEditingBlog(null);
                alert("Blog post updated successfully!");
            } else {
                alert("Failed to update blog post.");
            }
        } catch (error) {
            console.error("Error saving blog:", error);
            alert("An error occurred while saving the blog.");
        } finally {
            setSavingBlog(false);
        }
    };

    if (authLoading || (isAdmin && loading)) return <div className="min-h-screen flex items-center justify-center text-white">Loading Dashboard...</div>;

    if (!user || !isAdmin) return <div className="min-h-screen flex items-center justify-center text-white">Access restricted.</div>;

    // Helper for pagination & filtered inbox
    const filteredMessages = inboxFilter === 'all'
        ? messages
        : messages.filter((m) => (m.status || 'new') === inboxFilter);

    const pendingGames = games.filter((g) => g.moderationStatus === 'pending');
    const filteredGames = games
        .filter((g) => {
            const status = g.moderationStatus || 'approved';
            return gameFilter === 'all' ? true : status === gameFilter;
        })
        .sort((a, b) => {
            const aPending = a.moderationStatus === 'pending' ? 0 : 1;
            const bPending = b.moderationStatus === 'pending' ? 0 : 1;
            return aPending - bPending;
        });

    const activeListLength =
        activeTab === 'games' ? filteredGames.length :
            activeTab === 'users' ? users.length :
                activeTab === 'subscribers' ? subscribers.length :
                    activeTab === 'blogs' ? blogs.length :
                        activeTab === 'posts' ? posts.length :
                            filteredMessages.length;

    const handleModerateGame = async (
        game: any,
        status: 'approved' | 'rejected',
        placement?: 'home' | '3d-action' | 'both'
    ) => {
        if (!user || !game?.id) return;
        let reason = '';
        if (status === 'rejected') {
            const input = window.prompt(`Optional rejection reason for "${game.title}":`, game.moderationReason || '');
            if (input === null) return;
            reason = input.trim();
        }
        setModeratingGameId(game.id);
        try {
            const idToken = await user.getIdToken();
            const res = await moderateGameAction(
                idToken,
                game.id,
                status,
                reason,
                placement ? { placement, markAsNew3d: placement !== 'home' } : undefined
            );
            if (res.success) {
                setGames((prev) =>
                    prev.map((item) =>
                        item.id === game.id
                            ? {
                                  ...item,
                                  moderationStatus: status,
                                  moderationReason: reason,
                                  ...(res.hiddenFromHome !== undefined ? { hiddenFromHome: res.hiddenFromHome } : {}),
                                  ...(res.showIn3dAction !== undefined ? { showIn3dAction: res.showIn3dAction } : {}),
                                  ...(res.markAsNew3d !== undefined ? { markAsNew3d: res.markAsNew3d } : {}),
                              }
                            : item
                    )
                );
            } else {
                alert(res.error || 'Failed to update game moderation status.');
            }
        } catch (err) {
            console.error(err);
            alert('Error updating moderation status.');
        } finally {
            setModeratingGameId(null);
        }
    };

    const parseSubmissionMessage = (m: any) => {
        const subject = String(m.subject || '');
        const rawMsg = String(m.message || '');
        const title = subject.replace(/^\[Game Submission\]\s*/i, '').trim() || 'Untitled Game';
        const playUrlMatch = rawMsg.match(/Play URL:\s*(\S+)/i);
        const coverMatch = rawMsg.match(/Cover URL:\s*([^\n]+)/i);
        const cardMatch = rawMsg.match(/Card 3:4 URL:\s*([^\n]+)/i);
        const catMatch = rawMsg.match(/Category:\s*([^|\n]+)/i);
        const orientMatch = rawMsg.match(/Orientation:\s*([^|\n]+)/i);
        const notesMatch = rawMsg.match(/Notes:\s*([\s\S]+)/i);

        const rawCover = (coverMatch?.[1] || '').trim();
        const coverUrl = /^https?:\/\//i.test(rawCover) ? rawCover : '';
        const rawCard = (cardMatch?.[1] || '').trim();
        const cardUrl = /^https?:\/\//i.test(rawCard) ? rawCard : '';
        const rawCategory = (catMatch?.[1] || '3D WebGL / Action').trim();
        const rawOrient = (orientMatch?.[1] || '').trim().toLowerCase();
        const mobileOrientation: 'auto' | 'landscape' | 'portrait' =
            rawOrient.includes('landscape')
                ? 'landscape'
                : rawOrient.includes('portrait')
                ? 'portrait'
                : 'auto';
        const isNewTab = /New Tab Only/i.test(rawMsg);
        const notes = (notesMatch?.[1] || '').trim();
        const actionCategory = /racing|drift|car|bike|auto/i.test(rawCategory)
            ? 'Racing & Drift'
            : 'Action & Sports';

        return {
            title,
            playUrl: (playUrlMatch?.[1] || '').trim(),
            coverUrl,
            cardUrl,
            rawCategory,
            mobileOrientation,
            isNewTab,
            notes,
            actionCategory,
        };
    };

    const handleImportInboxGame = (m: any) => {
        if (typeof window === 'undefined') return;
        const parsed = parseSubmissionMessage(m);
        const draft = {
            title: parsed.title,
            platform: 'Web',
            genre: parsed.rawCategory,
            developer: m.name || 'Indie Creator',
            webPlayUrl: parsed.playUrl,
            openInNewTab: parsed.isNewTab,
            mobileOrientation: parsed.mobileOrientation,
            coverImage: parsed.coverUrl,
            cardImage: parsed.cardUrl || parsed.coverUrl,
            icon: parsed.cardUrl || parsed.coverUrl,
            hiddenFromHome: true,
            showIn3dAction: true,
            markAsNew3d: true,
            actionCategory: parsed.actionCategory,
            description: `# ${parsed.title}\n\n${parsed.notes || `Play ${parsed.title} online for free on AvatarPlay with zero downloads.`}\n\n**Creator Credit:** ${m.name || 'Indie Developer'}`,
        };
        window.sessionStorage.setItem('avatarplay_inbox_import', JSON.stringify(draft));
        router.push('/admin/add?import=1');
    };

    const handleCopySubmissionReply = async (m: any, mode: 'live' | 'embed_request') => {
        const parsed = parseSubmissionMessage(m);
        const matchedGame = games.find(
            (g) =>
                (parsed.playUrl && g.webPlayUrl === parsed.playUrl) ||
                String(g.title || '').toLowerCase().includes(parsed.title.toLowerCase())
        );
        const liveUrl = matchedGame?.id
            ? `https://avatarplay.in/game/${matchedGame.id}`
            : 'https://avatarplay.in/3d-action';

        const text =
            mode === 'live'
                ? `Subject: ${parsed.title} is Now Live on AvatarPlay!\n\nHi ${m.name || 'there'},\n\nThanks for submitting ${parsed.title}! Your game has been approved and is now live on AvatarPlay with full creator credit:\n\n- Game Page: ${liveUrl}\n- 3D Arcade: https://avatarplay.in/3d-action\n\nFeel free to share your game link with your community. Thanks for building for browser gamers!\n\nBest regards,\nAvatarPlay Team\nhttps://avatarplay.in`
                : `Subject: Re: ${parsed.title} Submission on AvatarPlay\n\nHi ${m.name || 'there'},\n\nThanks for submitting ${parsed.title}! We tested your link, and it looks like iframe embedding is currently blocked (or restricted to new tab only).\n\nIf you can allow iframe embedding for https://avatarplay.in (or share an embed-friendly URL), we would love to feature ${parsed.title} in our Newly Added Spotlight on our 3D Browser Games Arcade.\n\nBest regards,\nAvatarPlay Team\nhttps://avatarplay.in`;

        try {
            await navigator.clipboard.writeText(text);
            setCopiedMsgId(`${m.id}_${mode}`);
            setTimeout(() => setCopiedMsgId(null), 2000);
        } catch {
            window.prompt('Copy reply email:', text);
        }
    };

    const handleSaveMessageStatus = async (m: any) => {
        if (!user) return;
        const draft = msgDrafts[m.id] || {
            status: m.status || 'new',
            reason: m.decisionReason || ''
        };
        setSavingMsgId(m.id);
        try {
            const idToken = await user.getIdToken();
            const res = await updateContactMessageStatusAction(
                idToken,
                m.id,
                draft.status as any,
                draft.reason
            );
            if (res.success) {
                setMessages((prev) =>
                    prev.map((item) =>
                        item.id === m.id
                            ? { ...item, status: draft.status, decisionReason: draft.reason.trim(), read: draft.status !== 'new' }
                            : item
                    )
                );
            } else {
                alert('Failed to save status.');
            }
        } finally {
            setSavingMsgId(null);
        }
    };

    const getStatusBadgeStyle = (status?: string) => {
        switch (status) {
            case 'rejected':
                return 'bg-red-500/15 text-red-400 border-red-500/30';
            case 'pending':
                return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
            case 'approved':
                return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
            default:
                return 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30';
        }
    };

    const getPaginatedData = (data: any[]) => {
        const start = (currentPage - 1) * itemsPerPage;
        const end = start + itemsPerPage;
        return data.slice(start, end);
    };

    return (
        <main className="min-h-screen bg-[#050505] pt-24 pb-12 px-4 text-white">
            <div className="container mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 text-red-500 text-sm font-medium border border-red-500/20 mb-2">
                            <ShieldAlert className="w-4 h-4" />
                            Super Admin Mode
                        </div>
                        <h1 className="text-3xl font-bold">Platform Overview</h1>
                        <p className="text-muted-foreground">Welcome back, {user.displayName || 'Admin'}. Here is what's happening today.</p>
                    </div>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-12">
                    <StatCard label="Total Games" value={stats.totalGames} icon={Monitor} color="text-blue-400" bg="bg-blue-400/10" />
                    <StatCard label="Total Downloads" value={stats.totalDownloads.toLocaleString()} icon={Download} color="text-emerald-400" bg="bg-emerald-400/10" />
                    <StatCard label="Subscribers" value={stats.totalSubscribers.toLocaleString()} icon={Mail} color="text-violet-400" bg="bg-violet-400/10" />
                    <StatCard label="Reg. Users" value={stats.totalUsers.toLocaleString()} icon={Users} color="text-pink-400" bg="bg-pink-400/10" />
                    <StatCard label="Avg Rating" value={stats.avgRating.toFixed(1)} icon={Star} color="text-yellow-400" bg="bg-yellow-400/10" />
                </div>

                {/* Tab Navigation */}
                <div className="flex items-center gap-4 mb-8 border-b border-white/10 pb-1 overflow-x-auto">
                    {(['games', 'users', 'posts', 'blogs', 'subscribers', 'inbox'] as const).map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors capitalize ${activeTab === tab ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-white'
                                }`}
                        >
                            {tab}
                            <span className="ml-2 text-xs bg-white/10 px-2 py-0.5 rounded-full">
                                {tabCounts[tab]}
                            </span>
                            {tab === 'games' && pendingGames.length > 0 && (
                                <span className="ml-1.5 text-[11px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full font-semibold">
                                    {pendingGames.length} pending
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <div className="bg-card border border-white/10 rounded-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4">

                    {/* Header */}
                    <div className="p-6 border-b border-white/10 flex flex-wrap justify-between items-center gap-3">
                        <h2 className="text-xl font-bold capitalize">{activeTab} List</h2>
                        <div className="flex items-center gap-3">
                            <span className="text-sm text-muted-foreground">
                                Showing {activeListLength === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, activeListLength)} of {activeListLength}
                                {(activeTab === 'users' || activeTab === 'subscribers') && tabCounts[activeTab] > activeListLength ? ` (latest ${activeListLength} of ${tabCounts[activeTab]})` : ''}
                            </span>
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={tabLoading}
                                onClick={() => fetchTabData(activeTab, true)}
                                className="gap-1.5 text-xs"
                            >
                                <RefreshCw className={`w-3.5 h-3.5 ${tabLoading ? 'animate-spin' : ''}`} />
                                Refresh
                            </Button>
                        </div>
                    </div>

                    {/* Table Container */}
                    <div className="overflow-x-auto min-h-[300px]">
                        {tabLoading && !loadedTabs[activeTab] ? (
                            <div className="flex items-center justify-center py-20 text-muted-foreground gap-2 text-sm">
                                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                                Loading {activeTab}...
                            </div>
                        ) : (
                        <>

                        {/* GAMES TABLE */}
                        {activeTab === 'games' && (
                            <div className="space-y-4">
                                {pendingGames.length > 0 && (
                                    <div className="m-4 p-4 rounded-xl border border-amber-500/30 bg-amber-500/5 space-y-3">
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2 text-amber-300 font-semibold text-sm">
                                                <Clock className="w-4 h-4" />
                                                Pending Creator Submissions ({pendingGames.length})
                                            </div>
                                            <span className="text-xs text-muted-foreground">Hidden from public until approved</span>
                                        </div>
                                        <div className="grid gap-3">
                                            {pendingGames.map((game) => (
                                                <div key={game.id} className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3 rounded-lg bg-black/40 border border-white/10">
                                                    <div className="space-y-1 min-w-0">
                                                        <div className="font-semibold text-white truncate">{game.title}</div>
                                                        <div className="text-xs text-muted-foreground flex flex-wrap gap-x-3 gap-y-1">
                                                            <span>Dev: {game.developer || 'Unknown'}</span>
                                                            <span>Platform: {game.platform || 'N/A'}</span>
                                                            {game.submittedByEmail && <span>User: {game.submittedByEmail}</span>}
                                                        </div>
                                                        {(game.webPlayUrl || game.gameUrl || game.downloadLinkPC || game.downloadLinkAndroid) && (
                                                            <div className="text-xs text-cyan-400 truncate">
                                                                URL: {game.webPlayUrl || game.gameUrl || game.downloadLinkPC || game.downloadLinkAndroid}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                                                        <Button
                                                            size="sm"
                                                            variant="primary"
                                                            disabled={moderatingGameId === game.id}
                                                            onClick={() => handleModerateGame(game, 'approved', 'home')}
                                                            className="bg-emerald-600 hover:bg-emerald-500 text-white gap-1"
                                                            title="Approve for Home Page + Store"
                                                        >
                                                            <Check className="w-3.5 h-3.5" />
                                                            Approve → Home
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="primary"
                                                            disabled={moderatingGameId === game.id}
                                                            onClick={() => handleModerateGame(game, 'approved', '3d-action')}
                                                            className="bg-cyan-600 hover:bg-cyan-500 text-white gap-1"
                                                            title="Hide from Home, feature on /3d-action Newly Added"
                                                        >
                                                            <Flame className="w-3.5 h-3.5" />
                                                            Approve → 3D Action
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            disabled={moderatingGameId === game.id}
                                                            onClick={() => handleModerateGame(game, 'rejected')}
                                                            className="border-red-500/40 text-red-400 hover:bg-red-500/10 gap-1"
                                                        >
                                                            <X className="w-3.5 h-3.5" />
                                                            Reject
                                                        </Button>
                                                        <Link href={`/admin/edit/${game.id}`}>
                                                            <Button size="sm" variant="secondary" title="Edit / Inspect">
                                                                <Pencil className="w-3.5 h-3.5" />
                                                            </Button>
                                                        </Link>
                                                        <Button size="sm" variant="danger" onClick={() => handleDeleteGame(game.id!, game.title)}>
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="px-4 pt-2 flex flex-wrap items-center gap-2">
                                    {(['all', 'pending', 'approved', 'rejected'] as const).map((filterKey) => (
                                        <button
                                            key={filterKey}
                                            type="button"
                                            onClick={() => {
                                                setGameFilter(filterKey);
                                                setCurrentPage(1);
                                            }}
                                            className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize border transition-colors ${
                                                gameFilter === filterKey
                                                    ? 'bg-primary/20 text-primary border-primary/40'
                                                    : 'bg-white/5 text-muted-foreground border-white/10 hover:text-white'
                                            }`}
                                        >
                                            {filterKey === 'pending' ? `pending (${pendingGames.length})` : filterKey}
                                        </button>
                                    ))}
                                </div>

                                <table className="w-full text-left text-sm">
                                    <thead className="bg-white/5 text-muted-foreground">
                                        <tr>
                                            <th className="p-4 uppercase">Game</th>
                                            <th className="p-4 uppercase">Status</th>
                                            <th className="p-4 uppercase">Platform</th>
                                            <th className="p-4 uppercase">Dev</th>
                                            <th className="p-4 uppercase">Downloads</th>
                                            <th className="p-4 uppercase">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {getPaginatedData(filteredGames).map((game) => {
                                            const status = game.moderationStatus || 'approved';
                                            const isIn3dAction = Boolean(
                                                game.showIn3dAction || ACTION_GAMES.some((a) => a.id === game.id)
                                            );
                                            return (
                                            <tr key={game.id} className="hover:bg-white/5">
                                                <td className="p-4">
                                                    <div className="font-semibold">{game.title}</div>
                                                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                                        {isIn3dAction ? (
                                                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                                                                {game.hiddenFromHome ? '3D Action Only' : 'Home + 3D Action'}
                                                            </span>
                                                        ) : game.hiddenFromHome ? (
                                                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-slate-300 border border-white/15">
                                                                3D Action / Hidden
                                                            </span>
                                                        ) : null}
                                                        {game.submittedByEmail && status !== 'approved' && (
                                                            <span className="text-xs text-muted-foreground">{game.submittedByEmail}</span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="p-4">
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${getStatusBadgeStyle(status)}`}>
                                                        {status}
                                                    </span>
                                                </td>
                                                <td className="p-4">{game.platform}</td>
                                                <td className="p-4 text-white/70">{game.developer}</td>
                                                <td className="p-4 text-emerald-400 font-mono">{game.downloadCount}</td>
                                                <td className="p-4 flex flex-wrap gap-2">
                                                    {status !== 'approved' && (
                                                        <>
                                                            <Button
                                                                size="sm"
                                                                variant="primary"
                                                                disabled={moderatingGameId === game.id}
                                                                onClick={() => handleModerateGame(game, 'approved', 'home')}
                                                                className="bg-emerald-600 hover:bg-emerald-500 text-white"
                                                                title="Approve for Home Page + Store"
                                                            >
                                                                <Check className="w-4 h-4" />
                                                            </Button>
                                                            <Button
                                                                size="sm"
                                                                variant="primary"
                                                                disabled={moderatingGameId === game.id}
                                                                onClick={() => handleModerateGame(game, 'approved', '3d-action')}
                                                                className="bg-cyan-600 hover:bg-cyan-500 text-white"
                                                                title="Approve for 3D Action Page Only"
                                                            >
                                                                <Flame className="w-4 h-4" />
                                                            </Button>
                                                        </>
                                                    )}
                                                    {status === 'approved' && (
                                                        <Link href={`/game/${game.id}`} target="_blank">
                                                            <Button size="sm" variant="ghost" title="View Live Page">
                                                                <ArrowUpRight className="w-4 h-4" />
                                                            </Button>
                                                        </Link>
                                                    )}
                                                    {status !== 'rejected' && (
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            disabled={moderatingGameId === game.id}
                                                            onClick={() => handleModerateGame(game, 'rejected')}
                                                            className="border-amber-500/40 text-amber-300 hover:bg-amber-500/10"
                                                            title="Unpublish / Reject"
                                                        >
                                                            <X className="w-4 h-4" />
                                                        </Button>
                                                    )}
                                                    <Link href={`/admin/edit/${game.id}`}>
                                                        <Button size="sm" variant="secondary" title="Edit Game">
                                                            <Pencil className="w-4 h-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button size="sm" variant="danger" onClick={() => handleDeleteGame(game.id!, game.title)}>
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </td>
                                            </tr>
                                            );
                                        })}
                                        {filteredGames.length === 0 && (
                                            <tr>
                                                <td colSpan={6} className="p-8 text-center text-muted-foreground">
                                                    No games found for this filter.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* USERS TABLE */}
                        {activeTab === 'users' && (
                            <table className="w-full text-left text-sm">
                                <thead className="bg-white/5 text-muted-foreground">
                                    <tr>
                                        <th className="p-4 uppercase">User</th>
                                        <th className="p-4 uppercase">Email</th>
                                        <th className="p-4 uppercase">Joined</th>
                                        <th className="p-4 uppercase">Last Login</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {getPaginatedData(users).map((u) => (
                                        <tr key={u.id} className="hover:bg-white/5">
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    {(u.photoURL || u.userAvatar) ? (
                                                        <Image src={u.photoURL || u.userAvatar} width={32} height={32} alt="" className="rounded-full" />
                                                    ) : (
                                                        <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"><User className="w-4 h-4" /></div>
                                                    )}
                                                    <span className="font-medium">{u.displayName || u.userName || 'No Name'}</span>
                                                </div>
                                            </td>
                                            <td className="p-4 font-mono text-white/70">{u.email}</td>
                                            <td className="p-4 text-muted-foreground">{new Date(u.createdAt || Date.now()).toLocaleDateString()}</td>
                                            <td className="p-4 text-muted-foreground">{u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : '-'}</td>
                                        </tr>
                                    ))}
                                    {users.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="p-8 text-center text-muted-foreground">
                                                No registered users found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        )}

                        {/* POSTS TABLE */}
                        {activeTab === 'posts' && (
                            <table className="w-full text-left text-sm">
                                <thead className="bg-white/5 text-muted-foreground">
                                    <tr>
                                        <th className="p-4 uppercase">Post / Caption</th>
                                        <th className="p-4 uppercase">Author</th>
                                        <th className="p-4 uppercase">Stats</th>
                                        <th className="p-4 uppercase">Posted</th>
                                        <th className="p-4 uppercase">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {getPaginatedData(posts).map((post) => (
                                        <tr key={post.id} className="hover:bg-white/5">
                                            <td className="p-4 max-w-xs">
                                                <div className="flex gap-3">
                                                    {post.imageUrl && (
                                                        <div className="relative w-12 h-12 rounded overflow-hidden bg-white/5 shrink-0">
                                                            <Image src={post.imageUrl} alt="" fill className="object-cover" />
                                                        </div>
                                                    )}
                                                    <div className="line-clamp-2 text-white/80">{post.content}</div>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-medium">{post.userName}</span>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex gap-4 text-xs text-muted-foreground">
                                                    <span>❤️ {(post.likes || []).length}</span>
                                                    <span>💬 {post.commentCount || 0}</span>
                                                </div>
                                            </td>
                                            <td className="p-4 text-muted-foreground">{new Date(post.createdAt).toLocaleDateString()}</td>
                                            <td className="p-4">
                                                <Button size="sm" variant="danger" onClick={() => handleDeletePost(post.id!)}>
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                    {posts.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="p-8 text-center text-muted-foreground">
                                                No posts found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        )}

                        {/* SUBSCRIBERS TABLE */}
                        {activeTab === 'subscribers' && (
                            <table className="w-full text-left text-sm">
                                <thead className="bg-white/5 text-muted-foreground">
                                    <tr>
                                        <th className="p-4 uppercase">Email</th>
                                        <th className="p-4 uppercase text-right">Joined</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {getPaginatedData(subscribers).map((s) => (
                                        <tr key={s.id} className="hover:bg-white/5">
                                            <td className="p-4 font-mono">{s.email}</td>
                                            <td className="p-4 text-right text-muted-foreground">{new Date(s.createdAt).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                                    {subscribers.length === 0 && (
                                        <tr>
                                            <td colSpan={2} className="p-8 text-center text-muted-foreground">
                                                No subscribers found yet.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        )}

                        {/* INBOX TABLE */}
                        {activeTab === 'inbox' && (
                            <div className="space-y-4">
                                <div className="px-4 pt-4 flex flex-wrap items-center gap-2">
                                    {(['all', 'new', 'pending', 'approved', 'rejected'] as const).map((f) => {
                                        const count = f === 'all'
                                            ? messages.length
                                            : messages.filter((m) => (m.status || 'new') === f).length;
                                        return (
                                            <button
                                                key={f}
                                                type="button"
                                                onClick={() => {
                                                    setInboxFilter(f);
                                                    setCurrentPage(1);
                                                }}
                                                className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize border transition-colors cursor-pointer ${
                                                    inboxFilter === f
                                                        ? 'bg-primary text-white border-primary'
                                                        : 'bg-white/5 text-white/70 border-white/10 hover:bg-white/10 hover:text-white'
                                                }`}
                                            >
                                                {f} ({count})
                                            </button>
                                        );
                                    })}
                                </div>
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-white/5 text-muted-foreground">
                                        <tr>
                                            <th className="p-4 uppercase">From</th>
                                            <th className="p-4 uppercase">Subject</th>
                                            <th className="p-4 uppercase">Message</th>
                                            <th className="p-4 uppercase">Status &amp; Reason</th>
                                            <th className="p-4 uppercase">Date</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {getPaginatedData(filteredMessages).map((m) => {
                                            const draft = msgDrafts[m.id] || {
                                                status: m.status || 'new',
                                                reason: m.decisionReason || ''
                                            };
                                            const currentStatus = m.status || 'new';
                                            return (
                                                <tr key={m.id} className="hover:bg-white/5 align-top">
                                                    <td className="p-4">
                                                        <div className="font-medium">{m.name}</div>
                                                        <div className="text-xs text-muted-foreground">{m.email}</div>
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="font-medium text-white">{m.subject}</div>
                                                        {String(m.subject || '').includes('[Game Submission]') && (
                                                            <div className="flex flex-wrap gap-1.5 mt-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleImportInboxGame(m)}
                                                                    className="inline-flex items-center gap-1 rounded bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 px-2 py-1 text-[11px] font-semibold text-cyan-300 cursor-pointer"
                                                                >
                                                                    <FilePlus2 className="w-3 h-3" />
                                                                    Import to Form
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleCopySubmissionReply(m, 'live')}
                                                                    className="inline-flex items-center gap-1 rounded bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 px-2 py-1 text-[11px] font-semibold text-emerald-300 cursor-pointer"
                                                                >
                                                                    <Copy className="w-3 h-3" />
                                                                    {copiedMsgId === `${m.id}_live` ? 'Copied!' : 'Copy Live Mail'}
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleCopySubmissionReply(m, 'embed_request')}
                                                                    className="inline-flex items-center gap-1 rounded bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/30 px-2 py-1 text-[11px] font-semibold text-amber-300 cursor-pointer"
                                                                >
                                                                    <Copy className="w-3 h-3" />
                                                                    {copiedMsgId === `${m.id}_embed_request` ? 'Copied!' : 'Copy Embed Req'}
                                                                </button>
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="p-4 text-white/70 whitespace-pre-line break-words max-w-md text-xs leading-relaxed">{m.message}</td>
                                                    <td className="p-4 min-w-[260px]">
                                                        <div className="space-y-2">
                                                            <div className="flex items-center gap-2">
                                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${getStatusBadgeStyle(currentStatus)}`}>
                                                                    {currentStatus}
                                                                </span>
                                                                <select
                                                                    value={draft.status}
                                                                    onChange={(e) =>
                                                                        setMsgDrafts((prev) => ({
                                                                            ...prev,
                                                                            [m.id]: { ...draft, status: e.target.value }
                                                                        }))
                                                                    }
                                                                    className="h-7 rounded border border-white/15 bg-black/50 px-2 text-xs text-white"
                                                                >
                                                                    <option value="new">New</option>
                                                                    <option value="pending">Pending</option>
                                                                    <option value="approved">Approved</option>
                                                                    <option value="rejected">Rejected</option>
                                                                </select>
                                                            </div>
                                                            <div className="flex items-center gap-1.5">
                                                                <input
                                                                    type="text"
                                                                    value={draft.reason}
                                                                    placeholder="Reason / note..."
                                                                    onChange={(e) =>
                                                                        setMsgDrafts((prev) => ({
                                                                            ...prev,
                                                                            [m.id]: { ...draft, reason: e.target.value }
                                                                        }))
                                                                    }
                                                                    className="h-7 flex-1 rounded border border-white/15 bg-black/50 px-2 text-xs text-white placeholder:text-white/30"
                                                                />
                                                                <button
                                                                    type="button"
                                                                    disabled={savingMsgId === m.id}
                                                                    onClick={() => handleSaveMessageStatus(m)}
                                                                    className="h-7 px-2.5 rounded bg-primary hover:bg-primary/90 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                                                                >
                                                                    {savingMsgId === m.id ? '...' : 'Save'}
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="p-4 text-muted-foreground text-xs whitespace-nowrap">{new Date(m.createdAt).toLocaleDateString()}</td>
                                                </tr>
                                            );
                                        })}
                                        {filteredMessages.length === 0 && (
                                            <tr>
                                                <td colSpan={5} className="p-8 text-center text-muted-foreground">
                                                    No messages found for this filter.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* BLOGS TABLE */}
                        {activeTab === 'blogs' && (
                            <table className="w-full text-left text-sm">
                                <thead className="bg-white/5 text-muted-foreground">
                                    <tr>
                                        <th className="p-4 uppercase">Cover</th>
                                        <th className="p-4 uppercase">Title</th>
                                        <th className="p-4 uppercase">Category</th>
                                        <th className="p-4 uppercase">Date</th>
                                        <th className="p-4 uppercase">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {getPaginatedData(blogs).map((blog) => (
                                        <tr key={blog.id} className="hover:bg-white/5">
                                            <td className="p-4">
                                                <div className="relative w-16 h-10 rounded overflow-hidden border border-white/10 bg-[#050505] shrink-0">
                                                    {blog.coverImage ? (
                                                        <Image src={blog.coverImage} alt={blog.title} fill className="object-cover" />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-[10px] text-muted-foreground">No image</div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="p-4 font-semibold max-w-xs truncate">{blog.title}</td>
                                            <td className="p-4">
                                                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
                                                    {blog.category}
                                                </span>
                                            </td>
                                            <td className="p-4 text-white/70">{blog.date}</td>
                                            <td className="p-4 flex gap-2">
                                                <Button size="sm" variant="ghost" onClick={() => {
                                                    setEditingBlog(blog);
                                                    setEditBlogForm({
                                                        title: blog.title || '',
                                                        description: blog.description || '',
                                                        category: blog.category || 'Technology',
                                                        coverImage: blog.coverImage || ''
                                                    });
                                                    setBlogImageFile(null);
                                                }}>
                                                    <Pencil className="w-4 h-4 text-primary" />
                                                </Button>
                                                <Button size="sm" variant="danger" onClick={() => handleDeleteBlog(blog.id!, blog.title)}>
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                    {blogs.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="p-8 text-center text-muted-foreground">
                                                No blog posts found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        )}
                        </>
                        )}
                    </div>

                    {/* Pagination Controls */}
                    <div className="p-4 border-t border-white/10 flex items-center justify-between">
                        <Button
                            variant="outline"
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        >
                            Previous
                        </Button>
                        <span className="text-sm text-muted-foreground">
                            Page {currentPage} of {Math.ceil(activeListLength / itemsPerPage) || 1}
                        </span>
                        <Button
                            variant="outline"
                            disabled={currentPage * itemsPerPage >= activeListLength}
                            onClick={() => setCurrentPage(p => p + 1)}
                        >
                            Next
                        </Button>
                    </div>
                </div>
            </div>

            {/* BLOG EDITING MODAL OVERLAY */}
            {editingBlog && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-[#0f0f11] border border-white/10 rounded-2xl max-w-xl w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
                        <div className="flex items-center justify-between border-b border-white/5 pb-4">
                            <h3 className="text-lg font-bold flex items-center gap-2 text-white">
                                <BookOpen className="w-5 h-5 text-primary" />
                                Edit Blog Article Details
                            </h3>
                            <button 
                                onClick={() => setEditingBlog(null)} 
                                className="text-muted-foreground hover:text-white transition-colors"
                            >
                                <span className="text-xl">×</span>
                            </button>
                        </div>

                        <form onSubmit={handleSaveBlog} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Article Title</label>
                                <Input 
                                    value={editBlogForm.title} 
                                    onChange={(e) => setEditBlogForm(prev => ({ ...prev, title: e.target.value }))}
                                    required 
                                    className="bg-white/5 border-white/10 text-white"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Category</label>
                                <select 
                                    value={editBlogForm.category}
                                    onChange={(e) => setEditBlogForm(prev => ({ ...prev, category: e.target.value }))}
                                    className="w-full h-10 rounded-lg bg-white/5 border border-white/10 text-white px-3 focus:outline-none focus:border-primary text-sm"
                                >
                                    {["Technology", "Culture", "Design", "Industry", "Security"].map(cat => (
                                        <option key={cat} value={cat} className="bg-[#0f0f11]">{cat}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Description (SEO Summary)</label>
                                <textarea 
                                    value={editBlogForm.description}
                                    onChange={(e) => setEditBlogForm(prev => ({ ...prev, description: e.target.value }))}
                                    required
                                    rows={3}
                                    className="w-full rounded-lg bg-white/5 border border-white/10 text-white p-3 focus:outline-none focus:border-primary text-sm resize-none"
                                />
                            </div>

                            <div className="space-y-4 border-t border-white/5 pt-4">
                                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">Cover Image Source</label>
                                
                                <div className="space-y-2">
                                    <span className="text-[10px] text-muted-foreground">OPTION A: Paste a Direct Image URL (Google Images, Rockstar Games, etc.)</span>
                                    <Input 
                                        type="url"
                                        placeholder="https://example.com/gta6-wallpaper.jpg"
                                        value={editBlogForm.coverImage} 
                                        onChange={(e) => setEditBlogForm(prev => ({ ...prev, coverImage: e.target.value }))}
                                        className="bg-white/5 border-white/10 text-white"
                                    />
                                </div>

                                <div className="relative flex items-center justify-center py-2">
                                    <span className="bg-[#0f0f11] px-3 text-xs text-muted-foreground relative z-10 font-bold uppercase tracking-widest">Or</span>
                                    <div className="absolute left-0 right-0 h-px bg-white/5" />
                                </div>

                                <div className="space-y-2">
                                    <span className="text-[10px] text-muted-foreground">OPTION B: Upload a Local Image File (Saved to Cloudinary)</span>
                                    <div className="flex items-center gap-3">
                                        <label className="flex items-center gap-2 px-4 h-10 rounded-lg bg-primary/10 border border-primary/20 text-primary hover:bg-primary/20 cursor-pointer text-xs font-bold transition-all">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
                                            Choose File
                                            <input 
                                                type="file" 
                                                accept="image/*"
                                                onChange={(e) => {
                                                    if (e.target.files && e.target.files.length > 0) {
                                                        setBlogImageFile(e.target.files[0]);
                                                    }
                                                }}
                                                className="hidden" 
                                            />
                                        </label>
                                        <span className="text-xs text-muted-foreground truncate max-w-[200px]">
                                            {blogImageFile ? blogImageFile.name : "No file selected"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-6 border-t border-white/5">
                                <Button 
                                    type="button" 
                                    variant="ghost" 
                                    onClick={() => setEditingBlog(null)}
                                >
                                    Cancel
                                </Button>
                                <Button 
                                    type="submit" 
                                    disabled={savingBlog}
                                    className="bg-primary text-white hover:bg-primary/90 font-bold"
                                >
                                    {savingBlog ? (
                                        <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Saving...</span>
                                    ) : "Save Changes"}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </main>
    );
}

function StatCard({ label, value, subValue, icon: Icon, color, bg }: any) {
    return (
        <div className="bg-card border border-white/10 rounded-2xl p-6 relative overflow-hidden group hover:border-white/20 transition-colors">
            <div className={`absolute top-4 right-4 p-3 rounded-xl ${bg} ${color}`}>
                <Icon className="w-6 h-6" />
            </div>
            <div className="space-y-1 relative z-10">
                <p className="text-muted-foreground text-sm font-medium">{label}</p>
                <div className="text-3xl font-bold text-white tracking-tight">{value}</div>
                {subValue && <p className="text-xs text-white/40">{subValue}</p>}
            </div>
        </div>
    );
}
