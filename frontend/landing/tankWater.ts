import { Bubbles, random, WaterSurface, type WaterScene } from './water';

export const INSIDE = 'M60 70h480v250a30 30 0 0 1-30 30H90a30 30 0 0 1-30-30z';

const BOTTOM = 352;

const createTankWater = (dirt: number): WaterScene => {
    const inside = new Path2D(INSIDE);
    const water = new WaterSurface(56, 544, 132, 6);
    const bubbles = new Bubbles(water, 1.7);
    const specks = Array.from({ length: dirt ? 70 : 0 }, () => ({ x: random(75, 525), y: random(155, 300), r: random(1.2, 5), phase: random(0, 6), speed: random(0.4, 1.1) }));

    return {
        step(dt, age) {
            water.step(dt);
            bubbles.step(dt, age);
            if (dt && Math.random() < dt * (dirt ? 1.5 : 7)) bubbles.add(random(80, 520), dirt ? 300 : 342);
            for (const speck of specks) {
                speck.x += Math.sin(age * 0.6 * speck.speed + speck.phase) * 12 * dt;
                speck.y += Math.cos(age * 0.8 * speck.speed + speck.phase * 2) * 8 * dt;
            }
        },

        draw(ctx, age) {
            ctx.save();
            ctx.clip(inside);
            water.fill(ctx, age, BOTTOM, dirt);
            water.rays(ctx, age, BOTTOM, 1 - dirt * 0.8);
            for (const { x, y, r, phase } of specks) {
                ctx.beginPath();
                ctx.ellipse(x, y, r * 1.4, r, age * 0.3 + phase, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(74,54,24,${0.3 + r * 0.11})`;
                ctx.fill();
            }
            bubbles.draw(ctx);
            ctx.restore();
        },

        stir(x, y, push) {
            if (x < 60 || x > 540 || y < 70 || y > 350) return;
            water.push(x, push * 15 + 30, 20);
            for (const speck of specks) {
                const near = Math.exp(-(((speck.x - x) / 45) ** 2) - ((speck.y - y) / 45) ** 2);
                speck.x = Math.min(525, Math.max(75, speck.x + (speck.x - x) * near * 0.08));
                speck.y = Math.min(310, Math.max(155, speck.y + push * near * 0.25));
            }
        }
    };
};

export const createDirtyTank = () => createTankWater(1);
export const createCleanTank = () => createTankWater(0);
