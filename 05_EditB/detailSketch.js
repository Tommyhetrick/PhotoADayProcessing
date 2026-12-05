import { state, VIEWPORT_SIZE } from './main.js';

let sketch = (p) => {

    p.setup = () => {
        p.createCanvas(VIEWPORT_SIZE, VIEWPORT_SIZE);
    }

    p.draw = () => {
        p.background(0);

        if (state.video) {
            p.image(state.video, -state.areaCorner.x, -state.areaCorner.y, 1920, 1080);
        }
    };
}

export let setupDetailSketch = ()  => {
    new p5(sketch, document.getElementById('detailSketch'));
}