export function loadVideo(url) {
    return new Promise((resolve, reject) => {
        const holder = new p5((p) => {
            p.setup = () => p.noCanvas();
        });

        const vid = holder.createVideo(url);
        const el = vid.elt;
        el.muted = true;
        el.playsInline = true;
        el.preload = 'auto';
        vid.hide();

        if (el.readyState >= 2) return resolve(vid);

        el.addEventListener('loadeddata', () => resolve(vid), { once: true });
        el.addEventListener('error', () => reject(el.error), { once: true });
        el.load();
    });
}