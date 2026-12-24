/** A rooftop tank, the pipe down the wall and the tap it feeds. */
const WaterPathImage = ({ alt }: { alt: string }) => (
    <svg viewBox="0 0 560 500" role="img" aria-label={alt} className="w-full" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="290" cy="250" r="235" fill="#d8f1fc" />
        <path d="M30 450h500" stroke="#2b3990" strokeWidth="6" />

        {/* House */}
        <path d="M110 220h270v230H110z" fill="#fff" stroke="#2b3990" strokeWidth="6" />
        <path d="M92 200h306v24H92z" fill="#2b3990" />
        <path d="M145 260h70v62h-70z" fill="#bfe8fa" stroke="#2b3990" strokeWidth="5" />
        <path d="M180 260v62M145 291h70" stroke="#2b3990" strokeWidth="4" />
        <path d="M262 340h72v110h-72z" fill="#00aeef" stroke="#2b3990" strokeWidth="5" />
        <circle cx="320" cy="398" r="4" fill="#2b3990" />
        <path d="M145 365h70v42h-70z" fill="#bfe8fa" stroke="#2b3990" strokeWidth="5" />

        {/* Tank, cut open to show the water */}
        <path d="M172 200v-22M290 200v-22" stroke="#2b3990" strokeWidth="8" />
        <path d="M156 72h150v94a12 12 0 0 1-12 12H168a12 12 0 0 1-12-12z" fill="#fff" />
        <path d="M156 112c13-9 25-9 38 0s25 9 38 0 25-9 38 0 24 8 36 1v53a12 12 0 0 1-12 12H168a12 12 0 0 1-12-12z" fill="#00aeef" />
        <path d="M156 72h150v94a12 12 0 0 1-12 12H168a12 12 0 0 1-12-12z" stroke="#2b3990" strokeWidth="6" />
        <path d="M146 72h170M208 72V56h46v16" stroke="#2b3990" strokeWidth="8" />
        <path d="M184 142h26M232 156h34" stroke="#fff" strokeWidth="5" opacity=".7" />

        {/* Pipe: navy wall with water moving inside */}
        <path d="M306 152h96a28 28 0 0 1 28 28v148h42" stroke="#2b3990" strokeWidth="26" strokeLinecap="butt" />
        <path d="M303 152h99a28 28 0 0 1 28 28v148h42" stroke="#bfe8fa" strokeWidth="14" strokeLinecap="butt" />
        <path d="M303 152h99a28 28 0 0 1 28 28v148h42" stroke="#00aeef" strokeWidth="7" strokeDasharray="22 16" className="motion-safe:animate-water-flow" />
        <path d="M414 236h32M414 262h32" stroke="#2b3990" strokeWidth="7" />

        {/* Tap and bucket */}
        <path d="M466 312h22a20 20 0 0 1 20 20v16h-24v-6h-18z" fill="#2b3990" />
        <path d="M478 312v-14M464 296h28" stroke="#2b3990" strokeWidth="7" />
        <path d="M496 354v44" stroke="#00aeef" strokeWidth="9" />
        <path d="M456 394h80l-9 56h-62z" fill="#fff" stroke="#2b3990" strokeWidth="6" />
        <path d="M462 414h68l-5 33h-58z" fill="#00aeef" />

        {/* Shine */}
        <path d="M86 96v32M70 112h32M352 66v24M340 78h24M488 214v22M477 225h22" stroke="#00aeef" strokeWidth="6" />
    </svg>
);

export default WaterPathImage;
