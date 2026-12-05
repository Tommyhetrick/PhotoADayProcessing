import { state, VIEWPORT_SIZE } from './main.js';

let sketch = (p) => {

    p.setup = () => {
        p.createCanvas(VIEWPORT_SIZE, VIEWPORT_SIZE);
    }

    p.draw = () => {
        p.background(0);


        if (state.video && state.data) {
            p.drawingContext.drawImage(state.video.elt, -state.areaCorner.x, -state.areaCorner.y, 1920, 1080);
            p.fill(255,0,0);
            p.ellipse(...globalPosToLocal(...state.data[state.currentFrame].lEye), 10, 10);
            p.ellipse(...globalPosToLocal(...state.data[state.currentFrame].rEye), 10, 10);
        }
    };

    p.keyPressed = (ev) => {
        let oInd = "";
        if (ev.keyCode == 65) {
            oInd = 'rEye'
        } else if (ev.keyCode == 68) {
            oInd = 'lEye'
        } else {
            return;
        }

        state.data[state.currentFrame][oInd] = localPosToGlobal(p.mouseX, p.mouseY);
    }
}

const globalPosToLocal = (x, y) => {
    return [
        x - state.areaCorner.x,
        y - state.areaCorner.y
    ];
}

const localPosToGlobal = (x, y) => {
    return [
        x + state.areaCorner.x,
        y + state.areaCorner.y
    ];
}

export let setupDetailSketch = ()  => {
    new p5(sketch, document.getElementById('detailSketch'));
}