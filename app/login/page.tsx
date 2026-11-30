'use client';

import { useState, useEffect, Suspense } from 'react';
import { signInWithEmailAndPassword, signInWithPopup, fetchSignInMethodsForEmail, linkWithCredential, OAuthProvider } from 'firebase/auth';
import { auth, googleProvider } from '@/lib/firebase';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ShieldCheck, AlertCircle, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';

function LoginForm() {
    const [email, setEmail] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    // ... existing code ...

    // (Update imports first)

    // ... inside component ...

    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [pendingCredential, setPendingCredential] = useState<any>(null);
    const [pendingEmail, setPendingEmail] = useState('');
    const router = useRouter();
    const searchParams = useSearchParams();
    const redirectPath = searchParams.get('redirect') || '/profile';

    const [isResetting, setIsResetting] = useState(false);
    const [resetEmail, setResetEmail] = useState('');
    const [resetMessage, setResetMessage] = useState('');

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const cleanEmail = email.trim().toLowerCase();

        try {
            await signInWithEmailAndPassword(auth, cleanEmail, password);
            router.push(redirectPath);
        } catch (err: any) {
            console.error("Login error:", err);
            // Handle specific Firebase errors
            if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
                setError('Invalid email or password. Please try again.');
            } else if (err.code === 'auth/invalid-email') {
                setError('Please enter a valid email address.');
            } else if (err.code === 'auth/too-many-requests') {
                setError('Too many failed attempts. Please try again later.');
            } else {
                setError(`[${err.code || 'Error'}]: ${err.message || 'Something went wrong. Please try again.'}`);
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Handle redirect result and check auth state for mobile
        import('firebase/auth').then(({ getRedirectResult, onAuthStateChanged }) => {
            // 1. If user is authenticated via redirect, route to destination immediately
            const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
                if (currentUser) {
                    router.push(redirectPath);
                }
            });

            // 2. Handle getRedirectResult
            getRedirectResult(auth).then((result) => {
                if (result) {
                    router.push(redirectPath);
                }
            }).catch((err) => {
                console.error("Redirect auth error:", err);
                if (err?.code && err.code !== 'auth/null-user') {
                    setError(`Google sign-in error: ${err.message || 'Please try again'}`);
                }
            });

            return () => unsubscribe();
        });
    }, [router, redirectPath]);

    const handleGoogleLogin = async () => {
        setLoading(true);
        setError('');

        const isMobile = typeof window !== 'undefined' && /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

        try {
            const { signInWithRedirect, signInWithPopup } = await import('firebase/auth');

            // Try popup first (fast on Laptop / Desktop)
            try {
                await signInWithPopup(auth, googleProvider);
                router.push(redirectPath);
            } catch (popupError: any) {
                console.warn("Popup error:", popupError?.code);

                // If user explicitly closed on desktop, stop loading
                if (popupError.code === 'auth/popup-closed-by-user' && !isMobile) {
                    setLoading(false);
                    return;
                }

                // Fallback to redirect for mobile devices
                try {
                    await signInWithRedirect(auth, googleProvider);
                    return; // Redirecting...
                } catch (redirectError: any) {
                    console.error("Redirect failed:", redirectError);
                    if (redirectError.code === 'auth/account-exists-with-different-credential') {
                        handleAccountExistsError(redirectError);
                        return;
                    }
                    setError(`Sign in failed: ${redirectError.message}`);
                    setLoading(false);
                }
            }
        } catch (err: any) {
            console.error(err);
            if (err.code === 'auth/account-exists-with-different-credential') {
                handleAccountExistsError(err);
                return;
            }
            setError(`System error: ${err.message}`);
            setLoading(false);
        } finally {
            if (!pendingCredential) {
                setLoading(false);
            }
        }
    };

    const handleAccountExistsError = async (err: any) => {
        const email = err.customData.email;
        const credential = OAuthProvider.credentialFromError(err);
        
        if (email && credential) {
            setPendingEmail(email);
            setPendingCredential(credential);
            setError(`An account already exists with ${email}. Please enter your password to link your Google account.`);
        } else {
            setError('Failed to link account. Please try logging in with your email and password.');
        }
    };

    const handleLinkAccount = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // 1. Sign in with the existing email/password
            const result = await signInWithEmailAndPassword(auth, pendingEmail, password);
            
            // 2. Link the pending Google credential
            if (pendingCredential) {
                await linkWithCredential(result.user, pendingCredential);
                console.log("Accounts successfully linked!");
            }
            
            router.push(redirectPath);
        } catch (err: any) {
            console.error("Error linking account:", err);
            if (err.code === 'auth/wrong-password') {
                setError('Incorrect password. Please try again.');
            } else {
                setError('Failed to link accounts. Please try logging in normally.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordReset = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setResetMessage('');

        try {
            await import('firebase/auth').then(({ sendPasswordResetEmail }) =>
                sendPasswordResetEmail(auth, resetEmail)
            );
            setResetMessage('Password reset link sent! Check your email.');
            setResetEmail('');
        } catch (err: any) {
            console.error(err);
            setError('Failed to send reset email. Please verify the email address.');
        } finally {
            setLoading(false);
        }
    };

    if (isResetting) {
        return (
            <div className="min-h-[80vh] flex items-center justify-center">
                <div className="w-full max-w-md p-8 bg-card rounded-2xl border border-border shadow-2xl animate-in fade-in zoom-in-95 duration-300">
                    <div className="flex flex-col items-center mb-8 space-y-2">
                        <div className="bg-primary/20 p-3 rounded-full">
                            <ShieldCheck className="w-8 h-8 text-primary" />
                        </div>
                        <h1 className="text-2xl font-bold">Reset Password</h1>
                        <p className="text-muted-foreground text-sm text-center">
                            Enter your email to receive a password reset link.
                        </p>
                    </div>

                    <form onSubmit={handlePasswordReset} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Email</label>
                            <Input
                                type="email"
                                placeholder="name@example.com"
                                value={resetEmail}
                                onChange={(e) => setResetEmail(e.target.value)}
                                required
                            />
                        </div>

                        {error && (
                            <div className="flex items-center gap-2 text-destructive text-sm bg-destructive/10 p-3 rounded-lg">
                                <AlertCircle className="w-4 h-4" />
                                {error}
                            </div>
                        )}

                        {resetMessage && (
                            <div className="flex items-center gap-2 text-green-500 text-sm bg-green-500/10 p-3 rounded-lg">
                                <ShieldCheck className="w-4 h-4" />
                                {resetMessage}
                            </div>
                        )}

                        <Button type="submit" className="w-full" isLoading={loading}>
                            Send Reset Link
                        </Button>

                        <div className="text-center">
                            <button
                                type="button"
                                onClick={() => { setIsResetting(false); setError(''); setResetMessage(''); }}
                                className="text-sm text-primary hover:underline"
                            >
                                Back to Login
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        );
    }

    if (pendingCredential) {
        return (
            <div className="min-h-[80vh] flex items-center justify-center">
                <div className="w-full max-w-md p-8 bg-card rounded-2xl border border-border shadow-2xl animate-in fade-in zoom-in-95 duration-300">
                    <div className="flex flex-col items-center mb-8 space-y-2">
                        <div className="bg-primary/20 p-3 rounded-full">
                            <ShieldCheck className="w-8 h-8 text-primary" />
                        </div>
                        <h1 className="text-2xl font-bold">Link Account</h1>
                        <p className="text-muted-foreground text-sm text-center">
                            An account already exists with <strong>{pendingEmail}</strong>. Please enter your password to link your Google account.
                        </p>
                    </div>

                    <form onSubmit={handleLinkAccount} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Password</label>
                            <div className="relative">
                                <Input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="pr-10"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="flex items-center gap-2 text-destructive text-sm bg-destructive/10 p-3 rounded-lg">
                                <AlertCircle className="w-4 h-4" />
                                {error}
                            </div>
                        )}

                        <Button type="submit" className="w-full" isLoading={loading}>
                            Link Accounts & Sign In
                        </Button>

                        <div className="text-center">
                            <button
                                type="button"
                                onClick={() => { 
                                    setPendingCredential(null); 
                                    setPendingEmail(''); 
                                    setError(''); 
                                    setPassword('');
                                }}
                                className="text-sm text-primary hover:underline"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-[80vh] flex items-center justify-center">
            <div className="w-full max-w-md p-8 bg-card rounded-2xl border border-border shadow-2xl">
                <div className="flex flex-col items-center mb-8 space-y-2">
                    <div className="bg-primary/20 p-3 rounded-full">
                        <ShieldCheck className="w-8 h-8 text-primary" />
                    </div>
                    <h1 className="text-2xl font-bold">Admin Access</h1>
                    <p className="text-muted-foreground text-sm text-center">
                        Please authenticated to access the game management dashboard.
                    </p>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Email</label>
                        <Input
                            type="email"
                            placeholder="admin@avatarplay.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoCapitalize="none"
                            autoCorrect="off"
                            spellCheck={false}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-medium">Password</label>
                            <button
                                type="button"
                                onClick={() => setIsResetting(true)}
                                className="text-xs text-violet-400 hover:text-violet-300 hover:underline"
                            >
                                Forgot password?
                            </button>
                        </div>
                        <div className="relative">
                            <Input
                                type={showPassword ? "text" : "password"}
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="pr-10"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                            >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="flex items-center gap-2 text-destructive text-sm bg-destructive/10 p-3 rounded-lg">
                            <AlertCircle className="w-4 h-4" />
                            {error}
                        </div>
                    )}

                    <Button type="submit" className="w-full" isLoading={loading}>
                        Sign In
                    </Button>

                    <div className="relative my-4">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-border"></span>
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
                        </div>
                    </div>

                    <Button
                        type="button"
                        variant="outline"
                        className="w-full flex items-center gap-2"
                        onClick={handleGoogleLogin}
                        disabled={loading}
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path
                                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                fill="#4285F4"
                            />
                            <path
                                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                fill="#34A853"
                            />
                            <path
                                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                fill="#FBBC05"
                            />
                            <path
                                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                fill="#EA4335"
                            />
                        </svg>
                        Sign in with Google
                    </Button>

                    <div className="text-center text-sm text-muted-foreground pt-4">
                        Need an admin account?{' '}
                        <Link
                            prefetch={false}
                            href={redirectPath !== '/admin' ? `/signup?redirect=${encodeURIComponent(redirectPath)}` : "/signup"}
                            className="text-violet-400 hover:text-violet-300 hover:underline"
                        >
                            Create one
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function Login() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" /></div>}>
            <LoginForm />
        </Suspense>
    );
}
