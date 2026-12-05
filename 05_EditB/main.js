import { setupAreaSketch } from './areaSketch.js'
import { setupDetailSketch } from './detailSketch.js'
import { exportFrames, setupRenderSketch } from './renderSketch.js'
import { loadVideo, seekToFrame } from './video.js'

export const VIDEO_FPS = 30;
export const VIEWPORT_SIZE = 400;

export const TARGET_EYE_DIST = 200;
export const TARGET_POS = [3400, 1550];

let video;

export let state = {
    video: null,
    currentFrame: 0,
    areaCorner: {x: 0, y: 0},
    serverState: null,
    data: null,
    exporting: false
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
    
let sketch = (p) => {
    p.setup = () => {
        console.log('Setting up');

        p.createCanvas(1920,1080);

        p.frameRate(15);

        p.saveFrames('frame', 'png', 10, 15, (frames) => {
            let zip = new JSZip();
            let imgFolder = zip.folder('images');

            frames.forEach((f, index) => {
                let dataURI = f.imageData;
                let content = dataURI.substring(dataURI.indexOf('base64,')+7);
                imgFolder.file(`frame${index.toString().padStart(5,"0")}.jpg`, content, {base64: true});
            });

            zip.generateAsync({type:"blob"})
                .then(function(content) {
                    saveAs(content, "example.zip");
            });
        });

        video = p.createVideo('/vid/output.mp4', () => {
            video.time(0);
            console.log('Video ready');
        });
        video.hide();
    }

    p.draw = () => {
        p.background(255);

        p.image(video, 0, 0);

        // p.textAlign(p.CENTER, p.CENTER);
        // p.textSize(p.height/8);
        // p.text(p.frameCount, p.width/2,p.height/2);
    }
}

setupAreaSketch();
setupDetailSketch();
setupRenderSketch();
//new p5(sketch, document.getElementById('p5-container'));