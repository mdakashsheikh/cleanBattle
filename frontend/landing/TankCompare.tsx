'use client';
import { useEffect, useRef, useState } from 'react';
import { createCleanTank, createDirtyTank, INSIDE } from './tankWater';
import WaterCanvas from './WaterCanvas';

const Tank = ({ dirty }: { dirty: boolean }) => (
    <div className="relative">
        <svg viewBox="0 0 600 390" className="block w-full" aria-hidden>
            <path d="M0 0h600v390H0z" fill={dirty ? '#e9e4d4' : '#d8f1fc'} />
            <path d={INSIDE} fill={dirty ? '#f6f2e6' : '#fff'} />
        </svg>
        <WaterCanvas create={dirty ? createDirtyTank : createCleanTank} width={600} height={390} />
        <svg viewBox="0 0 600 390" className="absolute inset-0 size-full" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            {dirty && (
                <>
                    {/* Algae on the walls, mud at the bottom */}
                    <path d="M60 110c22 8 12 30 24 46s-6 34 8 54-10 40 2 62-14 30-34 34zM540 104c-26 12-10 32-26 50s8 36-8 56 12 42-4 60 14 32 38 36z" fill="#55702f" />
                    <path d="M60 128c12 10 6 26 13 40s-4 30 4 46-6 30-17 40zM540 126c-14 10-5 26-13 42s4 30-4 48 6 32 17 40z" fill="#3f5722" />
                    <path d="M60 296c50-24 90 8 140-8s90-14 140 4 80-18 120-8 50 4 80 14v22a30 30 0 0 1-30 30H90a30 30 0 0 1-30-30z" fill="#6d5230" />
                    <path d="M60 318c60-14 100 6 160-4s110 8 170 0 100-6 150 4v2a30 30 0 0 1-30 30H90a30 30 0 0 1-30-30z" fill="#4a3519" />
                </>
            )}
            <path d="M80 92v190" stroke="#fff" strokeWidth="9" opacity={dirty ? 0.18 : 0.5} />
            <path d={INSIDE} stroke="#2b3990" strokeWidth="12" />
            <path d="M36 70h528M230 70V40h140v30" stroke="#2b3990" strokeWidth="14" />
        </svg>
    </div>
);

/** A tank before and after cleaning, with a handle to drag between the two. */
const TankCompare = ({ before, after, label }: { before: string; after: string; label: string }) => {
    const frame = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState(92);
    const [touched, setTouched] = useState(false);

    // Wipe halfway once it is on screen, to show that it moves.
    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                observer.disconnect();
                setPosition((current) => (current === 92 ? 50 : current));
            },
            { threshold: 0.6 }
        );
        if (frame.current) observer.observe(frame.current);
        return () => observer.disconnect();
    }, []);

    const slide = touched ? '' : 'motion-safe:transition-all motion-safe:duration-[1600ms] motion-safe:ease-in-out';

    return (
        <div ref={frame} className="relative overflow-hidden rounded-2xl has-focus-visible:outline-4 has-focus-visible:outline-offset-4 has-focus-visible:outline-sky">
            <Tank dirty={false} />
            <div className={`absolute inset-0 ${slide}`} style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
                <Tank dirty />
            </div>
            <span className="absolute bottom-3 left-3 rounded-lg bg-ink px-3 py-1 text-base font-semibold text-white">{before}</span>
            <span className="absolute right-3 bottom-3 rounded-lg bg-ink px-3 py-1 text-base font-semibold text-white">{after}</span>
            <div className={`absolute inset-y-0 w-1 -translate-x-1/2 bg-white ${slide}`} style={{ left: `${position}%` }}>
                <svg viewBox="0 0 48 48" className="absolute top-1/2 left-1/2 size-12 max-w-none -translate-1/2" fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <circle cx="24" cy="24" r="24" fill="#fff" />
                    <path d="m18 16-8 8 8 8M30 16l8 8-8 8" stroke="#2b3990" />
                </svg>
            </div>
            <input
                type="range"
                min={0}
                max={100}
                value={position}
                aria-label={label}
                onChange={(e) => {
                    setTouched(true);
                    setPosition(Number(e.target.value));
                }}
                className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
            />
        </div>
    );
};

export default TankCompare;
