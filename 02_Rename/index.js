import {copyFileSync, mkdirSync, readdirSync, rmSync } from "fs";

let data;

const init = async () => {
    await fetch('http://localhost:8120/api/data')
        .then(async (d) => {
            data = await d.json();
            processFiles();
        })
        .catch(() => {
            console.log('Could not connect to server');
        });
}

const processFiles = () => {

    console.log('maxInd is ' + data.maxInd);

    try {

        rmSync('../03_Combine/_Photos/', {recursive: true, force: true});
        mkdirSync('../03_Combine/_Photos/');

    } catch (e) {
        console.log(e);
    }

    for (let i=data.maxInd;i>=0;i--) {
        let dayFolderName = i.toString().padStart(5,"0");

        let fPath = `../01_Extract/${data.folderName}/Sec${data.selectedSection}/${dayFolderName}`;
        
        try {
            console.log('Processing ' + i);

            let dayFiles = readdirSync(fPath);

            if (dayFiles.length > 0) {
                copyFileSync(`${fPath}/${dayFiles[0]}`,`../03_Combine/_Photos/${dayFolderName}.HEIC`);
            } else {
                copyFileSync('missing.HEIC',`../03_Combine/_Photos/${dayFolderName}.HEIC`);
            }
        } catch (e) {
            console.log(e);
        }
    }
}

init();