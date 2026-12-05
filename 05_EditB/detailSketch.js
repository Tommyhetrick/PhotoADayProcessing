import { state } from './main.js';

let sketch = (p) => {

    p.setup = () => {
        p.createCanvas(state.viewportSize,state.viewportSize);
    }

    p.draw = () => {
        p.background(0);

        if (state.video) {
            p.image(state.video, -state.areaCorner[0], -state.areaCorner[1], 1920, 1080);
        }
    };

    p.mouseWheel = (ev) => {
        console.log(ev);
    }
}

export let setupDetailSketch = ()  => {
    new p5(sketch, document.getElementById('detailSketch'));
}