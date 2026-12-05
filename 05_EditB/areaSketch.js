import { state } from './main.js';

let scaleFactor = 8;

let sketch = (p) => {

    p.setup = () => {
        p.createCanvas(1920/scaleFactor,1080/scaleFactor);
    }

    p.draw = () => {
        p.background(0);

        if (state.video) {
            p.image(state.video, 0, 0, p.width, p.height);

            state.areaCorner = [Math.floor(p.mouseX * scaleFactor), Math.floor(p.mouseY * scaleFactor)];
            console.log(p.mouseX, p.mouseY);
        }
    }
}

export let setupAreaSketch = ()  => {
    new p5(sketch, document.getElementById('areaSketch'));
}
