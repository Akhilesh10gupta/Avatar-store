'use client';

import {
    ArrowLeft,
    Award,
    Briefcase,
    Code,
    Database,
    ExternalLink,
    FileText,
    Gamepad2,
    Github,
    Globe,
    GraduationCap,
    Layout,
    Linkedin,
    Mail,
    MapPin,
    Server,
    Shield,
    Sparkles,
    Terminal,
    Zap,
} from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { motion } from 'framer-motion';

interface ExperienceItem {
    role: string;
    company: string;
    status: string;
    period: string;
    location: string;
    highlights: string[];
    tags: string[];
}

interface SkillBranch {
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    accent: string;
    border: string;
    barColor: string;
    skills: { name: string; level: number }[];
    tags: string[];
}

interface ProjectItem {
    title: string;
    subtitle: string;
    type: string;
    description: string;
    tech: string[];
    liveUrl: string;
    githubUrl: string;
}

const EXPERIENCE: ExperienceItem[] = [
    {
        role: 'Freelance Full-Stack Developer',
        company: 'Independent Contractor',
        status: 'ACTIVE QUEST',
        period: 'Feb 2025 – Present',
        location: 'Remote',
        highlights: [
            'Engineered high-performance web applications and dynamic interfaces using React.js, Next.js, TypeScript, and Tailwind CSS.',
            'Managed complex client-side state using Zustand/Redux and integrated secure RESTful APIs for production platforms.',
            'Developed interactive media dashboards, analytics trackers, and responsive payment flows for independent clients.',
        ],
        tags: ['React.js', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Zustand', 'Redux', 'RESTful APIs'],
    },
    {
        role: 'Frontend Developer',
        company: 'Waysorted (Contract)',
        status: 'QUEST COMPLETED',
        period: 'Dec 2024 – Feb 2025',
        location: 'Remote',
        highlights: [
            'Engineered dynamic, accessible UI components and modern landing flows using Next.js, React, and Tailwind CSS.',
            'Converted high-fidelity Figma designs into pixel-perfect, responsive layouts with optimized client-side load performance.',
        ],
        tags: ['Next.js', 'React.js', 'Tailwind CSS', 'TypeScript', 'Figma', 'UI/UX Optimization'],
    },
    {
        role: 'Full-Stack Developer',
        company: 'Weknow Technologies',
        status: 'QUEST COMPLETED',
        period: 'Nov 2022 – Apr 2024',
        location: 'Ayodhya, UP',
        highlights: [
            'Spearheaded development of dynamic client portals (Hotel Raj Palace, Tipsy Town) leveraging JavaScript, PHP, MySQL, and CSS.',
            'Collaborated with senior engineers to transform UI/UX specifications into robust web features and peer code reviews.',
        ],
        tags: ['JavaScript (ES6+)', 'PHP', 'MySQL', 'CSS3', 'Client Portals'],
    },
];

const SKILL_BRANCHES: SkillBranch[] = [
    {
        title: 'Frontend Arsenal',
        subtitle: 'Client Architecture & UI',
        icon: <Layout className="w-5 h-5" />,
        accent: 'text-blue-400',
        border: 'border-blue-500/30',
        barColor: 'bg-blue-400',
        skills: [
            { name: 'HTML5 & Modern CSS3', level: 96 },
            { name: 'React.js & Next.js (App Router)', level: 95 },
            { name: 'Tailwind CSS & Bootstrap', level: 95 },
            { name: 'TypeScript & JavaScript (ES6+)', level: 92 },
            { name: 'State: Zustand & Redux Toolkit', level: 88 },
        ],
        tags: ['React.js', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Zustand', 'Redux Toolkit'],
    },
    {
        title: 'Backend & Logic',
        subtitle: 'Server, APIs & Programming',
        icon: <Server className="w-5 h-5" />,
        accent: 'text-emerald-400',
        border: 'border-emerald-500/30',
        barColor: 'bg-emerald-400',
        skills: [
            { name: 'RESTful APIs Architecture', level: 92 },
            { name: 'PHP & Dynamic Server Portals', level: 85 },
            { name: 'Node.js & Server Integration', level: 84 },
            { name: 'C++ (OOPs & Problem Solving)', level: 82 },
        ],
        tags: ['RESTful APIs', 'Node.js', 'PHP', 'C++', 'Spring Boot', 'Microservices'],
    },
    {
        title: 'Data Vault & Media',
        subtitle: 'Databases & Asset Pipelines',
        icon: <Database className="w-5 h-5" />,
        accent: 'text-purple-400',
        border: 'border-purple-500/30',
        barColor: 'bg-purple-400',
        skills: [
            { name: 'Cloudinary (Media Delivery & Uploads)', level: 90 },
            { name: 'MySQL (Relational Queries & Schema)', level: 88 },
            { name: 'Firebase (Firestore & Auth)', level: 85 },
            { name: 'PostgreSQL & Database Systems', level: 82 },
        ],
        tags: ['Firebase Firestore', 'Firebase Auth', 'Cloudinary', 'MySQL', 'PostgreSQL', 'DBMS'],
    },
    {
        title: 'Platforms & Tooling',
        subtitle: 'Workflow & Deployments',
        icon: <Terminal className="w-5 h-5" />,
        accent: 'text-cyan-400',
        border: 'border-cyan-500/30',
        barColor: 'bg-cyan-400',
        skills: [
            { name: 'VS Code & Engineering Environment', level: 95 },
            { name: 'Git & GitHub Version Control', level: 94 },
            { name: 'Vercel & Render Cloud Hosting', level: 90 },
            { name: 'Full-Stack & SPA Architecture', level: 90 },
        ],
        tags: ['Git', 'GitHub', 'Vercel', 'Render', 'Vite', 'Figma to Code'],
    },
];

const PROJECTS: ProjectItem[] = [
    {
        title: 'AvatarPlay',
        subtitle: 'Next.js Game Distribution Platform',
        type: 'Live Platform',
        description:
            'Full-stack gaming hub engineered with Next.js App Router, Tailwind CSS, and Firebase. Features an Epic-style hero carousel, instant WebGL embeds, XP/leveling, AI blog automation, and Cloudinary media pipelines.',
        tech: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Firebase', 'Cloudinary AI', 'Gemini API'],
        liveUrl: 'https://avatarplay.in/',
        githubUrl: 'https://github.com/Akhilesh10gupta/Avatar-store',
    },
    {
        title: 'Waysorted',
        subtitle: 'Unified Creator Tool Suite',
        type: 'SaaS Product',
        description:
            'High-performance unified productivity tool suite replacing multiple disconnected utilities — featuring Palettable for color palettes, Frames to PDF, and Wayspace for personalized creator workflows.',
        tech: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'GSAP', 'MongoDB'],
        liveUrl: 'https://www.waysorted.com/',
        githubUrl: 'https://github.com/Waysorted-s-Organisation/waysorted-web',
    },
    {
        title: 'Project Animus',
        subtitle: '3D Memory Corridor Web Tribute',
        type: 'Interactive 3D',
        description:
            'Interactive web tribute and 3D memory corridor simulator built with HTML5 Canvas 3D particle vortex, Eagle Vision filter mode, interactive Leap of Faith, and a hybrid Web Audio API engine.',
        tech: ['HTML5 Canvas 3D', 'JavaScript (ES6+)', 'Web Audio API', 'Custom CSS HUD', 'Vite'],
        liveUrl: 'https://assassincreed-abstergo.vercel.app/',
        githubUrl: 'https://github.com/rajnigupta0560-art/Assassin-creed',
    },
    {
        title: 'ExtraBite',
        subtitle: 'Food Donation Platform',
        type: 'Full Stack',
        description:
            'Real-time food donation system connecting donors and receivers to reduce waste — supporting role-based JWT auth, OTP pickup verification, real-time food listings, and donation ratings.',
        tech: ['React', 'Tailwind CSS', 'Java', 'Spring Boot 3.5', 'PostgreSQL', 'Docker'],
        liveUrl: 'https://extrabite.vercel.app/',
        githubUrl: 'https://github.com/Akhilesh10gupta/Extrabite',
    },
    {
        title: 'Musiz',
        subtitle: 'Music Discovery Experience',
        type: 'Creative UI',
        description:
            'Modern music discovery platform built with React and Tailwind CSS, featuring artist grids, soundwave animations, 3D visuals, and smooth Framer Motion transitions.',
        tech: ['JavaScript', 'React', 'Tailwind CSS', 'Framer Motion', 'Three.js'],
        liveUrl: 'https://musiz-v2.vercel.app/',
        githubUrl: 'https://github.com/Akhilesh10gupta/musiz',
    },
    {
        title: 'TipsyTown',
        subtitle: 'Restaurant Showcase Experience',
        type: 'Frontend',
        description:
            'Responsive restaurant website built for smooth browsing across menus, chef highlights, testimonials, and reservations on mobile and desktop.',
        tech: ['HTML5', 'CSS3', 'JavaScript', 'Bootstrap'],
        liveUrl: 'https://akhilesh10gupta.github.io/Tipsytown/',
        githubUrl: 'https://github.com/Akhilesh10gupta/Tipsytown',
    },
];

const CORE_PILLARS = [
    { title: 'Code Sorcery', desc: 'Writing clean, efficient, and scalable algorithms.' },
    { title: 'UX Strategy', desc: 'Designing intuitive interfaces for optimal player experience.' },
    { title: 'Performance', desc: 'Optimizing load times for frame-perfect execution.' },
];

const COURSEWORK = [
    { name: 'Data Structures & Algorithms', tier: 'LEGENDARY' },
    { name: 'Operating Systems', tier: 'EPIC' },
    { name: 'Database Management (DBMS)', tier: 'RARE' },
    { name: 'Object Oriented Programming', tier: 'RARE' },
    { name: 'Computer Networking', tier: 'COMMON' },
];

const PORTFOLIO_URL = 'https://portfolio-akhilesh-gupta.vercel.app/';
const RESUME_URL = 'https://drive.google.com/file/d/1nKrG9MeUVxU15QtCa1inEaZcL0pxrSkg/view?usp=sharing';
const LINKEDIN_URL = 'https://www.linkedin.com/in/akhilesh-gupta-826067228/';
const GITHUB_URL = 'https://github.com/Akhilesh10gupta';

export default function DeveloperPage() {
    return (
        <main className="min-h-screen bg-[#030303] text-white pt-2 md:pt-4 pb-16 overflow-x-hidden relative">
            {/* Ambient Background */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[560px] bg-primary/10 rounded-full blur-[150px]" />
                <div className="absolute bottom-0 right-0 w-[560px] h-[560px] bg-purple-600/10 rounded-full blur-[150px]" />
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:32px_32px]" />
            </div>

            <div className="container mx-auto px-4 max-w-6xl relative z-10">
                {/* Compact Top Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 mb-6 md:mb-8">
                    <Link href="/" prefetch={false}>
                        <Button variant="outline" size="sm" className="gap-2 bg-zinc-900/70 hover:bg-zinc-800 text-white border-white/10">
                            <ArrowLeft className="w-4 h-4" />
                            Back to Store
                        </Button>
                    </Link>

                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] sm:text-xs font-mono uppercase tracking-wider">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                        <span>Available for Quest • Gorakhpur, India</span>
                    </div>
                </div>

                <div className="space-y-16 md:space-y-20">
                {/* Hero / Character Section */}
                <section className="flex flex-col items-center text-center max-w-4xl mx-auto relative">
                    <motion.div
                        animate={{ y: [0, -16, 0] }}
                        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute -left-16 top-10 hidden lg:block text-primary/20"
                    >
                        <Code className="w-20 h-20" />
                    </motion.div>
                    <motion.div
                        animate={{ y: [0, 16, 0] }}
                        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                        className="absolute -right-16 top-24 hidden lg:block text-purple-500/20"
                    >
                        <Gamepad2 className="w-20 h-20" />
                    </motion.div>

                    {/* Avatar Frame */}
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.5 }}
                        className="relative w-36 h-36 sm:w-44 sm:h-44 mb-7 group mx-auto"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-primary via-purple-500 to-cyan-500 rounded-full blur-md opacity-70 group-hover:opacity-100 transition-opacity" />
                        <div className="relative w-full h-full bg-black rounded-full overflow-hidden border-2 border-white/15">
                            <img
                                src="/akhilesh-portfolio.webp"
                                alt="Akhilesh Gupta"
                                className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500"
                            />
                        </div>
                        <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap bg-black/90 backdrop-blur-md border border-primary/50 text-primary px-4 py-1 rounded-full text-xs font-mono uppercase tracking-widest shadow-[0_0_20px_rgba(37,99,235,0.4)]">
                            Lvl. 99 Full-Stack Dev
                        </div>
                    </motion.div>

                    <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight mb-3 bg-clip-text text-transparent bg-gradient-to-r from-white via-primary to-cyan-300">
                        AKHILESH GUPTA
                    </h1>

                    <div className="flex flex-wrap items-center justify-center gap-3 text-lg md:text-xl font-medium text-muted-foreground mb-6">
                        <Terminal className="w-5 h-5 text-primary" />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-400 font-semibold">
                            Full-Stack Developer • Creator of AvatarPlay
                        </span>
                    </div>

                    <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed border-l-2 border-primary/60 pl-5 text-left italic bg-white/[0.03] p-4 rounded-r-xl mb-6">
                        &ldquo;Crafting immersive digital experiences with clean code and futuristic design. Specializing in React, Next.js, TypeScript, and scalable full-stack web applications that perform as good as they look.&rdquo;
                    </p>

                    {/* Currently Equipped Tech */}
                    <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
                        <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground mr-1">
                            Equipped:
                        </span>
                        {['React', 'Next.js', 'TypeScript', 'Node.js', 'Tailwind CSS', 'Firebase'].map((tech) => (
                            <span
                                key={tech}
                                className="px-3 py-1 rounded-lg bg-zinc-900/90 border border-white/10 text-xs font-medium text-slate-200"
                            >
                                {tech}
                            </span>
                        ))}
                    </div>

                    {/* Action Links */}
                    <div className="flex flex-wrap items-center justify-center gap-3">
                        <a href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer">
                            <Button size="lg" className="h-11 px-6 bg-white text-black hover:bg-white/90 font-bold gap-2">
                                <Globe className="w-4 h-4" />
                                Live Portfolio
                            </Button>
                        </a>
                        <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
                            <Button size="lg" className="h-11 px-6 bg-primary hover:bg-primary/90 text-white font-bold gap-2 shadow-lg shadow-primary/30">
                                <Linkedin className="w-4 h-4" />
                                LinkedIn
                            </Button>
                        </a>
                        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                            <Button size="lg" variant="outline" className="h-11 px-6 bg-zinc-900/80 border-white/15 hover:bg-zinc-800 text-white font-semibold gap-2">
                                <Github className="w-4 h-4" />
                                GitHub
                            </Button>
                        </a>
                        <a href={RESUME_URL} target="_blank" rel="noopener noreferrer">
                            <Button size="lg" variant="outline" className="h-11 px-6 bg-zinc-900/80 border-cyan-500/30 hover:bg-cyan-500/10 text-cyan-300 font-semibold gap-2">
                                <FileText className="w-4 h-4" />
                                Resume
                            </Button>
                        </a>
                    </div>

                    {/* Core Pillars */}
                    <div className="grid sm:grid-cols-3 gap-4 w-full mt-12 text-left">
                        {CORE_PILLARS.map((pillar) => (
                            <div
                                key={pillar.title}
                                className="p-5 rounded-2xl bg-zinc-900/50 border border-white/10 space-y-1.5"
                            >
                                <h2 className="text-sm font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
                                    <Sparkles className="w-4 h-4" />
                                    {pillar.title}
                                </h2>
                                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{pillar.desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Experience & Education */}
                <section className="space-y-10">
                    <div className="flex items-center gap-4">
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/20" />
                        <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-wider flex items-center gap-3 text-white">
                            <Briefcase className="text-cyan-400 w-7 h-7" />
                            Quest Logs &amp; Education
                        </h2>
                        <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/20" />
                    </div>

                    <div className="grid lg:grid-cols-3 gap-6">
                        {EXPERIENCE.map((item) => (
                            <div
                                key={`${item.company}-${item.period}`}
                                className="p-6 rounded-2xl bg-zinc-900/60 border border-white/10 flex flex-col justify-between space-y-4 hover:border-cyan-400/40 transition-colors"
                            >
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                                        <span
                                            className={
                                                item.status === 'ACTIVE QUEST'
                                                    ? 'px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold'
                                                    : 'px-2.5 py-0.5 rounded-full bg-white/5 text-slate-400 border border-white/10 font-semibold'
                                            }
                                        >
                                            {item.status}
                                        </span>
                                        <span className="text-muted-foreground">{item.period}</span>
                                    </div>

                                    <div>
                                        <h3 className="text-lg font-bold text-white">{item.role}</h3>
                                        <p className="text-sm text-cyan-400 font-medium">
                                            {item.company} • <span className="text-muted-foreground">{item.location}</span>
                                        </p>
                                    </div>

                                    <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground list-disc pl-4">
                                        {item.highlights.map((point) => (
                                            <li key={point} className="leading-relaxed">
                                                {point}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="flex flex-wrap gap-1.5 pt-2">
                                    {item.tags.map((tag) => (
                                        <span
                                            key={tag}
                                            className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[11px] text-slate-300"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Education Card */}
                    <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-zinc-900/90 to-slate-900/70 border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="space-y-2">
                            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-400">
                                <GraduationCap className="w-4 h-4" />
                                Training Complete • 2021 – 2025
                            </div>
                            <h3 className="text-xl font-bold text-white">B.Tech in Computer Science &amp; Engineering (CSE)</h3>
                            <p className="text-sm text-muted-foreground">Dr. Ram Manohar Lohia Avadh University, Ayodhya</p>
                        </div>

                        <div className="flex flex-wrap gap-2 max-w-xl">
                            {COURSEWORK.map((course) => (
                                <span
                                    key={course.name}
                                    className="px-3 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-slate-200 flex items-center gap-2"
                                >
                                    <span>{course.name}</span>
                                    <span className="text-[10px] font-mono text-cyan-400">{course.tier}</span>
                                </span>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Attribute Matrix / Skills */}
                <section className="space-y-10">
                    <div className="flex items-center gap-4">
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/20" />
                        <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-wider flex items-center gap-3 text-white">
                            <Zap className="text-yellow-400 w-7 h-7 fill-yellow-400" />
                            Attribute Matrix
                        </h2>
                        <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/20" />
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        {SKILL_BRANCHES.map((branch) => (
                            <div
                                key={branch.title}
                                className={`p-6 bg-zinc-900/50 backdrop-blur-sm border ${branch.border} rounded-2xl space-y-5`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className={`p-2.5 rounded-xl bg-zinc-900 border border-white/10 ${branch.accent}`}>
                                            {branch.icon}
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-white">{branch.title}</h3>
                                            <p className="text-xs text-muted-foreground">{branch.subtitle}</p>
                                        </div>
                                    </div>
                                    <Award className="w-4 h-4 text-white/30" />
                                </div>

                                <div className="space-y-3">
                                    {branch.skills.map((skill) => (
                                        <div key={skill.name} className="space-y-1.5">
                                            <div className="flex justify-between text-xs font-medium">
                                                <span className="text-slate-200">{skill.name}</span>
                                                <span className="font-mono text-muted-foreground">{skill.level}%</span>
                                            </div>
                                            <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                                <div
                                                    style={{ width: `${skill.level}%` }}
                                                    className={`h-full ${branch.barColor} rounded-full`}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="flex flex-wrap gap-1.5 pt-1">
                                    {branch.tags.map((tag) => (
                                        <span
                                            key={tag}
                                            className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[11px] text-slate-300"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Projects / Game Library */}
                <section className="space-y-10">
                    <div className="flex items-center gap-4">
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/20" />
                        <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-wider flex items-center gap-3 text-white">
                            <Shield className="text-primary w-7 h-7 fill-primary" />
                            Featured Projects
                        </h2>
                        <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/20" />
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {PROJECTS.map((project) => (
                            <div
                                key={project.title}
                                className="group bg-[#0A0A0A] border border-white/10 rounded-2xl p-6 flex flex-col justify-between hover:border-primary/50 transition-all duration-300 hover:-translate-y-1"
                            >
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="px-3 py-1 rounded-full bg-primary/10 border border-primary/25 text-[11px] font-bold text-primary uppercase tracking-wide">
                                            {project.type}
                                        </span>
                                        <span className="text-[11px] font-mono text-emerald-400">● LIVE</span>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-bold text-white group-hover:text-primary transition-colors">
                                            {project.title}
                                        </h3>
                                        <p className="text-xs text-cyan-400/80 font-mono">{project.subtitle}</p>
                                    </div>

                                    <p className="text-sm text-muted-foreground leading-relaxed">{project.description}</p>

                                    <div className="flex flex-wrap gap-1.5">
                                        {project.tech.map((t) => (
                                            <span
                                                key={t}
                                                className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-white/5 text-slate-300 border border-white/5"
                                            >
                                                {t}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2.5 pt-5 mt-5 border-t border-white/10">
                                    <a
                                        href={project.liveUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs font-bold transition-colors"
                                    >
                                        <ExternalLink className="w-3.5 h-3.5" />
                                        Launch Live
                                    </a>
                                    <a
                                        href={project.githubUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/15 text-slate-200 text-xs font-semibold transition-colors"
                                    >
                                        <Github className="w-3.5 h-3.5" />
                                        Code
                                    </a>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Comms Uplink / Contact Card */}
                <section className="rounded-3xl border border-white/10 bg-gradient-to-r from-zinc-900/90 via-slate-900/80 to-zinc-900/90 p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="space-y-2 text-center md:text-left">
                        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-400">
                            <MapPin className="w-3.5 h-3.5" />
                            Gorakhpur, India • Open for Freelance &amp; Full-Stack Roles
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-bold text-white">Want to Collaborate or Build Something?</h2>
                        <p className="text-sm text-muted-foreground">
                            Direct email: <span className="text-white font-medium">gakhilesh946@gmail.com</span>
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
                        <a href="mailto:gakhilesh946@gmail.com">
                            <Button size="lg" className="gap-2 bg-primary hover:bg-primary/90 text-white font-bold">
                                <Mail className="w-4 h-4" />
                                Send Email
                            </Button>
                        </a>
                        <a href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer">
                            <Button size="lg" variant="outline" className="gap-2 border-white/15 bg-black/40 hover:bg-white/10 text-white">
                                <Globe className="w-4 h-4" />
                                Full Portfolio
                            </Button>
                        </a>
                    </div>
                </section>
                </div>
            </div>
        </main>
    );
}
