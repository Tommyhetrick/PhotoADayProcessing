import { readFileSync, statSync } from "fs";

// Files must have been modified within a certain number of minutes ago
const modThresh = 60 * 5;

const adjustmentFiles = {
    rEye: './data/01_rightEyeAdjustments.txt',
    lEye: './data/02_leftEyeAdjustments.txt'
};

const getDataFromLine = (line) => {
    let [_, frame, xPos, yPos] = line.replace(' ','\t').split('\t');
    return [frame, xPos, yPos];
}

const go = async () => {

    let data = {};
    await fetch('http://localhost:8120/api/sectionData')
        .then(d => d.json())
        .then(j => data = j)
        .catch(e => {
            console.log(e);
            return;
        });

    
    let rEyeMod = statSync(adjustmentFiles.rEye).mtimeMs;
    let lEyeMod = statSync(adjustmentFiles.lEye).mtimeMs;

    let currTs = new Date().getTime();

    let rEyeDiff = currTs - rEyeMod;
    let lEyeDiff = currTs - lEyeMod;

    let exitLevel = 0;

    if (lEyeDiff >= modThresh * 1000) {
        console.log('Left eye adjustment file not modified recently');
        exitLevel = 1;
    } else if (rEyeDiff >= modThresh * 1000) {
        console.log('Right eye adjustment file not modified recently');
        exitLevel = 1;
    }

    if (exitLevel > 0) {
        return;
    }

    let rEyeRaw = readFileSync(adjustmentFiles.rEye).toString();
    let lEyeRaw = readFileSync(adjustmentFiles.lEye).toString();
    
    let rEyeSplit = rEyeRaw.split('\r\n').slice(11);
    let lEyeSplit = lEyeRaw.split('\r\n').slice(11);
    
    rEyeSplit.forEach(d=> {
    
        let [frame, xPos, yPos] = getDataFromLine(d);
    
        if (isNaN(parseInt(frame))) {
            return;
        }
    
        let frameKey = frame.toString();
        if (!(frameKey in data)) {
            data[frameKey] = {
                adjusted: true
            }
        }
    
        data[frameKey]["adjusted"] = true;
        data[frameKey]["rEye"] = [parseFloat(xPos), parseFloat(yPos)];
    });
    
    lEyeSplit.forEach(d=> {
    
        let [frame, xPos, yPos] = getDataFromLine(d);
    
        if (isNaN(parseInt(frame))) {
            return;
        }
    
        let frameKey = frame.toString();
        if (!(frameKey in data)) {
            data[frameKey] = {}
        }
    
        data[frameKey]["adjusted"] = true;
        data[frameKey]["lEye"] = [parseFloat(xPos), parseFloat(yPos)];
    });
    
    fetch('http://localhost:8120/api/setSectionData', {method: 'POST', body: JSON.stringify(data), headers: {'Content-Type': 'application/json'}})
        .then(r => {
            console.log('Successfully sent adjustments. !!! Accept on server side !!!');
        });
}

go();
