'use client';
import { useEffect, useRef } from 'react';
import type { WaterScene } from './water';

/** A scene this old has settled. Shown as a still picture to people who prefer no motion. */
const SETTLED = 60;

/** Plays a water scene over its parent, which must be `relative`. Rests while it is off screen. */
const WaterCanvas = ({ create, width, height }: { create: () => WaterScene; width: number; height: number }) => {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        const scene = create();
        let age = 0;
        let last = 0;
        let frame = 0;
        let visible = false;
        let pointerY: number | null = null;

        const draw = () => {
            const scale = canvas.width / width;
            ctx.setTransform(scale, 0, 0, scale, 0, 0);
            ctx.clearRect(0, 0, width, height);
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            scene.draw(ctx, reduced.matches ? SETTLED : age);
        };

        const play = (now: number) => {
            const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
            last = now;
            age += dt;
            scene.step(dt, age);
            draw();
            frame = requestAnimationFrame(play);
        };

        const update = () => {
            cancelAnimationFrame(frame);
            last = 0;
            if (reduced.matches) {
                scene.step(0, SETTLED);
                draw();
            } else if (visible) frame = requestAnimationFrame(play);
        };

        const resize = new ResizeObserver(() => {
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(canvas.clientWidth * ratio);
            canvas.height = Math.round(canvas.clientHeight * ratio);
            draw();
        });
        const observer = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            update();
        });

        const move = (e: PointerEvent) => {
            if (!visible || reduced.matches) return;
            const box = canvas.getBoundingClientRect();
            const x = ((e.clientX - box.left) / box.width) * width;
            const y = ((e.clientY - box.top) / box.height) * height;
            if (pointerY !== null) scene.stir(x, y, Math.max(-30, Math.min(30, y - pointerY)));
            pointerY = y;
        };

        resize.observe(canvas);
        observer.observe(canvas);
        reduced.addEventListener('change', update);
        window.addEventListener('pointermove', move, { passive: true });

        return () => {
            cancelAnimationFrame(frame);
            resize.disconnect();
            observer.disconnect();
            reduced.removeEventListener('change', update);
            window.removeEventListener('pointermove', move);
        };
    }, [create, width, height]);

    return <canvas ref={ref} className="pointer-events-none absolute inset-0 size-full" aria-hidden />;
};

export default WaterCanvas;
