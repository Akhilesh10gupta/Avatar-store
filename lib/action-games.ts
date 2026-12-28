import type { Game } from './firestore';

export type ActionCategory = 'Racing & Drift' | 'Open World' | 'Action & Sports';

export interface ActionGameCard {
  id: string;
  title: string;
  tagline: string;
  genre: string;
  category: ActionCategory;
  rating: number;
  plays: string;
  badge: string;
  badgeColor: string;
  cardImage: string;
  description: string;
  features: string[];
  externalPlayUrl?: string;
  isNew?: boolean;
}

export const ACTION_GAMES: ActionGameCard[] = [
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
    id: 'mudvolt-3d',
    title: 'Mudvolt: Indoor 450 SX',
    tagline: '22-rider 3D indoor supercross dirt-bike racing & time trials',
    genre: '3D Supercross Bike Racing',
    category: 'Racing & Drift',
    rating: 4.9,
    plays: '1K',
    badge: 'MX 3D',
    badgeColor: 'bg-emerald-600',
    cardImage: '/games/mudvolt-card.jpg',
    description:
      'Race 450cc dirt bikes inside a floodlit supercross stadium across 22-rider heats and Time Trials with cockpit camera and mobile touch controls.',
    features: ['22 Riders', 'Time Trial Ghost', 'Desktop & Mobile'],
  },
  {
    id: 'low-sun-3d',
    title: 'Low Sun',
    tagline: 'Burnout-style 3D arcade driving, Crash Mode & 8 Crash Junctions',
    genre: '3D Crash & Arcade Racing',
    category: 'Racing & Drift',
    rating: 4.9,
    plays: '1K',
    badge: 'CRASH 3D',
    badgeColor: 'bg-amber-600',
    cardImage: 'https://low-sun-five.vercel.app/media/low-sun-cover.jpg',
    description:
      'Drift across four golden-hour coastal & industrial worlds, trigger Burnout-inspired Crash Mode mayhem, and chase Gold damage medals in 8 Crash Junctions.',
    features: ['Crash Junctions', '4 Open Worlds', 'Instant Play'],
  },
  {
    id: 'phaseblade-3d',
    title: 'PHASEBLADE',
    tagline: 'Indian indie 3D sword-blink parkour action across 5 flooded districts',
    genre: '3D Sword-Blink Action',
    category: 'Action & Sports',
    rating: 4.9,
    plays: '1K',
    badge: 'BLADE 3D',
    badgeColor: 'bg-violet-600',
    cardImage: 'https://phaseblade.prithvibtw.com/poster.jpg',
    description:
      'Throw your blade, teleport-blink into enemies, chain slow-motion sword kills, wall-run across a drowned neon city, and beat global ghosts. (Desktop Recommended)',
    features: ['Blade Blink', 'Slow-Mo Action', 'Desktop Only'],
  },
  {
    id: 'game-gacha-3d-claw-machine',
    title: 'Game Gacha 3D Claw Machine',
    tagline: 'Real-time 3D physics claw machine — catch 21 plushies free',
    genre: '3D Arcade & Claw Machine',
    category: 'Action & Sports',
    rating: 4.8,
    plays: '1K',
    badge: '3D ARCADE',
    badgeColor: 'bg-pink-600',
    cardImage: 'https://gamegacha.com/embedded/claw-machine/unlimited-en.png',
    description:
      'Line up the claw from front and side views with Rapier3D physics, rotate the 3D cabinet, and drop to collect all 21 plushies with unlimited free tries.',
    features: ['21 Plushies', '3D Physics', 'Instant Play'],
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
  {
    id: 'hanakakusen-3d',
    title: 'Hanakakusen: Nose Blackhead Removal 3D',
    tagline: 'Viral 3D WebGL ASMR pore extraction simulator with 7 tools',
    genre: '3D Simulation & ASMR',
    category: 'Action & Sports',
    rating: 4.8,
    plays: '1K',
    badge: '3D VIRAL',
    badgeColor: 'bg-rose-600',
    cardImage: 'https://oichikonnyaku.com/hanakakusen/ogp.png',
    description:
      'Pick a client, warm up with a steam towel, and extract 3D pores using 7 interactive tools with realistic Three.js skin physics on desktop and mobile.',
    features: ['3D ASMR Sim', '7 Tools', 'Desktop & Mobile'],
    externalPlayUrl: 'https://oichikonnyaku.com/hanakakusen/',
  },
  {
    id: 'fall-line-3d',
    title: 'Fall Line – Ski & Snowboard 3D',
    tagline: 'Carve down Tsering Ri (6,230m) on skis or snowboard against 47 gates & ghost runs',
    genre: '3D Alpine Ski & Snowboard Racing',
    category: 'Racing & Drift',
    rating: 4.9,
    plays: '1K',
    badge: 'ALPINE 3D',
    badgeColor: 'bg-sky-600',
    cardImage: '/games/fall-line-card.webp',
    description:
      'Carve deep powder down Himalayan peak Tsering Ri at 6,230m on skis or a snowboard, clear 47 slalom gates, and race your own ghost run on desktop or mobile.',
    features: ['Ski & Snowboard', '47 Slalom Gates', 'Desktop & Mobile'],
  },
  {
    id: 'fuji-drift-3d',
    title: 'Fuji Drift: North Shore',
    tagline: 'Drift a retro Japanese sports coupe across a 3.56 km Mount Fuji mountain circuit',
    genre: '3D Mountain Drift Racing',
    category: 'Racing & Drift',
    rating: 4.8,
    plays: '1K',
    badge: 'DRIFT PC',
    badgeColor: 'bg-amber-600',
    cardImage: '/games/fuji-drift-card.webp',
    description:
      'Push a retro Japanese drift coupe sideways through cedar switchbacks and lakeside bends along a 3.56 km Mount Fuji circuit with nitro boosts & leaderboards. (Desktop Only)',
    features: ['3.56 km Loop', 'Nitro & Handbrake', 'Desktop Only'],
    isNew: true,
  },
  {
    id: 'karachi-rush-3d',
    title: 'Karachi Rush',
    tagline: '3D scooter street racing & delivery brawl from Saddar to Sea View',
    genre: '3D Scooter Racing & Action',
    category: 'Racing & Drift',
    rating: 4.8,
    plays: '1K',
    badge: 'SCOOTER 3D',
    badgeColor: 'bg-emerald-600',
    cardImage: 'https://cdn.jsdelivr.net/gh/Akhilesh10gupta/avatarplay-media@main/cards/1798198990755_b224b5b290.webp',
    description:
      'Weave through bustling Karachi traffic from Saddar to Sea View on a scooter! Trigger turbo boosts, dodge buses and auto-rickshaws, throw chappals, and play Delivery Race or Street Brawl on desktop and mobile.',
    features: ['Saddar to Sea View', 'Boost & Chappal', 'Desktop & Mobile'],
    isNew: true,
  },
  {
    id: 'stick-skate-riot-3d',
    title: 'Stick Skate Riot: Ink Streets',
    tagline: 'Free open-world 3D city skating — grind buses, power lines, rooftops & trains',
    genre: '3D Open-World Skateboarding',
    category: 'Action & Sports',
    rating: 4.9,
    plays: '1K',
    badge: 'SKATE 3D',
    badgeColor: 'bg-orange-600',
    cardImage: 'https://stick-skate-riot-arcade.scholarlylark5.chatgpt.site/promo/Gameplay-bus.jpg',
    description:
      'Skate a hand-drawn 3D city in Stick Skate Riot: Ink Streets by DeathWish Games! Pull flips, darkslides, and massive combos across moving buses, power lines, rooftops, and trains on desktop and mobile.',
    features: ['Bus & Rail Grinds', 'Flips & Combos', 'Desktop & Mobile'],
    isNew: true,
  },
];

function inferActionCategory(game: Game): ActionCategory {
  if (
    game.actionCategory === 'Racing & Drift' ||
    game.actionCategory === 'Open World' ||
    game.actionCategory === 'Action & Sports'
  ) {
    return game.actionCategory;
  }
  const text = `${game.genre || ''} ${game.title || ''}`.toLowerCase();
  if (/racing|drift|car|bike|scooter|kart|formula|rally|moto|auto/.test(text)) {
    return 'Racing & Drift';
  }
  if (/open[- ]world|city|explore|sandbox|roam/.test(text)) {
    return 'Open World';
  }
  return 'Action & Sports';
}

function formatCompactPlays(count?: number): string {
  const n = Number(count || 0);
  if (n >= 1000) return `${Math.max(1, Math.round(n / 1000))}K`;
  if (n > 0) return `${n}`;
  return '1K';
}

/**
 * Syncs static ACTION_GAMES entries with Firestore Super Admin edits (markAsNew3d, actionCategory, showIn3dAction).
 */
export function syncStaticActionGamesWithCatalog(
  staticGames: ActionGameCard[],
  catalogGames: Game[]
): ActionGameCard[] {
  const catalogById = new Map<string, Game>();
  for (const game of catalogGames) {
    if (game?.id) catalogById.set(game.id, game);
  }

  return staticGames
    .filter((staticGame) => {
      const dbGame = catalogById.get(staticGame.id);
      return dbGame?.showIn3dAction !== false;
    })
    .map((staticGame) => {
      const dbGame = catalogById.get(staticGame.id);
      if (!dbGame) return staticGame;
      return {
        ...staticGame,
        category: dbGame.actionCategory || staticGame.category,
        isNew: dbGame.markAsNew3d !== undefined ? Boolean(dbGame.markAsNew3d) : staticGame.isNew,
      };
    });
}

/**
 * Merges static curated 3D games with approved Firestore games marked `showIn3dAction: true`
 * so Super Admin edits and approvals reflect on /3d-action without requiring code edits.
 */
export function mergeActionGamesWithCatalog(
  staticGames: ActionGameCard[],
  catalogGames: Game[]
): ActionGameCard[] {
  const syncedStatic = syncStaticActionGamesWithCatalog(staticGames, catalogGames);
  const staticIds = new Set(staticGames.map((g) => g.id));
  const dynamicEntries: ActionGameCard[] = [];

  for (const game of catalogGames) {
    if (!game?.id || !game.showIn3dAction || staticIds.has(game.id)) continue;
    const cleanSnippet = (game.description || '')
      .replace(/^#+\s.*$/gm, '')
      .replace(/[*_`>#-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    dynamicEntries.push({
      id: game.id,
      title: game.title,
      tagline: cleanSnippet.slice(0, 105) || `${game.genre || '3D Browser Game'} by ${game.developer || 'Indie Creator'}`,
      genre: game.genre || '3D Browser Game',
      category: inferActionCategory(game),
      rating: typeof game.rating === 'number' && game.rating > 0 ? game.rating : 4.8,
      plays: formatCompactPlays(game.downloadCount),
      badge: game.openInNewTab ? '3D ARCADE' : 'WEBGL 3D',
      badgeColor: game.openInNewTab ? 'bg-amber-600' : 'bg-cyan-600',
      cardImage: game.cardImage || game.coverImage || '/logo.png',
      description: cleanSnippet.slice(0, 220) || game.genre || 'Play free online in browser.',
      features: [
        game.openInNewTab ? 'New Tab Play' : 'Instant Embed',
        game.mobileOrientation === 'landscape' ? 'Landscape Ready' : 'Browser 3D',
        'No Download',
      ],
      ...(game.openInNewTab && game.webPlayUrl ? { externalPlayUrl: game.webPlayUrl } : {}),
      isNew: Boolean(game.markAsNew3d),
    });
  }

  // Catalog comes newest-first; reversing appends newest dynamic entries at end so spotlight .reverse() shows newest #1
  return [...syncedStatic, ...dynamicEntries.reverse()];
}
