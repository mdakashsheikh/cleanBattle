/** What a WaterCanvas plays. Positions are in the scene's own units, not in pixels. */
export interface WaterScene {
    /** Moves everything `dt` seconds on. `age` is how long the scene has been playing. */
    step(dt: number, age: number): void;
    draw(ctx: CanvasRenderingContext2D, age: number): void;
    /** The pointer went through (x, y), moving down by `push` since the last call. */
    stir(x: number, y: number, push: number): void;
}

type Rgb = [number, number, number];

const GAP = 3;
const STEP = 1 / 120;
const STIFFNESS = 14;
const DAMPING = 1.3;
const SPREAD = 1700;

export const random = (min: number, max: number) => min + Math.random() * (max - min);

/** 0 before `from`, 1 after `to`, and a soft curve in between. */
export const ease = (value: number, from: number, to: number) => {
    const x = Math.min(1, Math.max(0, (value - from) / (to - from)));
    return x * x * (3 - 2 * x);
};

const mix = (clean: Rgb, dirty: Rgb, dirt: number, alpha = 1) => `rgba(${clean.map((c, i) => Math.round(c + (dirty[i] - c) * dirt)).join(',')},${alpha})`;

/** Water colours, from clean (0) to dirty (1). */
export const surfaceColor = (dirt: number, alpha?: number) => mix([86, 205, 247], [190, 178, 118], dirt, alpha);
export const bodyColor = (dirt: number, alpha?: number) => mix([0, 158, 222], [152, 138, 78], dirt, alpha);
export const deepColor = (dirt: number, alpha?: number) => mix([0, 92, 165], [92, 74, 38], dirt, alpha);

/** A water line made of small springs, so a push travels along it and bounces off the walls. */
export class WaterSurface {
    private offset: Float32Array;
    private speed: Float32Array;
    private rest = 0;

    constructor(private left: number, private right: number, public level: number, private swell: number) {
        const count = Math.ceil((right - left) / GAP) + 1;
        this.offset = new Float32Array(count);
        this.speed = new Float32Array(count);
    }

    push(x: number, force: number, width = 7) {
        for (let i = 0; i < this.speed.length; i++) {
            const distance = (this.left + i * GAP - x) / width;
            this.speed[i] += force * Math.exp(-distance * distance);
        }
    }

    step(dt: number) {
        const { offset, speed } = this;
        const last = offset.length - 1;
        for (this.rest += dt; this.rest >= STEP; this.rest -= STEP) {
            for (let i = 0; i <= last; i++) {
                const neighbours = offset[Math.max(0, i - 1)] + offset[Math.min(last, i + 1)] - 2 * offset[i];
                speed[i] += (SPREAD * neighbours - STIFFNESS * offset[i] - DAMPING * speed[i]) * STEP;
            }
            for (let i = 0; i <= last; i++) offset[i] += speed[i] * STEP;
        }
    }

    /** Height of the water at x. Several waves that never line up, plus the whole body rocking from side to side. */
    at(x: number, age: number) {
        const { left, right, swell, offset } = this;
        const place = Math.min(offset.length - 1.001, Math.max(0, (x - left) / GAP));
        const i = Math.floor(place);
        const ripple = offset[i] + (offset[i + 1] - offset[i]) * (place - i);
        const size = 150 / (right - left);
        const waves = Math.sin(x * 0.045 * size + age * 2.1) + 0.6 * Math.sin(x * 0.083 * size - age * 2.9) + 0.3 * Math.sin(x * 0.17 * size + age * 4.3);
        const rocking = Math.sin(age * 1.3) * (1 + 0.4 * Math.sin(age * 0.37)) * ((x - left) / (right - left) - 0.5) * 2;
        return this.level + ripple + swell * (waves * 0.6 + rocking);
    }

    trace(ctx: CanvasRenderingContext2D, age: number) {
        ctx.beginPath();
        for (let x = this.left; x < this.right + GAP; x += GAP) ctx.lineTo(x, this.at(x, age));
    }

    /** Fills from the water line down to `bottom`. Clip to the container first. */
    fill(ctx: CanvasRenderingContext2D, age: number, bottom: number, dirt: number) {
        const { left, right, level, swell } = this;

        // The far edge of the water, seen through the front.
        ctx.beginPath();
        for (let x = left; x < right + GAP; x += GAP) ctx.lineTo(x, this.at(left + right - x, age + 1.7) - swell * 1.2);
        ctx.lineTo(right + GAP, bottom);
        ctx.lineTo(left, bottom);
        ctx.fillStyle = surfaceColor(dirt, 0.55);
        ctx.fill();

        const depth = ctx.createLinearGradient(0, level - swell, 0, bottom);
        depth.addColorStop(0, surfaceColor(dirt));
        depth.addColorStop(0.25, bodyColor(dirt));
        depth.addColorStop(1, deepColor(dirt));
        this.trace(ctx, age);
        ctx.lineTo(right + GAP, bottom);
        ctx.lineTo(left, bottom);
        ctx.fillStyle = depth;
        ctx.fill();

        this.trace(ctx, age);
        ctx.lineWidth = Math.max(1.5, swell * 0.6);
        ctx.strokeStyle = `rgba(255,255,255,${0.8 - dirt * 0.5})`;
        ctx.stroke();
    }

    /** Sunlight that moves through the water. */
    rays(ctx: CanvasRenderingContext2D, age: number, bottom: number, strength: number) {
        const { left, right, level } = this;
        const width = right - left;
        const light = ctx.createLinearGradient(0, level, 0, bottom);
        light.addColorStop(0, `rgba(255,255,255,${0.38 * strength})`);
        light.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = light;
        for (let i = 0; i < 5; i++) {
            const x = left + width * ((i + 0.5) / 5 + 0.07 * Math.sin(age * 0.7 + i * 2.1));
            const beam = width * (0.035 + 0.025 * Math.sin(age * 1.1 + i * 1.7));
            const lean = width * (0.1 + 0.04 * Math.sin(age * 0.5 + i));
            ctx.beginPath();
            ctx.moveTo(x - beam, this.at(x - beam, age));
            ctx.lineTo(x + beam, this.at(x + beam, age));
            ctx.lineTo(x + beam * 2.4 - lean, bottom);
            ctx.lineTo(x - beam * 2.4 - lean, bottom);
            ctx.fill();
        }
    }
}

/** Air bubbles that wobble up and pop at the surface. */
export class Bubbles {
    private items: { x: number; y: number; r: number; phase: number }[] = [];

    constructor(private surface: WaterSurface, private scale = 1) {}

    add(x: number, y: number) {
        if (this.items.length < 40) this.items.push({ x, y, r: random(1, 3.2) * this.scale, phase: random(0, 6) });
    }

    step(dt: number, age: number) {
        this.items = this.items.filter((bubble) => {
            bubble.y -= (14 + bubble.r * 9) * dt * Math.sqrt(this.scale);
            bubble.x += Math.sin(age * 5 + bubble.phase) * 7 * dt * this.scale;
            if (bubble.y > this.surface.at(bubble.x, age) + bubble.r) return true;
            this.surface.push(bubble.x, -bubble.r * 5);
            return false;
        });
    }

    draw(ctx: CanvasRenderingContext2D) {
        ctx.lineWidth = 0.8 * this.scale;
        for (const { x, y, r } of this.items) {
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255,255,255,.22)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,.75)';
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.28, 0, Math.PI * 2);
            ctx.fillStyle = '#fff';
            ctx.fill();
        }
    }
}
