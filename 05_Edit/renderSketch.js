import { detailInstance } from './detailSketch.js';
import { frameDisp, state, TARGET_EYE_DIST, TARGET_POS } from './main.js';
import { commitData, getCenterEye } from './utils.js';
import { seekVideoToFrame } from './video.js';

let renderInstance;

let sketch = (p) => {
    p.setup = () => {
        p.createCanvas(7680, 4320);
    }

    p.draw = () => {

    }
}

export let setupRenderSketch = ()  => {
    renderInstance = new p5(sketch, document.getElementById('renderSketch'));
}

const drawAligned = () => {

    let ctx = renderInstance.drawingContext;

    let lEye = {
        x: state.data[state.currentFrame].lEye[0],
        y: state.data[state.currentFrame].lEye[1],
    }

    let rEye = {
        x: state.data[state.currentFrame].rEye[0],
        y: state.data[state.currentFrame].rEye[1],
    }

    const dx = lEye.x - rEye.x;
    const dy = lEye.y - rEye.y;


    const modAng = -Math.atan2(dy, dx);
    const scale = TARGET_EYE_DIST / Math.hypot(dx, dy);

    let centerEye = getCenterEye();

    ctx.save();

    ctx.translate(TARGET_POS[0], TARGET_POS[1]);
    ctx.rotate(modAng);
    ctx.scale(scale, scale);
    ctx.drawImage(state.video.elt, -centerEye.x, -centerEye.y);

    ctx.restore();
}


const canvasToBlob = (type = 'image/jpeg', quality = 0.92) => {
    return new Promise((resolve, reject) => {
        renderInstance.canvas.toBlob(
            (b) => b ? resolve(b) : reject(new Error('toBlob failed (canvas too large?)')),
            type,
            quality
        );
    });
}

export async function exportFrames() {
    const p = renderInstance;
    const ctx = p.drawingContext;

    const zip = new JSZip();
    const folder = zip.folder('images');

    state.job = 1;
    frameDisp.hidden = true;

    try {
        for (let i = 0; i <= state.serverState.maxInd; i++) {
            await seekVideoToFrame(i);

            detailInstance.showRenderStatus(i);

            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, p.canvas.width, p.canvas.height);
            
            console.log('Trying to draw ' + i);
            drawAligned();

            const blob = await canvasToBlob();
            folder.file(`frame${String(i).padStart(5, '0')}.jpg`, blob);

            await new Promise((r) => setTimeout(r));
        }

        const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'STORE' });

        const res = await fetch(`/api/renderAdjust`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/zip' },
            body: zipBlob,
        });

        if (!res.ok) {
            throw new Error(`Upload/encode failed: ${res.status} ${await res.text()}`);
        }

        const result = await res.json();

        console.log('Rendered video at', result.output);
    } finally {
        state.job = 2;
        detailInstance.showDoneRender();
        if (state.dataChanged) {
            commitData();
        }
    }
}