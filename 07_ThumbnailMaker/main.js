// @TODO: Make this contact the server instead of hardcoding the max day
const MAX_DAY = 1000;
const SIZE = 5;
const VID_SCALE = 4.5;
const VID_FPS = 30;

const numFrames = SIZE ** 2;
const stepFrame = Math.floor(MAX_DAY/numFrames);
let video;
let saved = [];
let going = false;

function preload() {
    video = createVideo('../05_Edit/Thumb.mp4', videoReady);

    video.hide();
}

function videoReady() {
    video.time(0);
}

function setup() {
    createCanvas(1920,1080);
}

function draw() {
    background(0);

    for (let i=0;i<saved.length;i++) {
        push();
        scale(1/SIZE);
        let xGrid = i % SIZE;
        let yGrid = Math.floor(i/SIZE);

        translate(xGrid * width, yGrid * height);
        image(saved[i], 0, 0, width, height);
        pop();
    }
}

function mouseClicked() {
    if (!going) {
        going = true;

        let current = 0;

        setInterval(() => {

            let ind = Math.floor(current/2);

            if (ind < numFrames) {
                if (current % 2 == 0) {
                    let frame = stepFrame * ind;
                    video.time(frame / VID_FPS + 0.01);
                    console.log(frame);
                } else {
                    let graphic = createGraphics(width, height);
                    graphic.translate(width/2, height/2);
                    graphic.scale(VID_SCALE);
                    graphic.translate(-850, -388);
                    graphic.image(video, 0, 0, width, height);
                    saved.push(graphic);
                }
                current++;
            }
        }, 100);
    }
}