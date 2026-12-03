const VIDEO_FPS = 30;

let data;
let pastResults;
let faceMesh;
let video;
let frameNum = 0;
let currentIndex = 0;
let toProcFrames = [];
let isProcessing = false;
let currentFace;
let currentResults = {};
let maxFrames;

let doneText = "";

async function preload() {
    faceMesh = ml5.faceMesh({ maxFaces: 1, refineLandmarks: false });
    video = createVideo('/vid/output.mp4', videoReady);
    video.hide();

    let respRaw = await fetch('/api/data');
    data = await respRaw.json();

    console.log('Section ' + data.selectedSection);

    let respRaw2 = await fetch('/api/sectionData');
    pastResults = await respRaw2.json();
}

function setup() {
    createCanvas(1920, 1080);
    video.elt.addEventListener('seeked', onSeeked);
}

function videoReady() {
    setTimeout(() => {
        console.log('Video Loaded');

        if (!data.maxInd) {
            console.log('Did not recieve maxInd from server. 02_Rename must be run');
            return;
        }

        for (let i=0;i<=data.maxInd;i++) {
            if (!(i.toString() in pastResults)) {
                toProcFrames.push(i);
            }
        }


        if (toProcFrames.length > 0) {
            frameNum = toProcFrames[0];
            seekToFrame(frameNum);
        } else {
            doneText = 'No work was needed!';
        }
    }, 2000);
}

function seekToFrame(n) {
    let time = n / VIDEO_FPS + 0.01;
    if (time < video.duration()) {
        isProcessing = true;
        video.time(time);
    } else {
        console.log("Finished video.");
    }
}

function onSeeked() {

    currentImage = video.get(); 
    
    setTimeout(() => {

        faceMesh.detect(video, (results) => {
            gotFace(results);
            
            currentIndex++;

            if (currentIndex < toProcFrames.length) {
                frameNum = toProcFrames[currentIndex];
                seekToFrame(frameNum);
            } else {
                doneText = 'Done processing';
                sendResults();
            }
        });
    }, 15);
}

function gotFace(results) {
    if (results && results.length > 0) {

        currentFace = {
            box: {
                x: results[0].box.xMin, 
                y: results[0].box.yMin, 
                w: results[0].box.width, 
                h: results[0].box.height
            },
            lEye: {
                x: results[0].leftEye.centerX,
                y: results[0].leftEye.centerY
            },
            rEye: {
                x: results[0].rightEye.centerX,
                y: results[0].rightEye.centerY
            },
            eyeCenter: {
                x: (results[0].leftEye.centerX + results[0].rightEye.centerX) / 2,
                y: (results[0].leftEye.centerY + results[0].rightEye.centerY) / 2,
            }
        }

        currentResults[frameNum] = {
            lEye: [
                currentFace.lEye.x,
                currentFace.lEye.y
            ],
            rEye: [
                currentFace.rEye.x,
                currentFace.rEye.y
            ]
        };
    } else {
        console.log('No face at ' + frameNum);

        currentResults[frameNum] = {
            blank: true,
            lEye: [0,0],
            rEye: [0,0]
        };
    }
}

function draw() {
    background(0);
    
    if (doneText.length > 0) {
        stroke(255);
        fill(255);
        textAlign(CENTER, CENTER);
        text(doneText, width/2, height/2);
        noLoop();
        return;
    }

    image(video, 0, 0);

    if (currentFace) {
        noFill();
        stroke(255);
        strokeWeight(5);
        rect(currentFace.box.x,currentFace.box.y,currentFace.box.w,currentFace.box.h);
        ellipse(currentFace.lEye.x, currentFace.lEye.y, 20, 20);
        ellipse(currentFace.rEye.x, currentFace.rEye.y, 20, 20);
        ellipse(currentFace.eyeCenter.x, currentFace.eyeCenter.y, 50, 50);
    }

    strokeWeight(1);
    fill(255);
    textSize(30);
    text(frameNum, 30, 50);
}

function sendResults() {
    let newObj = {
        ...pastResults,
        ...currentResults
    }

    console.log(currentResults);

    console.log('Sending results...');

    fetch('/api/setSectionData', {method: 'POST', body: JSON.stringify(newObj), headers: {'Content-Type': 'application/json'}})
        .then(r => {
            console.log('Successfully sent adjustments. !!! Accept on server side !!!');
        });

}