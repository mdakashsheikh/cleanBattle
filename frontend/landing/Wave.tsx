/** Two uneven swells, repeated once so that half the width is a full loop. */
const SWELL = ' c110 -34 190 -30 300 -4 s210 30 330 6 s190 -26 290 -8 s170 20 280 6';
const PATH = `M0 34${SWELL}${SWELL} V90 H0z`;

const LAYERS = [
    { wave: 'h-full text-sky opacity-25 motion-safe:animate-wave [animation-duration:19s] [animation-direction:reverse]', bob: '[animation-duration:5.3s]' },
    { wave: 'h-5/6 text-sky opacity-35 motion-safe:animate-wave [animation-duration:13s]', bob: '[animation-duration:4.1s] [animation-delay:-1.5s]' },
    { wave: 'h-2/3 motion-safe:animate-wave', bob: '[animation-duration:3.4s] [animation-delay:-2.2s]' }
];

/** Moving water along the bottom of its parent, which must be `relative overflow-clip`. The front swell takes the text colour. */
const Wave = ({ className }: { className: string }) => (
    <div className={`pointer-events-none absolute inset-x-0 -bottom-px ${className}`} aria-hidden>
        {LAYERS.map(({ wave, bob }) => (
            <div key={wave} className={`absolute inset-0 origin-bottom motion-safe:animate-bob ${bob}`}>
                <svg viewBox="0 0 2400 60" preserveAspectRatio="none" className={`absolute bottom-0 left-0 w-[200%] ${wave}`}>
                    <path d={PATH} fill="currentColor" />
                </svg>
            </div>
        ))}
    </div>
);

export default Wave;
