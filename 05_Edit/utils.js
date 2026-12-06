import { commitBtn, state, VIEWPORT_SIZE } from "./main.js"

export const resetAreaBox = () => {
    let cEye = getCenterEye();

    state.areaCorner = {
        x: cEye.x - VIEWPORT_SIZE/2,
        y: cEye.y - VIEWPORT_SIZE/2
    };
}

export const getCenterEye = () => {
    let {lEye, rEye} = state.data[state.currentFrame];

    return {
        x: (lEye[0] + rEye[0])/2,
        y: (lEye[1] + rEye[1])/2,
    };
}

export const commitData = () => {
    console.log('Sending results...');

    fetch('/api/setSectionData', {method: 'POST', body: JSON.stringify(state.data), headers: {'Content-Type': 'application/json'}})
        .then(r => {
            console.log('Successfully sent adjustments. !!! Accept on server side !!!');
    });
}

export const tryRecordDataChanged = () => {
    console.log('Data has changed!');
    if (!state.dataChanged) {
        state.dataChanged = true;
        commitBtn.disabled = false;
    }
}