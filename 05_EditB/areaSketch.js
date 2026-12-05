import { state, VIEWPORT_SIZE } from './main.js';

let scaleFactor = 8;

let sketch = (p) => {

    p.setup = () => {
        p.createCanvas(1920/scaleFactor,1080/scaleFactor);
    }

    p.draw = () => {
        p.background(0);

        if (state.exporting) {
            return;
        }
        
        if (state.video) {
            p.noStroke();
            p.drawingContext.drawImage(state.video.elt, 0, 0, p.width, p.height);
            
            p.stroke(255,0,0);
            p.noFill();

            if (p.mouseIsPressed) {
                if (p.mouseX >= 0 && p.mouseY >= 0 && p.mouseX <= p.width && p.mouseY <= p.height) {
                    state.areaCorner = {
                        x: Math.floor(p.mouseX * scaleFactor), 
                        y: Math.floor(p.mouseY * scaleFactor)
                    };
                }
            }

            p.rect(state.areaCorner.x / scaleFactor, 
                state.areaCorner.y / scaleFactor, 
                VIEWPORT_SIZE / scaleFactor, 
                VIEWPORT_SIZE / scaleFactor);
        }
    }
}

export let setupAreaSketch = ()  => {
    new p5(sketch, document.getElementById('areaSketch'));
}
