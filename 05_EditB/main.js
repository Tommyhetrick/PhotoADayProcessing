import { setupAreaSketch } from './areaSketch.js'
import { setupDetailSketch } from './detailSketch.js'
import { loadVideo } from './loadVideo.js'

export const VIEWPORT_SIZE = 400;

let video;

export let state = {
    video: null,
    areaCorner: {x: 0, y: 0}
};

state.video = await loadVideo('/vid/output.mp4'); // top-level await works in modules
console.log('Video ready');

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

    p.mouseClicked = () => {
        video.play();
    }
}

setupAreaSketch();
setupDetailSketch();
//new p5(sketch, document.getElementById('p5-container'));