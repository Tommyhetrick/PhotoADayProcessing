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

export function seekVideoToFrame(frame) {
    const el = state.video.elt;
    if (!Number.isFinite(el.duration)) return Promise.resolve();

    const last = Math.floor(el.duration * VIDEO_FPS) - 1;
    const clampedFrame = Math.min(Math.max(0, Math.round(frame)), last);
    state.currentFrame = clampedFrame;
    const t = (state.currentFrame + 0.5) / VIDEO_FPS;

    el.pause();

    return new Promise((resolve) => {
        if (!el.seeking && el.readyState >= 2 && Math.abs(el.currentTime - t) < 1e-3) {
            return resolve();
        }

        let finished = false;
        const finish = () => { if (!finished) { finished = true; resolve(); } };

        el.addEventListener('seeked', () => {
            if ('requestVideoFrameCallback' in el) el.requestVideoFrameCallback(finish);
            setTimeout(finish, 250);
        }, { once: true });

        frameDisp.innerText = `Frame ${clampedFrame}/${state.serverState.maxInd}`;
        el.currentTime = t;
    });
}

export function seekToFrame(frame) {
    const p = seekVideoToFrame(frame);
    resetAreaBox();
    return p;
}