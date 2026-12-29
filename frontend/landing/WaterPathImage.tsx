'use client';
import { BUCKET, createHeroWater, PIPE, TANK } from './heroWater';
import WaterCanvas from './WaterCanvas';

const CLOUD = 'M0 24a13 13 0 0 1 14-13 20 20 0 0 1 37-3 15 15 0 0 1 21 14 9 9 0 0 1-3 17H12A12 12 0 0 1 0 24z';

/** Stalks of the plant beside the house: path, seconds per sway. */
const LEAVES: [string, number][] = [
    ['M66 450c-4-30-22-42-34-44 0 22 14 38 34 44z', 3.4],
    ['M70 450c-10-38-4-62 4-74 12 20 12 48-4 74z', 4.2],
    ['M74 450c2-30 14-44 28-50 2 24-8 42-28 50z', 3.7]
];

/** A rooftop tank, the pipe down the wall and the tap it feeds. The water is drawn between the back and the front. */
const WaterPathImage = ({ alt }: { alt: string }) => (
    <div role="img" aria-label={alt} className="relative">
        <svg viewBox="0 0 560 500" className="block w-full" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <defs>
                <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
                    <stop stopColor="#a9def8" />
                    <stop offset="1" stopColor="#eaf7fe" />
                </linearGradient>
                <radialGradient id="sun">
                    <stop stopColor="#fff6cf" />
                    <stop offset=".3" stopColor="#ffe89a" stopOpacity=".8" />
                    <stop offset="1" stopColor="#ffe89a" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="wall">
                    <stop stopColor="#fff" />
                    <stop offset="1" stopColor="#dbe6f3" />
                </linearGradient>
                <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
                    <stop stopColor="#eefaff" />
                    <stop offset=".5" stopColor="#a5dcf5" />
                    <stop offset="1" stopColor="#74c3ea" />
                </linearGradient>
                <linearGradient id="door">
                    <stop stopColor="#14b4f0" />
                    <stop offset="1" stopColor="#0085c4" />
                </linearGradient>
                <clipPath id="sky-circle">
                    <circle cx="290" cy="250" r="235" />
                </clipPath>
            </defs>

            <g clipPath="url(#sky-circle)">
                <path d="M55 15h470v470H55z" fill="url(#sky)" />
                <circle cx="425" cy="95" r="80" fill="url(#sun)" className="origin-center [transform-box:fill-box] motion-safe:animate-sun" />
                <g fill="#fff">
                    <g className="motion-safe:animate-cloud">
                        <path d={CLOUD} opacity=".9" transform="translate(60 130)" />
                    </g>
                    <g className="motion-safe:animate-cloud [animation-delay:-19s] [animation-duration:46s]">
                        <path d={CLOUD} opacity=".75" transform="translate(60 40) scale(1.4)" />
                    </g>
                </g>
            </g>
            <path d="M30 450h500" stroke="#2b3990" strokeWidth="6" />

            {/* Plant */}
            {LEAVES.map(([d, seconds], i) => (
                <path key={d} d={d} fill={['#3fae6a', '#2f9459', '#57c17f'][i]} className="origin-bottom [transform-box:fill-box] motion-safe:animate-sway" style={{ animationDuration: `${seconds}s` }} />
            ))}

            {/* House */}
            <path d="M110 220h270v230H110z" fill="url(#wall)" stroke="#2b3990" strokeWidth="6" />
            <path d="M113 224h264v13H113z" fill="#2b3990" opacity=".16" />
            <path d="M92 200h306v24H92z" fill="#2b3990" />
            <path d="M145 260h70v62h-70z" fill="url(#glass)" stroke="#2b3990" strokeWidth="5" />
            <path d="M180 260v62M145 291h70" stroke="#2b3990" strokeWidth="4" />
            <path d="M262 340h72v110h-72z" fill="url(#door)" stroke="#2b3990" strokeWidth="5" />
            <path d="M274 354h48v34h-48zM274 402h30v36h-30z" stroke="#fff" strokeWidth="2.5" opacity=".45" />
            <circle cx="320" cy="412" r="4" fill="#2b3990" />
            <path d="M145 365h70v42h-70z" fill="url(#glass)" stroke="#2b3990" strokeWidth="5" />

            {/* Behind the water */}
            <path d="M172 200v-22M290 200v-22" stroke="#2b3990" strokeWidth="8" />
            <path d={TANK} fill="#f3fbff" />
            <path d="M306 152h96a28 28 0 0 1 28 28v148h42" stroke="#2b3990" strokeWidth="26" strokeLinecap="butt" />
            <path d={PIPE} stroke="#bfe8fa" strokeWidth="14" strokeLinecap="butt" />
            <path d={BUCKET} fill="#fff" fillOpacity=".8" />
        </svg>

        <WaterCanvas create={createHeroWater} width={560} height={500} />

        <svg viewBox="0 0 560 500" className="pointer-events-none absolute inset-0 size-full" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            {/* Tank, cut open to show the water */}
            <path d="M166 84v80" stroke="#fff" strokeWidth="5" opacity=".55" />
            <path d={TANK} stroke="#2b3990" strokeWidth="6" />
            <path d="M146 72h170M208 72V56h46v16" stroke="#2b3990" strokeWidth="8" />

            {/* Shine along the pipe */}
            <path d="M312 143h90a37 37 0 0 1 37 37v126" stroke="#8f9be0" strokeWidth="2.5" opacity=".8" />
            <path d="M414 236h32M414 262h32" stroke="#2b3990" strokeWidth="7" />

            <path d="M466 312h22a20 20 0 0 1 20 20v16h-24v-6h-18z" fill="#2b3990" />
            <path d="M478 312v-14M464 296h28" stroke="#2b3990" strokeWidth="7" />
            <path d="M472 317h15a15 15 0 0 1 14 11" stroke="#8f9be0" strokeWidth="2.5" />

            <path d="M466 404l5 36" stroke="#fff" strokeWidth="4" opacity=".6" />
            <path d={BUCKET} stroke="#2b3990" strokeWidth="6" />
        </svg>
    </div>
);

export default WaterPathImage;
