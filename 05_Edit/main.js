import { setupAreaSketch } from './areaSketch.js'
import { setupDetailSketch } from './detailSketch.js'
import { exportFrames, setupRenderSketch } from './renderSketch.js'
import { commitData } from './utils.js';
import { loadVideo, seekToFrame } from './video.js'

export const VIDEO_FPS = 30;
export const VIEWPORT_SIZE = 400;

export const TARGET_EYE_DIST = 200;
export const TARGET_POS = [3400, 1550];

export let state = {
    video: null,
    currentFrame: 0,
    areaCorner: {x: 0, y: 0},
    serverState: null,
    data: null,
    exporting: false,
    dataChanged: false,
    job: 0
};

state.video = await loadVideo('/vid/output.mp4');
console.log('Video ready');

document.body.addEventListener('keyup', async (ev) => {

    let amt = 1;

    if (ev.shiftKey) {
        amt = 10;
    }

    if (ev.key == ' ') {
       seekToFrame(state.currentFrame + amt);
    } else if (ev.key.toLowerCase() == 'v') {
       seekToFrame(state.currentFrame - amt);
    }
});

const renderBtn = document.getElementById('renderBtn');

renderBtn.addEventListener('click', () => {
    renderBtn.hidden = true;
    exportFrames();
});

export const commitBtn = document.getElementById('commitBtn');

commitBtn.addEventListener('click', () => {
    commitData();
});

export const frameDisp = document.getElementById('frameDisp');

await fetch('http://127.0.0.1:8120/api/data')
    .then(async (d) => {
        state.serverState = await d.json();
        console.log(state.serverState);
    })
    .catch(() => {
            console.log('Could not connect to server');
    });

await fetch('http://127.0.0.1:8120/api/sectionData')
    .then(async (d) => {
        state.data = await d.json();
        console.log(state.data);
    })
    .catch(() => {
            console.log('Could not connect to server');
    });

seekToFrame(0);

setupAreaSketch();
setupDetailSketch();
setupRenderSketch();