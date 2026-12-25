'use client';

import { useState } from 'react';
import { CheckCircle2, Globe, Loader2, Send, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { submitIndieGameAction } from '@/app/actions/submitGameActions';

export default function SubmitGameForm() {
  const [title, setTitle] = useState('');
  const [gameUrl, setGameUrl] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [cardUrl, setCardUrl] = useState('');
  const [category, setCategory] = useState('3D WebGL / Action');
  const [mobileReady, setMobileReady] = useState('Both Desktop & Mobile');
  const [mobileOrientation, setMobileOrientation] = useState('auto');
  const [embedSupport, setEmbedSupport] = useState('Iframe Embed Supported (Recommended)');
  const [creatorName, setCreatorName] = useState('');
  const [contactHandle, setContactHandle] = useState('');
  const [notes, setNotes] = useState('');
  const [websiteHp, setWebsiteHp] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await submitIndieGameAction({
        title,
        gameUrl,
        coverUrl,
        cardUrl,
        category,
        mobileReady,
        mobileOrientation,
        embedSupport,
        creatorName,
        contactHandle,
        notes,
        websiteHp,
      });

      if (res.success) {
        setFeedback({ type: 'success', text: res.message });
        setTitle('');
        setGameUrl('');
        setCoverUrl('');
        setCardUrl('');
        setNotes('');
      } else {
        setFeedback({ type: 'error', text: res.message });
      }
    } catch {
      setFeedback({
        type: 'error',
        text: 'Unexpected error while submitting. Please email avatarplay.in@gmail.com.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (feedback?.type === 'success') {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 sm:p-8 text-center space-y-4">
        <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
        <h2 className="text-xl sm:text-2xl font-bold text-white">Game Submission Received!</h2>
        <p className="text-sm text-slate-300 max-w-lg mx-auto">{feedback.text}</p>
        <Button
          type="button"
          variant="outline"
          onClick={() => setFeedback(null)}
          className="border-white/20 text-white hover:bg-white/10"
        >
          Submit Another Game
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 sm:p-7 space-y-5 shadow-2xl"
    >
      {/* Hidden Honeypot against bots */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="websiteHp">Website</label>
        <input
          id="websiteHp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={websiteHp}
          onChange={(e) => setWebsiteHp(e.target.value)}
        />
      </div>

      {feedback?.type === 'error' && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {feedback.text}
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-200">Game Title *</label>
          <Input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Neon Drift Rush 3D"
            className="bg-slate-950/70 border-white/10 text-white"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-200">Category *</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="flex h-10 w-full rounded-md border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          >
            <option value="3D WebGL / Action">3D WebGL / Action Arcade</option>
            <option value="Racing & Drift">Racing / Car / Bike / Auto</option>
            <option value="Indian Indie / Meme">Indian Indie / Desi Viral</option>
            <option value="Mobile Browser Game">Mobile Touch Arcade</option>
            <option value="Other">Other Genre</option>
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
          <Globe className="w-3.5 h-3.5 text-cyan-400" />
          Playable Game URL * (Vercel, GitHub Pages, itch.io, Cloudflare, etc.)
        </label>
        <Input
          required
          type="url"
          value={gameUrl}
          onChange={(e) => setGameUrl(e.target.value)}
          placeholder="https://your-game.vercel.app/"
          className="bg-slate-950/70 border-white/10 text-white"
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-200">
            Cover Image 16:9 URL (Optional — OG / Promo / Drive)
          </label>
          <Input
            type="url"
            value={coverUrl}
            onChange={(e) => setCoverUrl(e.target.value)}
            placeholder="https://... (16:9 wide banner)"
            className="bg-slate-950/70 border-white/10 text-white"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-200">
            Store Card 3:4 URL (Optional — Vertical Poster)
          </label>
          <Input
            type="url"
            value={cardUrl}
            onChange={(e) => setCardUrl(e.target.value)}
            placeholder="https://... (3:4 portrait card)"
            className="bg-slate-950/70 border-white/10 text-white"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-200">Device Support</label>
          <select
            value={mobileReady}
            onChange={(e) => setMobileReady(e.target.value)}
            className="flex h-10 w-full rounded-md border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          >
            <option value="Both Desktop & Mobile">Both Desktop &amp; Mobile</option>
            <option value="Desktop Keyboard / Mouse">Desktop (Keyboard/Mouse)</option>
            <option value="Mobile Touch Priority">Mobile Touch Priority</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-200">Mobile Screen Orientation</label>
          <select
            value={mobileOrientation}
            onChange={(e) => setMobileOrientation(e.target.value)}
            className="flex h-10 w-full rounded-md border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          >
            <option value="auto">Auto / Responsive</option>
            <option value="landscape">Landscape (Racing / 3D Action)</option>
            <option value="portrait">Portrait (Vertical)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-200">Iframe Embed Status *</label>
          <select
            value={embedSupport}
            onChange={(e) => setEmbedSupport(e.target.value)}
            className="flex h-10 w-full rounded-md border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          >
            <option value="Iframe Embed Supported (Recommended)">Iframe Embed Supported (Recommended)</option>
            <option value="Can Whitelist avatarplay.in">Can Whitelist https://avatarplay.in</option>
            <option value="New Tab Only (Selectively Reviewed)">New Tab Only (Selectively Reviewed)</option>
          </select>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-200">Your Name / Studio *</label>
          <Input
            required
            value={creatorName}
            onChange={(e) => setCreatorName(e.target.value)}
            placeholder="e.g. Studio Pixel"
            className="bg-slate-950/70 border-white/10 text-white"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-200">Email or Instagram/X *</label>
          <Input
            required
            value={contactHandle}
            onChange={(e) => setContactHandle(e.target.value)}
            placeholder="e.g. @yourhandle or you@email.com"
            className="bg-slate-950/70 border-white/10 text-white"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-200">
          Short Description &amp; Controls (Optional)
        </label>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Tell players how to play, key features, confirm iframe embedding on https://avatarplay.in, and share your social link for credit..."
          className="flex w-full rounded-md border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
        />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <p className="text-xs text-slate-400 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          100% free listing with full developer credit &amp; link-back. Original / non-copyrighted games only.
        </p>

        <Button
          type="submit"
          disabled={submitting}
          className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold shrink-0 cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <Send className="w-4 h-4 mr-2" />
              Submit Game Free
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
