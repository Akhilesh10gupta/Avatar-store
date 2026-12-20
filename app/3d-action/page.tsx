import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Flame, Gamepad2, Globe, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import AdsterraBanner from '@/components/AdsterraBanner';
import ThreeDActionArcade, { type ActionGameCard } from '@/components/ThreeDActionArcade';

export const metadata: Metadata = {
  title: 'Free Online 3D Browser Games — Play Without Download | AvatarPlay',
  description:
    'Play 29 free online games and 3D browser games without downloading! Race Formula & sky tracks, pilot Ruin Circuit mechs, fly in exo-armor, shoot, fight, and explore open worlds instantly at AvatarPlay.',
  keywords: [
    'free online games',
    'online games',
    'free browser games',
    'free online 3D games',
    'play games online without download',
    '3D racing browser games',
    'WebGL action games',
    'Ruin Circuit game online',
    'Formula Racer browser game',
    'Kitewake GP Iron Skies',
    'free online games India',
    'AvatarPlay',
  ],
  alternates: {
    canonical: 'https://avatarplay.in/3d-action',
  },
  openGraph: {
    title: 'Free Online 3D Browser Games — 29 Games Without Download | AvatarPlay',
    description:
      'Play free online 3D racing, drift, mech action, powered-armor flight, multiplayer FPS, arcade fighting, and open-world browser games instantly with zero downloads.',
    url: 'https://avatarplay.in/3d-action',
    type: 'website',
  },
};

const ARCADE_FAQS = [
  {
    question: 'Can I play these free online 3D browser games without downloading anything?',
    answer:
      'Yes! All 29 games in our 3D Browser Games Arcade run directly inside Google Chrome, Safari, Edge, or mobile browsers using WebGL and WebAssembly with zero APK or EXE downloads.',
  },
  {
    question: 'Are all online games on AvatarPlay completely free to play?',
    answer:
      'Every game on AvatarPlay is 100% free to play online. You can launch Instant Embed games directly inside our player or open full-screen WebAssembly titles in a dedicated browser tab.',
  },
  {
    question: 'Do these free browser games work on both mobile phones and PC?',
    answer:
      'Most racing, drift, and casual 3D games work smoothly on both Android/iOS touchscreens and desktop keyboards, while multiplayer FPS and track racers give the best frame rates on Chrome or Edge.',
  },
  {
    question: 'Where can I find Indian viral meme games and desi downloads?',
    answer:
      'You can explore our entire collection of viral Indian meme games and desi browser & Android hits anytime on the AvatarPlay Browse page.',
  },
];

// Revalidate every hour & cache via Cloudflare CDN — zero runtime Firestore reads
export const revalidate = 3600;

const ACTION_GAMES: ActionGameCard[] = [
  {
    id: 'ruin-circuit-3d',
    title: 'Ruin Circuit',
    tagline: 'Pilot Cobalt through Scarlet Quay & Glasswing Falls missions',
    genre: '3D Sci-Fi Mech Action',
    category: 'Action & Sports',
    rating: 4.9,
    plays: '18K',
    badge: 'MECH 3D',
    badgeColor: 'bg-sky-600',
    cardImage: '/games/ruin-circuit-card.webp',
    description:
      'Escape the ambush at Scarlet Quay or drop into Glasswing Falls with your squad as Cobalt, a high-speed blue racing mech in WebAssembly 3D.',
    features: ['2 Missions', 'Squad Combat', 'Instant Play'],
  },
  {
    id: 'formula-racer-3d',
    title: 'Formula Racer',
    tagline: 'Floodlit Las Vegas Strip GP — 2 laps against 7 rivals',
    genre: '3D Night Formula Racing',
    category: 'Racing & Drift',
    rating: 4.8,
    plays: '24K',
    badge: 'VEGAS GP',
    badgeColor: 'bg-fuchsia-600',
    cardImage: '/games/formula-racer-card.webp',
    description:
      'Race a Mindblown Formula car through two floodlit neon laps of the Las Vegas Strip Circuit against seven competitive AI rivals.',
    features: ['Night Strip', '8-Car Grid', 'Desktop & Mobile'],
    externalPlayUrl: 'https://formula.mindblown.ai/',
  },
  {
    id: 'kitewake-gp-3d',
    title: 'Kitewake GP: Iron Skies',
    tagline: '3-lap aerial sky-pod racing & combat against 6 rivals',
    genre: '3D Anti-Gravity Sky Racing',
    category: 'Racing & Drift',
    rating: 4.9,
    plays: '15K',
    badge: 'SKY RACER',
    badgeColor: 'bg-orange-600',
    cardImage: '/games/kitewake-gp-card.webp',
    description:
      'Pilot high-speed anti-gravity sky racers across towering steel bridges, fire weapons, hit airbrakes through turns, and win 3-lap aerial heats.',
    features: ['6 Racers', 'Weapon Combat', 'Instant Play'],
  },
  {
    id: 'browser-gp-3d',
    title: 'Browser GP',
    tagline: 'Race 23 classic circuits with 11 teams & online rooms',
    genre: '3D Formula GP Racing',
    category: 'Racing & Drift',
    rating: 4.9,
    plays: '64K',
    badge: 'GP RACER',
    badgeColor: 'bg-red-600',
    cardImage: '/games/browser-gp-card.webp',
    description:
      'Compete across 23 international asphalt circuits against AI drivers or friends in private rooms with instant WebGL play and zero downloads.',
    features: ['23 Circuits', 'Multiplayer Rooms', 'Instant Play'],
  },
  {
    id: 'venge-io',
    title: 'Venge.io',
    tagline: 'Fast-paced 3D multiplayer arena FPS shooter in WebGL',
    genre: '3D Multiplayer FPS',
    category: 'Action & Sports',
    rating: 4.9,
    plays: '92K',
    badge: 'FPS HIT',
    badgeColor: 'bg-rose-600',
    cardImage: '/games/venge-io-card.webp',
    description:
      'Jump straight into objective-based 3D shooter arenas with unique heroes, custom cards, and high-speed gunplay inside your browser.',
    features: ['Multiplayer FPS', '3D WebGL', 'Instant Play'],
  },
  {
    id: 'aegis-3d',
    title: 'AEGIS',
    tagline: '27 armored flight suits — explore, fight gangs & close rifts',
    genre: '3D Powered-Armor Action',
    category: 'Open World',
    rating: 4.9,
    plays: '22K',
    badge: '3D FLIGHT',
    badgeColor: 'bg-amber-600',
    cardImage: '/games/aegis-card.webp',
    description:
      'Suit up in 27 unlockable powered-armor suits across 5 3D modes: Free Flight, City Patrol, Invasion, Gate Run, and Northstar Pier with instant WebGL play.',
    features: ['27 Armor Suits', '5 3D Modes', 'Instant Play'],
  },
  {
    id: 'shadow-tide-3d',
    title: 'Shadow Tide: Cala Verde',
    tagline: 'Three lives — swim through sea caves & storm-lashed shipyard',
    genre: '3D Survival Ocean Adventure',
    category: 'Action & Sports',
    rating: 4.8,
    plays: '14K',
    badge: 'SURVIVAL',
    badgeColor: 'bg-cyan-600',
    cardImage: '/games/shadow-tide-card.webp',
    description:
      'Dive into moonlit waters with three lives, navigate dark sea caves and a storm-battered shipyard, and challenge friends on the same ocean route.',
    features: ['Sea Caves', '3-Life Challenge', 'Route Share'],
    externalPlayUrl: 'https://max7.dev/tide',
  },
  {
    id: 'summit-rumble-3d',
    title: 'Summit Rumble',
    tagline: 'Pick your fighter & brawl atop a freezing mountain summit',
    genre: 'Arcade Fighting Action',
    category: 'Action & Sports',
    rating: 4.8,
    plays: '12K',
    badge: 'FIGHTER',
    badgeColor: 'bg-orange-600',
    cardImage: '/games/summit-rumble-card.webp',
    description:
      'Choose your fighter, swap opponents instantly, and land explosive 1v1 martial-arts combos in a high-altitude snowy mountain summit arena.',
    features: ['1v1 Arcade', 'Multiple Fighters', 'Full Screen'],
    externalPlayUrl: 'https://gameslop.live/play/summit-rumble/',
  },
  {
    id: 'bicycle-kicks-3d',
    title: 'Bicycle Kicks',
    tagline: 'Time the cross & smash overhead bicycle-kick goals',
    genre: '3D Arcade Football Sports',
    category: 'Action & Sports',
    rating: 4.8,
    plays: '16K',
    badge: 'FOOTBALL',
    badgeColor: 'bg-emerald-600',
    cardImage: '/games/bicycle-kicks-card.webp',
    description:
      'Launch mid-air with razor-sharp timing and bury flaming overhead bicycle-kick volleys inside a packed floodlit stadium.',
    features: ['Overhead Kicks', 'Arcade Timing', 'Mobile & PC'],
    externalPlayUrl: 'https://bicycle-kicks-e179jl.uat.rive.to/',
  },
  {
    id: 'kick-mx-3d',
    title: 'Kick MX 3D',
    tagline: 'Daily track motocross dirt-bike racing & stunts in 3D',
    genre: '3D Dirt-Bike Racing',
    category: 'Racing & Drift',
    rating: 4.8,
    plays: '47K',
    badge: 'NEW BIKE',
    badgeColor: 'bg-orange-600',
    cardImage: '/games/kick-mx-card.webp',
    description:
      'Hit massive dirt ramps, nail mid-air whips, and compete on daily motocross tracks in a dedicated full-screen browser tab.',
    features: ['Daily Track', 'Dirt-Bike 3D', 'Stunts'],
    externalPlayUrl: 'https://www.kickmx.com/',
  },
  {
    id: 'metro-city-crime-3d',
    title: 'Metro City Crime 3D',
    tagline: 'Classic 3D open-world street driving & city action port',
    genre: '3D Open World Action',
    category: 'Open World',
    rating: 4.8,
    plays: '86K',
    badge: 'OPEN CITY',
    badgeColor: 'bg-amber-600',
    cardImage: '/games/metro-city-crime-card.webp',
    description:
      'Roam a bustling 3D metropolis, hijack street rides, complete underworld missions, and cruise highways in a full-screen browser tab.',
    features: ['Open Metropolis', 'Street Driving', 'WebAssembly'],
    externalPlayUrl: 'https://play.libertycityonline.co.uk/',
  },
  {
    id: 'grandprem-io',
    title: 'GrandPrem.io',
    tagline: 'Vintage 3D GP racing & weekly ghost leaderboard',
    genre: '3D Grand Prix Racing',
    category: 'Racing & Drift',
    rating: 4.9,
    plays: '68K',
    badge: 'VIRAL',
    badgeColor: 'bg-rose-600',
    cardImage: '/games/grandprem-card.webp',
    description:
      'Tear through vintage Italian-style circuits in a stylized open-wheel racer with slipstream corners and tight lap-time leaderboards.',
    features: ['3D WebGL', 'Time Trials', 'Instant Play'],
  },
  {
    id: 'rallyrun-io',
    title: 'RallyRun.io',
    tagline: 'Low-poly 3D rally drifting across scenic tracks',
    genre: '3D Rally Racing',
    category: 'Racing & Drift',
    rating: 4.8,
    plays: '54K',
    badge: 'TRENDING',
    badgeColor: 'bg-orange-600',
    cardImage: '/games/rallyrun-card.webp',
    description:
      'Master handbrake slides across snow passes and mountain switchbacks right in your browser with arcade rally physics.',
    features: ['Drift Physics', 'Snow & Mountain', 'Instant Play'],
  },
  {
    id: 'teleoperator-nyc-3d',
    title: 'Teleoperator NYC',
    tagline: 'Drive voxel cars & roam block-by-block New York City',
    genre: '3D Open World Sandbox',
    category: 'Open World',
    rating: 4.8,
    plays: '49K',
    badge: 'NEW',
    badgeColor: 'bg-cyan-600',
    cardImage: '/games/teleoperator-nyc-card.webp',
    description:
      'Remote-pilot yellow cabs, supercars, and delivery trucks across a sunny Manhattan sandbox filled with ramps and traffic.',
    features: ['Open NYC', 'Vehicle Swap', 'Voxel 3D'],
  },
  {
    id: 'outpost-horizon-3d',
    title: 'Outpost Horizon',
    tagline: 'Cozy 3D off-road overland & island exploration',
    genre: '3D Off-Road Adventure',
    category: 'Open World',
    rating: 4.9,
    plays: '44K',
    badge: 'EXPLORE',
    badgeColor: 'bg-emerald-600',
    cardImage: '/games/outpost-horizon-card.webp',
    description:
      'Climb rocky trails, cross desert canyons, and discover scenic outposts in a relaxing 4x4 physics exploration world.',
    features: ['4x4 Physics', 'Biomes', 'Zero Pressure'],
  },
  {
    id: 'slow-roads-io',
    title: 'Slow Roads',
    tagline: 'Endless procedural 3D zen scenic driving simulator',
    genre: 'Endless Scenic Drive',
    category: 'Open World',
    rating: 4.9,
    plays: '95K',
    badge: 'CLASSIC',
    badgeColor: 'bg-teal-600',
    cardImage: '/games/slowroads-card.webp',
    description:
      'Unwind on infinite procedurally generated highways with dynamic weather, sunset skies, and smooth cruiser controls.',
    features: ['Infinite Roads', 'Day/Night', 'Zen Mode'],
  },
  {
    id: 'dailylap-io',
    title: 'DailyLap.io',
    tagline: 'One fresh F1-style track every day — beat the global ghost',
    genre: 'Daily Time Attack',
    category: 'Racing & Drift',
    rating: 4.7,
    plays: '39K',
    badge: 'DAILY',
    badgeColor: 'bg-indigo-600',
    cardImage: '/games/dailylap-card.webp',
    description:
      'Compete on a brand-new circuit every 24 hours, nail every apex, and climb the worldwide daily lap leaderboard.',
    features: ['Daily Track', 'Ghost Racers', 'WebGL'],
  },
  {
    id: 'storm-race-3d',
    title: 'Storm Race 3D',
    tagline: 'Build & tune Mini-4WD pocket racers at Tsuchiya Workshop',
    genre: 'Mini-4WD Sim & Race',
    category: 'Racing & Drift',
    rating: 4.7,
    plays: '31K',
    badge: 'BUILDER',
    badgeColor: 'bg-red-600',
    cardImage: '/games/storm-race-card.webp',
    description:
      'Customize chassis, high-RPM motors, and rollers in 3D before unleashing your Mini-4WD car on high-banked loops.',
    features: ['Car Tuning', '3D Inspect', 'Mini-4WD'],
  },
  {
    id: 'shopify-skate-3d',
    title: 'BFCM Skate 3D',
    tagline: 'Vibrant cel-shaded coastal island skateboarding',
    genre: '3D Skateboarding',
    category: 'Action & Sports',
    rating: 4.7,
    plays: '41K',
    badge: 'SKATE',
    badgeColor: 'bg-sky-600',
    cardImage: '/games/shopify-skate-card.webp',
    description:
      'Carve boardwalks, pull flip tricks off oceanfront ramps, and cruise a bright cel-shaded island with multiplayer skaters.',
    features: ['Cel-Shaded', 'Trick Combos', 'Multiplayer'],
  },
  {
    id: 'dirtbound-3d',
    title: 'DirtBound Rally',
    tagline: 'Multiplayer rally stage racing with garage tuning',
    genre: 'Multiplayer Rally 3D',
    category: 'Racing & Drift',
    rating: 4.8,
    plays: '62K',
    badge: 'MULTIPLAYER',
    badgeColor: 'bg-purple-600',
    cardImage: '/games/dirtbound-card.webp',
    description:
      'Race solo time-trials or live multiplayer dirt stages with custom paint jobs, daily challenges, and crisp gravel handling.',
    features: ['Online Rooms', 'Daily Challenge', 'Rally 3D'],
    externalPlayUrl: 'https://dirtbound.fr/',
  },
  {
    id: 'turbo-rc-racer-3d',
    title: 'Turbo RC Racer 3D',
    tagline: 'Retro 1999-style toy RC car arcade cup in WebAssembly',
    genre: 'Retro RC 3D Racer',
    category: 'Racing & Drift',
    rating: 4.9,
    plays: '84K',
    badge: 'RETRO RC',
    badgeColor: 'bg-amber-600',
    cardImage: '/games/turbo-rc-racer-card.webp',
    description:
      'Race miniature radio-controlled cars through suburban driveways and neighborhood tracks with arcade pickups and turbo boosts.',
    features: ['Full Classic', 'Power-Ups', 'WebAssembly'],
    externalPlayUrl: 'https://bottleship.pages.dev/?game=revolt',
  },
  {
    id: 'street-cage-soccer-3d',
    title: 'Street Cage Soccer 3D',
    tagline: 'Freestyle cage football, panna skills & acrobatic volleys',
    genre: '3D Street Football',
    category: 'Action & Sports',
    rating: 4.8,
    plays: '79K',
    badge: 'FAN FAVORITE',
    badgeColor: 'bg-red-600',
    cardImage: '/games/street-cage-soccer-card.webp',
    description:
      'Pull off nutmegs, wall rebounds, and acrobatic 4v4 street football tricks across urban cages directly in your browser.',
    features: ['Skill Tricks', '4v4 Street', 'Retro Console'],
    externalPlayUrl: 'https://fifastreet2.fun/',
  },
  {
    id: 'manhattan-web-swing-3d',
    title: 'Manhattan Web-Swing 3D',
    tagline: 'Physics web-swinging & rooftop parkour across 3D New York',
    genre: 'Open World Action',
    category: 'Open World',
    rating: 4.9,
    plays: '91K',
    badge: 'OPEN CITY',
    badgeColor: 'bg-rose-700',
    cardImage: '/games/manhattan-web-swing-card.webp',
    description:
      'Swing between Manhattan skyscrapers using physics-based web lines, race across rooftops, and explore a classic 3D city free-roam.',
    features: ['Web-Swinging', 'Manhattan 3D', 'Browser Port'],
    externalPlayUrl: 'https://wix3.com/ps2/R_SM2/',
  },
  {
    id: 'crt-city-80s-open-world',
    title: 'CRT City: 80s Open World',
    tagline: 'Explore a retro 1980s neon city with CRT scanlines',
    genre: '3D Open World Action',
    category: 'Open World',
    rating: 4.9,
    plays: '84K',
    badge: 'TOP PICK',
    badgeColor: 'bg-fuchsia-600',
    cardImage: '/games/crt-city-card.jpg',
    description:
      'Steal classic 80s rides, outrun police patrols, and roam neon synthwave streets inside a crisp browser sandbox.',
    features: ['Free Roam', 'Synthwave', 'Open World'],
  },
  {
    id: 'midnight-neon-underground-3d',
    title: 'Midnight Neon: Underground',
    tagline: 'High-speed highway street racing & custom nitro builds',
    genre: '3D Street Racing',
    category: 'Racing & Drift',
    rating: 4.8,
    plays: '63K',
    badge: 'RACING',
    badgeColor: 'bg-cyan-600',
    cardImage: '/games/midnight-underground-card.jpg',
    description:
      'Blast down midnight expressways with turbo boost, weave through traffic, and unlock custom widebody tuners.',
    features: ['Nitro Boost', 'Traffic Dodge', 'Tuner Cars'],
    externalPlayUrl: 'https://nfsu2.xyz/',
  },
  {
    id: 'tactical-infiltrator-3d',
    title: 'Tactical Infiltrator 3D',
    tagline: 'Cinematic stealth espionage & covert base infiltration',
    genre: '3D Stealth Action',
    category: 'Action & Sports',
    rating: 4.7,
    plays: '48K',
    badge: 'STEALTH',
    badgeColor: 'bg-emerald-700',
    cardImage: '/games/tactical-infiltrator-card.jpg',
    description:
      'Slip past searchlights, disable security terminals, and neutralize hostile guards using suppressed tactical gear.',
    features: ['Stealth Ops', 'AI Guards', 'Tactical 3D'],
    externalPlayUrl: 'https://playigi.com/',
  },
  {
    id: 'apex-outlaw-3d',
    title: 'Apex Outlaw: Desert Run',
    tagline: 'Dusty canyon chase missions & outlaw getaway driving',
    genre: '3D Action Adventure',
    category: 'Action & Sports',
    rating: 4.8,
    plays: '55K',
    badge: 'CHASE',
    badgeColor: 'bg-amber-700',
    cardImage: '/games/apex-outlaw-card.jpg',
    description:
      'Tear across red-rock canyons, smash through roadblocks, and survive high-intensity desert bounty chases.',
    features: ['Desert Chase', 'Stunt Jumps', 'Action 3D'],
  },
  {
    id: 'urban-syndicate-3d',
    title: 'Urban Syndicate 3D',
    tagline: 'Tactical city heist & neon district takeover shooter',
    genre: '3D Crime Action',
    category: 'Action & Sports',
    rating: 4.7,
    plays: '51K',
    badge: 'CRIME 3D',
    badgeColor: 'bg-rose-600',
    cardImage: '/games/urban-syndicate-card.jpg',
    description:
      'Command the streets in high-stakes district raids, armored getaway runs, and intense cover firefights.',
    features: ['City Missions', 'Vehicle Combat', 'Action 3D'],
    externalPlayUrl: 'https://play.samp.directory/',
  },
  {
    id: 'librecorsa-3d-sim',
    title: 'LibreCorsa 3D Sim',
    tagline: 'Open-source 3D track telemetry & GT simulation racer',
    genre: '3D Track Simulation',
    category: 'Racing & Drift',
    rating: 4.8,
    plays: '36K',
    badge: 'SIM RACER',
    badgeColor: 'bg-indigo-600',
    cardImage: '/games/librecorsa-card.jpg',
    description:
      'Experience realistic tire grip, braking zones, and clean open-source 3D circuit racing right in your browser.',
    features: ['Sim Physics', 'GT Tracks', 'WebGL 3D'],
    externalPlayUrl: 'https://librecorsa.org/play',
  },
];

export default function ThreeDActionPage() {
  const totalInstant = ACTION_GAMES.filter((g) => !g.externalPlayUrl).length;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'Free Online 3D Browser Games Arcade | AvatarPlay',
        url: 'https://avatarplay.in/3d-action',
        description:
          'Curated collection of 29 free online 3D racing, drift, mech action, flight, FPS, fighting, sports, and open-world browser games playable without downloads.',
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: ACTION_GAMES.length,
          itemListElement: ACTION_GAMES.map((game, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: game.title,
            url: `https://avatarplay.in/game/${game.id}`,
          })),
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: ARCADE_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#07090f] text-slate-100 pb-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Slim Arcade Header — Compact so games show immediately above the fold */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[radial-gradient(ellipse_at_top,rgba(6,182,212,0.12),transparent_60%),linear-gradient(to_bottom,rgba(15,23,42,0.9),#07090f)]">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 relative">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Link
                  href="/"
                  prefetch={false}
                  className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 px-2.5 py-1 text-slate-300 hover:text-white transition-colors"
                >
                  <ArrowLeft className="w-3 h-3" />
                  <span>Home</span>
                </Link>
                <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 px-2.5 py-1 font-bold text-cyan-300">
                  <Flame className="w-3 h-3 text-orange-400" />
                  3D Action &amp; Racing Hub
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                3D Browser Games Arcade
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
                {ACTION_GAMES.length} curated 3D racing, open-world, drift &amp; street classics —
                instant WebGL play with zero installs.
              </p>
            </div>

            {/* Compact Arcade Stat Pills */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/90 border border-white/10 px-3 py-1.5">
                <Gamepad2 className="w-3.5 h-3.5 text-cyan-400" />
                <span className="font-bold text-white">{ACTION_GAMES.length}</span>
                <span className="text-slate-400">3D Games</span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/90 border border-white/10 px-3 py-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-bold text-white">{totalInstant}</span>
                <span className="text-slate-400">Instant Embed</span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/90 border border-white/10 px-3 py-1.5">
                <Globe className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-slate-300 font-semibold">100% Free</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 space-y-6">
        {/* Top Adsterra Placement */}
        <AdsterraBanner className="mx-auto" />

        {/* Interactive Compact Arcade Grid */}
        <ThreeDActionArcade games={ACTION_GAMES} />

        {/* Bottom Adsterra Placement */}
        <AdsterraBanner className="mx-auto pt-2" />

        {/* Compact Info Strip */}
        <div className="rounded-xl border border-white/10 bg-slate-900/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>
              <strong className="text-slate-200">Pro Tip:</strong> &ldquo;Instant&rdquo; games run
              directly inside AvatarPlay. &ldquo;Play Tab&rdquo; games open in full-screen browser
              mode for optimal WebGL &amp; WebAssembly speed.
            </span>
          </div>
          <Link
            href="/browse"
            prefetch={false}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 text-white font-semibold shrink-0 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Explore Viral Desi Games</span>
          </Link>
        </div>

        {/* SEO Content & FAQs Section (Below cards & ads — zero impact on above-the-fold layout) */}
        <section
          aria-labelledby="browser-games-seo-heading"
          className="rounded-2xl border border-white/10 bg-slate-900/40 p-5 sm:p-7 space-y-6"
        >
          <div className="space-y-2 max-w-4xl">
            <h2
              id="browser-games-seo-heading"
              className="text-lg sm:text-xl font-bold text-white"
            >
              Play Free Online Games &amp; 3D Browser Games — No Download Needed
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Welcome to the AvatarPlay 3D Arcade — a handpicked hub of{' '}
              <strong className="text-slate-200">free online games</strong> and{' '}
              <strong className="text-slate-200">free browser games</strong> built with modern WebGL
              and WebAssembly. Whether you want high-speed circuit racing, street drifting, multiplayer
              arena shooters, motocross stunts, or cozy open-world drives, every title launches
              instantly in your browser without heavy downloads or installs. Looking for trending Indian
              hits instead? Check out our{' '}
              <Link href="/browse" prefetch={false} className="text-cyan-400 hover:underline font-medium">
                Viral Indian Meme Games collection
              </Link>
              .
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            {ARCADE_FAQS.map((faq) => (
              <div
                key={faq.question}
                className="rounded-xl border border-white/10 bg-slate-950/60 p-4 space-y-1.5"
              >
                <h3 className="text-xs sm:text-sm font-bold text-white">{faq.question}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
