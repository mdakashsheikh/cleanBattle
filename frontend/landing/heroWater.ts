import { bodyColor, Bubbles, deepColor, ease, random, surfaceColor, WaterSurface, type WaterScene } from './water';

export const TANK = 'M156 72h150v94a12 12 0 0 1-12 12H168a12 12 0 0 1-12-12z';
export const PIPE = 'M303 152h99a28 28 0 0 1 28 28v148h42';
export const BUCKET = 'M456 394h80l-9 56h-62z';

const TAP = { x: 496, y: 346 };
const GRAVITY = 520;
/** The water leaves the tap already moving. */
const TAP_SPEED = 70;
const TAP_OPENS = 0.8;

/** Passing streaks in the pipe: dash, gap, speed, width, opacity. */
const STREAKS = [
    [34, 41, 95, 3, 0.55],
    [12, 57, 130, 2, 0.8],
    [58, 73, 70, 5, 0.22]
];

/** The tank feeds the tap, the tap fills the bucket. The water starts dirty and runs clean. */
export const createHeroWater = (): WaterScene => {
    const tankShape = new Path2D(TANK);
    const pipeShape = new Path2D(PIPE);
    const bucketShape = new Path2D(BUCKET);
    const tank = new WaterSurface(153, 309, 108, 3.4);
    const bucket = new WaterSurface(453, 539, 446, 0.9);
    const tankBubbles = new Bubbles(tank);
    const bucketBubbles = new Bubbles(bucket, 0.7);
    let drops: { x: number; y: number; vx: number; vy: number; r: number }[] = [];

    /** How far down the falling water has come. */
    const streamEnd = (age: number) => {
        const t = Math.max(0, age - TAP_OPENS);
        return Math.min(TAP.y + TAP_SPEED * t + (GRAVITY * t * t) / 2, bucket.at(TAP.x, age) + 3);
    };

    const drawStream = (ctx: CanvasRenderingContext2D, age: number, dirt: number) => {
        const end = streamEnd(age);
        if (end <= TAP.y) return;

        // Falling water speeds up and gets thinner, and its edges shiver.
        const edge = (y: number, side: number) => {
            const speed = Math.sqrt(TAP_SPEED ** 2 + 2 * GRAVITY * (y - TAP.y));
            const half = 7.5 * Math.sqrt(TAP_SPEED / speed) + 1;
            const shiver = Math.sin(y * 0.32 - age * 31 + side) * 0.6 + Math.sin(y * 0.13 - age * 19 + side * 2) * 0.7;
            return TAP.x + side * half + shiver * ((y - TAP.y) / 40);
        };
        ctx.beginPath();
        for (let y = TAP.y; y <= end; y += 2) ctx.lineTo(edge(y, -1), y);
        for (let y = end; y >= TAP.y; y -= 2) ctx.lineTo(edge(y, 1), y);
        ctx.closePath();
        const across = ctx.createLinearGradient(TAP.x - 7, 0, TAP.x + 7, 0);
        across.addColorStop(0, bodyColor(dirt));
        across.addColorStop(0.35, surfaceColor(dirt));
        across.addColorStop(0.5, 'rgba(255,255,255,.95)');
        across.addColorStop(0.7, surfaceColor(dirt));
        across.addColorStop(1, deepColor(dirt));
        ctx.fillStyle = across;
        ctx.fill();
    };

    return {
        step(dt, age) {
            bucket.level = 446 - 35 * ease(age, 1, 9);
            tank.step(dt);
            bucket.step(dt);
            tankBubbles.step(dt, age);
            bucketBubbles.step(dt, age);
            if (!dt) return;

            if (Math.random() < dt * 5) tankBubbles.add(random(166, 296), 174);
            // Water leaving through the pipe tugs at the surface above it.
            if (Math.random() < dt * 3) tank.push(random(270, 300), random(6, 20), 12);

            if (streamEnd(age) >= bucket.at(TAP.x, age)) {
                bucket.push(TAP.x + random(-3, 3), random(-20, 60) * dt * 60 * 0.35, 5);
                if (Math.random() < dt * 24) bucketBubbles.add(TAP.x + random(-10, 10), Math.min(446, bucket.level + random(8, 26)));
                if (Math.random() < dt * 38) drops.push({ x: TAP.x + random(-4, 4), y: bucket.at(TAP.x, age) - 1, vx: random(-52, 52), vy: random(-165, -60), r: random(0.8, 2.3) });
            }

            drops = drops.filter((drop) => {
                drop.vy += GRAVITY * dt;
                drop.x += drop.vx * dt;
                drop.y += drop.vy * dt;
                const inside = drop.x > 459 && drop.x < 533;
                if (inside && drop.vy > 0 && drop.y > bucket.at(drop.x, age)) {
                    bucket.push(drop.x, drop.r * 9, 4);
                    return false;
                }
                return drop.y < 448;
            });
        },

        draw(ctx, age) {
            const tankDirt = 1 - ease(age, 1.2, 5);
            const pipeDirt = 1 - ease(age, 2, 5.8);
            const tapDirt = 1 - ease(age, 2.6, 6.4);
            const bucketDirt = 1 - ease(age, 3.2, 8);

            ctx.save();
            ctx.clip(tankShape);
            tank.fill(ctx, age, 180, tankDirt);
            tank.rays(ctx, age, 180, 1 - tankDirt * 0.8);
            tankBubbles.draw(ctx);
            ctx.restore();

            ctx.save();
            ctx.lineCap = 'butt';
            ctx.lineWidth = 14;
            ctx.strokeStyle = deepColor(pipeDirt);
            ctx.stroke(pipeShape);
            ctx.lineWidth = 10;
            ctx.strokeStyle = bodyColor(pipeDirt);
            ctx.stroke(pipeShape);
            ctx.lineCap = 'round';
            for (const [dash, gap, speed, width, alpha] of STREAKS) {
                ctx.setLineDash([dash, gap]);
                ctx.lineDashOffset = -age * speed;
                ctx.lineWidth = width;
                ctx.strokeStyle = `rgba(255,255,255,${alpha * (1 - pipeDirt * 0.5)})`;
                ctx.stroke(pipeShape);
            }
            ctx.restore();

            ctx.save();
            ctx.clip(bucketShape);
            bucket.fill(ctx, age, 452, bucketDirt);
            bucket.rays(ctx, age, 452, 0.7 - bucketDirt * 0.6);
            bucketBubbles.draw(ctx);
            ctx.restore();

            drawStream(ctx, age, tapDirt);

            for (const { x, y, vx, vy, r } of drops) {
                ctx.beginPath();
                ctx.ellipse(x, y, r * (1 + Math.min(0.8, Math.hypot(vx, vy) / 220)), r, Math.atan2(vy, vx), 0, Math.PI * 2);
                ctx.fillStyle = bodyColor(bucketDirt);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(255,255,255,.9)';
                ctx.fill();
            }
        },

        stir(x, y, push) {
            if (x > 156 && x < 306 && y > 72 && y < 178) tank.push(x, push * 14 + random(-40, 40), 12);
            if (x > 456 && x < 536 && y > 380 && y < 450) bucket.push(x, push * 8 + random(-25, 25), 8);
        }
    };
};
