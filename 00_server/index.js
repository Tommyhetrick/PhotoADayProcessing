import express from 'express';
import { readdirSync, readFileSync, writeFileSync, copyFileSync } from 'fs';

import readline from 'node:readline';
import { setMaxInd } from './setMaxInd.js';

const sectionSize = 200;

const trackerDataFileName = 'TrackerData.json';

export let data = {
    sectionSize,
    maxInd: undefined,
    selectedSection: undefined,
    folderName: undefined
};

let sectionData;
let dataMod = false;

const app = express();

app.use(express.json());

app.use('/vid', express.static('../03_Combine'));
app.use('/track', express.static('../04_Track'));
app.use('/thumb', express.static('../08_ThumbnailMaker'));
app.use('/editB', express.static('../05_EditB'));

app.get('/api/data', (req, res) => {
    res.send(JSON.stringify(data));
});

app.get('/api/sectionData', (req, res) => {
    res.send(JSON.stringify(sectionData));
});

app.post('/api/setMaxInd', (req, res) => {
    data.maxInd = parseInt(req.query.ind);
    res.send('ok');
});

const updateCurrData = () => {
    writeFileSync('./data/curr.json', JSON.stringify(sectionData))
}

app.post('/api/setSectionData', (req, res) => {
    res.send('ok');

    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
    });

    rl.question("Recieved section data update request. Accept? (Y/N) ", async (answerRaw) => {
        let answer = answerRaw.toUpperCase();
        if (answer == "Y") {
            console.log('Request accepted. Updating section data... (close server to commit)');
            sectionData = req.body;
            dataMod = true;

            updateCurrData();
        } else {
            console.log('Request rejected.');
        }
        rl.close();
    });
});

let extractFiles = readdirSync('../01_Extract');

let filteredFiles = extractFiles.filter((v) => !v.endsWith('.zip') && !v.endsWith('.md'));


if (filteredFiles.length == 1) {
    
    data.folderName = filteredFiles[0];

    let match = data.folderName.match(/Sec(\d+)-/);

    if (match) {
        data.selectedSection = parseInt(match[1]);

        console.log('Detected section ' + data.selectedSection);

        try {
            let dataFile = readFileSync(`./data/sec${data.selectedSection}.json`);
            sectionData = JSON.parse(dataFile.toString());

            updateCurrData();

        } catch (e) {
            sectionData = {};
        }

        setMaxInd();

        console.log('Max Ind set to ' + data.maxInd);

        let dataFileCopyFrom = `../01_Extract/${data.folderName}/Sec${data.selectedSection}/${trackerDataFileName}`;
        copyFileSync(dataFileCopyFrom, '../07_FinalEdit/data.json');

        console.log('Copied Tracker Data file!');

        app.listen(8120, () => {
            console.log('Express app running at 127.0.0.1:8120');
            console.log();
            console.log('Tracker at at http://127.0.0.1:8120/track');
            console.log();
            console.log('Thumbnail maker at at http://127.0.0.1:8120/thumb');
        });
    } else {
        console.log('Could not extract section number from folder name');
    }
} else {
    console.log('Error: there must be exactly ONE extracted folder in 01_Extract');
}

process.on('SIGINT', () => {
    if (dataMod) {

        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout,
        });

        rl.question("Hold on, the data was changed in this run of the program. Commit these permanently? (Y/N) ", async (answerRaw) => {
            let answer = answerRaw.toUpperCase();
            if (answer == "Y") {
                console.log(`Accepted. Committing data for section ${data.selectedSection} and exiting...`);

                writeFileSync(`./data/sec${data.selectedSection}.json`, JSON.stringify(sectionData, null, 2));
            } else {
                console.log('Request rejected. Exiting without saving...');
            }

            rl.close();
            process.exit(0); 
        });
    } else {
        console.log('Data not changed, exiting...');
        process.exit(0);
    }
});