import { state, VIEWPORT_SIZE } from './main.js';
import { getCenterEye, tryRecordDataChanged } from './utils.js';

export let detailInstance;

let sketch = (p) => {

    p.setup = () => {
        p.createCanvas(VIEWPORT_SIZE, VIEWPORT_SIZE);
    }

    p.draw = () => {
        if (state.job > 0) {
            p.noLoop();
            return;
        }

        p.background(0);


        if (state.video && state.data) {

            if (!state.data[state.currentFrame].blank) {
                p.drawingContext.drawImage(state.video.elt, -state.areaCorner.x, -state.areaCorner.y, 1920, 1080);
                p.fill(255,0,0);
                p.ellipse(...globalPosToLocal(...state.data[state.currentFrame].lEye), 10, 10);
                p.ellipse(...globalPosToLocal(...state.data[state.currentFrame].rEye), 10, 10);
            
                let cEye = getCenterEye();
                let cEyeLocal = globalPosToLocal(cEye.x, cEye.y);
    
                if (state.data[state.currentFrame].adjusted) {
                    p.fill(0,255,0);
                }
    
                p.ellipse(...cEyeLocal, 10, 10);
            } else {
                p.textAlign(p.CENTER, p.CENTER);
                p.fill(255);
                p.textSize(p.height/15);
                p.text('Missing!', p.width/2, p.height/3);
            }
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

        tryRecordDataChanged();

        state.data[state.currentFrame].adjusted = true;
        state.data[state.currentFrame][oInd] = localPosToGlobal(p.mouseX, p.mouseY);
    }

    p.showRenderStatus = (index) => {
        p.background(0);
        p.textAlign(p.CENTER, p.CENTER);
        p.fill(255);
        p.textSize(p.height/15);
        p.text('Currently Rendering...', p.width/2, p.height/3);
        p.text(`${index}/${state.serverState.maxInd}`, p.width/2, 2*p.height/3);
    }

    p.showDoneRender = () => {
        p.background(0);
        p.textAlign(p.CENTER, p.CENTER);
        p.fill(255);
        p.textSize(p.height/15);
        p.text('Done Rendering!', p.width/2, p.height/3);
        if (state.dataChanged) {
            p.textSize(p.height/25);
            p.text(`Request to commit automatically sent!`, p.width/2, 2*p.height/3);
        }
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
    detailInstance = new p5(sketch, document.getElementById('detailSketch'));
}