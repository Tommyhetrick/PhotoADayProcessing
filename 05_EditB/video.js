import { state, VIDEO_FPS } from './main.js'
import { resetAreaBox } from './utils.js';

export function loadVideo(url) {
    return new Promise((res, rej) => {
        const holder = new p5((p) => {
            p.setup = () => p.noCanvas();
        });

        const vid = holder.createVideo(url);
        const el = vid.elt;

        vid.hide();

        el.muted = true;
        el.playsInline = true;
        el.preload = 'auto';

        if (el.readyState >= 2) return res(vid);

        el.addEventListener('loadeddata', () => res(vid), { once: true });
        el.addEventListener('error', () => rej(el.error), { once: true });
        el.load();
    });
}

export function seekToFrame(frame) {
    const el = state.video.elt;
    if (!Number.isFinite(el.duration)) return;

    const last = Math.floor(el.duration * VIDEO_FPS) - 1;
    state.currentFrame = Math.min(Math.max(0, Math.round(frame)), last);

    el.pause();
    el.currentTime = (state.currentFrame + 0.5) / VIDEO_FPS;

    resetAreaBox();
}