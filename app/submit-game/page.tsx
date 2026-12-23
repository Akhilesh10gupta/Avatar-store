import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Flame, Globe, Rocket, ShieldCheck, XCircle } from 'lucide-react';
import SubmitGameForm from '@/components/SubmitGameForm';

export const metadata: Metadata = {
  title: 'Submit Your Indie or 3D Browser Game (Free Promotion) | AvatarPlay',
  description:
    'Are you an indie game developer? Submit your HTML5, WebGL, 3D racing, or viral browser game for free featuring, creator credits, and daily player traffic on AvatarPlay.in.',
  keywords: [
    'submit indie browser game',
    'publish html5 game free',
    'webgl game distribution',
    'promote indie game india global',
    'AvatarPlay developer submission',
  ],
  alternates: {
    canonical: 'https://avatarplay.in/submit-game',
  },
};

export default function SubmitGamePage() {
  return (
    <main className="min-h-screen bg-[#07090f] text-slate-100 pb-16">
      <section className="relative overflow-hidden border-b border-white/10 bg-[radial-gradient(ellipse_at_top,rgba(6,182,212,0.14),transparent_60%),linear-gradient(to_bottom,rgba(15,23,42,0.9),#07090f)]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-7 space-y-3">
          <Link
            href="/"
            prefetch={false}
            className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 px-2.5 py-1 text-xs text-slate-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3 h-3" />
            <span>Back to Store</span>
          </Link>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
            Submit Your Browser or 3D Game Free
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            Built a WebGL 3D game, racing prototype, or viral indie hit? Get featured on the{' '}
            <strong className="text-white">AvatarPlay.in Homepage</strong> or{' '}
            <Link href="/3d-action" prefetch={false} className="text-cyan-400 hover:underline font-semibold">
              3D Action Arcade
            </Link>{' '}
            with full developer credit and link-back — 100% free.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        <div className="grid sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-white/10 bg-slate-900/60 p-4 space-y-1">
            <Globe className="w-5 h-5 text-cyan-400" />
            <div className="text-sm font-bold text-white">Global &amp; India Players</div>
            <p className="text-xs text-slate-400">
              Reach instant browser gamers across India, US, Europe, and mobile traffic daily.
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-slate-900/60 p-4 space-y-1">
            <Flame className="w-5 h-5 text-amber-400" />
            <div className="text-sm font-bold text-white">3D Action Spotlight</div>
            <p className="text-xs text-slate-400">
              Qualifying Three.js &amp; WebAssembly titles get dedicated SEO pages and 3D Arcade cards.
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-slate-900/60 p-4 space-y-1">
            <Rocket className="w-5 h-5 text-emerald-400" />
            <div className="text-sm font-bold text-white">Full Creator Credit</div>
            <p className="text-xs text-slate-400">
              Keep 100% ownership, get credited by name, and link players back to your release.
            </p>
          </div>
        </div>

        {/* Clear Listing Rules so devs/agents only submit right-fit games */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4 space-y-2.5">
            <h2 className="text-sm font-bold text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              What We Accept (High Approval Rate)
            </h2>
            <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
              <li><strong className="text-white">Best Genres:</strong> 3D WebGL Action, Car/Bike Racing &amp; Drift, Indian Viral / Desi Indie, Fast Arcade, Horror &amp; Survival.</li>
              <li><strong className="text-white">Iframe Embed Ready:</strong> Allows embedding on <code className="text-cyan-300">https://avatarplay.in</code> (no <code className="text-slate-200">X-Frame-Options</code> / <code className="text-slate-200">frame-ancestors &apos;none&apos;</code>).</li>
              <li><strong className="text-white">Mobile + Desktop:</strong> Lightweight, instant load with smooth touch controls (English or Hindi UI).</li>
              <li><strong className="text-white">100% Free Full Play:</strong> No forced login walls, paywalls, or app-store download redirects.</li>
            </ul>
          </div>

          <div className="rounded-xl border border-red-500/25 bg-red-500/5 p-4 space-y-2.5">
            <h2 className="text-sm font-bold text-red-300 flex items-center gap-2">
              <XCircle className="w-4 h-4 shrink-0" />
              What We Do Not List (Please Skip)
            </h2>
            <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
              <li>App Store / Play Store promo teasers or 1-level download-gated demos.</li>
              <li>Heavy (&gt;50 MB) desktop-only builds with no mobile touch support.</li>
              <li>Slow text/logic puzzles, turn-based strategy games, or non-English/Hindi UIs.</li>
              <li>Strict New-Tab-only games that block embedding (accepted only for rare viral hits).</li>
              <li>Copyrighted third-party IP clones or pages with aggressive pop-up ads.</li>
            </ul>
          </div>
        </div>

        <SubmitGameForm />

        <div className="rounded-xl border border-white/10 bg-slate-900/40 p-4 flex items-start gap-3 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-semibold text-slate-200 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Submission &amp; Embed Guidelines
            </div>
            <p>
              Please only submit original or properly licensed games without copyrighted third-party
              brand/character assets. We strongly prioritize games that allow iframe embedding on{' '}
              <code className="text-cyan-300">https://avatarplay.in</code> (via CSP{' '}
              <code className="text-slate-200">frame-ancestors</code> or open framing) so players can
              launch directly inside our site — New Tab listings are accepted selectively only for
              standout titles.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
