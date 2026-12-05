import { state, VIEWPORT_SIZE } from "./main.js"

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