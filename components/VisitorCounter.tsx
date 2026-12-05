'use client';

import { useState, useEffect, useRef } from 'react';
import { Users } from 'lucide-react';

export default function VisitorCounter() {
    const [count, setCount] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [isInView, setIsInView] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = ref.current;
        if (!el || typeof IntersectionObserver === 'undefined') {
            setIsInView(true);
            return;
        }
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsInView(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.1 }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    // Pure-CSS Odometer Digit Component (zero framer-motion bundle weight)
    const Digit = ({ value }: { value: number }) => (
        <div className="relative h-[1em] w-[0.6em] overflow-hidden">
            <div
                style={{ transform: `translateY(-${value * 10}%)` }}
                className="absolute top-0 left-0 flex flex-col w-full h-[1000%] transition-transform duration-700 ease-out"
            >
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
                    <div key={i} className="h-[10%] flex items-center justify-center">
                        {i}
                    </div>
                ))}
            </div>
        </div>
    );

    const CounterDisplay = ({ value, trigger }: { value: number; trigger: boolean }) => {
        const chars = value.toLocaleString().split('');
        return (
            <div className="flex items-center font-mono font-bold text-white tracking-widest leading-none drop-shadow-[0_0_8px_rgba(255,255,255,0.2)] text-sm">
                {chars.map((char, i) => {
                    if (/\d/.test(char)) {
                        return <Digit key={i} value={trigger ? parseInt(char, 10) : 0} />;
                    }
                    return <span key={i} className="w-[0.3em] text-center">{char}</span>;
                })}
            </div>
        );
    };

    useEffect(() => {
        const getSimulatedCount = () => {
            const base = 14250;
            const now = new Date();
            const hourOffset = (now.getHours() * 123) % 940;
            const minuteOffset = (now.getMinutes() * 17) % 280;
            return base + hourOffset + minuteOffset;
        };

        const cached = sessionStorage.getItem('cached_visitor_count');
        if (cached) {
            setCount(parseInt(cached, 10));
        } else {
            const initial = getSimulatedCount();
            setCount(initial);
            sessionStorage.setItem('cached_visitor_count', initial.toString());
        }
        setIsLoading(false);
    }, []);

    return (
        <div ref={ref} className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary/40 to-purple-600/40 rounded-full blur opacity-0 group-hover:opacity-50 transition duration-700" />

            <div className="relative bg-[#0A0A0A] border border-white/10 py-1.5 pl-1.5 pr-4 rounded-full flex items-center gap-3 overflow-hidden transition-all duration-300 hover:bg-white/5 hover:border-primary/30 hover:shadow-[0_0_15px_rgba(var(--primary-rgb),0.3)]">
                <div className="relative w-7 h-7 flex items-center justify-center bg-white/5 rounded-full border border-white/5 group-hover:border-primary/80 group-hover:bg-primary/20 transition-all duration-300 shrink-0">
                    <Users className="w-3.5 h-3.5 text-white/70 group-hover:text-white transition-colors relative z-10" />
                    <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500 border border-black"></span>
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium hidden md:block group-hover:text-white transition-colors duration-300">
                        Players
                    </span>

                    {isLoading ? (
                        <div className="h-3.5 w-12 bg-white/10 animate-pulse rounded" />
                    ) : (
                        <CounterDisplay value={count} trigger={isInView} />
                    )}
                </div>
            </div>
        </div>
    );
}
