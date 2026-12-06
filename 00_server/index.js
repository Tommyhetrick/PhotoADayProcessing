import express from 'express';
import fs from 'fs';

import { pipeline } from 'stream/promises';
import { spawn } from 'child_process';
import unzipper from 'unzipper';

import readline from 'node:readline';
import { setMaxInd } from './setMaxInd.js';

import path from 'path';

const sectionSize = 200;

const trackerDataFileName = 'TrackerData.json';

const adjustRenderRoot = path.resolve('../05_Edit/out');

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
app.use('/edit', express.static('../05_Edit'));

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
    fs.writeFileSync('./data/curr.json', JSON.stringify(sectionData))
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

const runFfmpeg = (args) => {
    return new Promise((resolve, reject) => {
        const proc = spawn('ffmpeg', args);
        let stderr = '';
        proc.stderr.on('data', (d) => { stderr = (stderr + d).slice(-4000); });
        proc.on('error', reject);
        proc.on('close', (code) =>
            code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}\n${stderr}`)));
    });
}

app.post('/api/renderAdjust', async (req, res) => {

    const jobId = new Date().toISOString().replace(/[:.]/g, '-');

    const jobDir = path.join(adjustRenderRoot, jobId);

    const zipPath = path.join(jobDir, 'upload.zip');
    const imagesDir = path.join(jobDir, 'images');
    const outPath = path.join(jobDir, 'output.mp4');

    const startTime = Date.now();
    const elapsed = () => ((Date.now() - startTime) / 1000).toFixed(1) + 's';

    console.log(`[render ${jobId}] Request received, receiving upload...`);

    try {
        await fs.promises.mkdir(jobDir, { recursive: true });

        await pipeline(req, fs.createWriteStream(zipPath));
        const zipSize = (await fs.promises.stat(zipPath)).size;
        console.log(`[render ${jobId}] Upload saved (${(zipSize / 1024 / 1024).toFixed(1)} MB) at ${elapsed()}`);

        console.log(`[render ${jobId}] Extracting zip...`);

        const directory = await unzipper.Open.file(zipPath);

        await directory.extract({ path: jobDir });

        const frameCount = (await fs.promises.readdir(imagesDir)).length;

        console.log(`[render ${jobId}] Extracted ${frameCount} frames at ${elapsed()}`);

        console.log(`[render ${jobId}] Starting ffmpeg...`);
        
        await runFfmpeg([
            '-y',
            '-framerate', '30',
            '-i', path.join(imagesDir, 'frame%05d.jpg'),
            '-c:v', 'libx264',
            '-crf', '18',
            '-pix_fmt', 'yuv420p',
            outPath,
        ]);
        console.log(`[render ${jobId}] ffmpeg finished at ${elapsed()}`);

        await Promise.all([
            fs.promises.rm(zipPath, { force: true }),
            fs.promises.rm(imagesDir, { recursive: true, force: true }),
        ]);

        console.log(`[render ${jobId}] Cleaned up zip and extracted frames`);

        console.log(`[render ${jobId}] Done in ${elapsed()}. Output: ${outPath}`);
        res.json({ ok: true, output: outPath });
    } catch (err) {
        console.error(`[render ${jobId}] FAILED after ${elapsed()}:`, err);
        res.status(500).send(String(err.message ?? err));
    }
});

let extractFiles = fs.readdirSync('../01_Extract');

let filteredFiles = extractFiles.filter((v) => !v.endsWith('.zip') && !v.endsWith('.md'));


if (filteredFiles.length == 1) {
    
    data.folderName = filteredFiles[0];

    let match = data.folderName.match(/Sec(\d+)-/);

    if (match) {
        data.selectedSection = parseInt(match[1]);

        console.log('Detected section ' + data.selectedSection);

        try {
            let dataFile = fs.readFileSync(`./data/sec${data.selectedSection}.json`);
            sectionData = JSON.parse(dataFile.toString());

            updateCurrData();

        } catch (e) {
            sectionData = {};
        }

        setMaxInd();

        console.log('Max Ind set to ' + data.maxInd);

        let dataFileCopyFrom = `../01_Extract/${data.folderName}/Sec${data.selectedSection}/${trackerDataFileName}`;
        fs.copyFileSync(dataFileCopyFrom, '../06_FinalEdit/data.json');

        console.log('Copied Tracker Data file!');

        app.listen(8120, () => {
            console.log('Express app running at 127.0.0.1:8120');
            console.log();
            console.log('Tracker at at http://127.0.0.1:8120/track');
            console.log();
            console.log('Adjustment Editor at at http://127.0.0.1:8120/edit');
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

                fs.writeFileSync(`./data/sec${data.selectedSection}.json`, JSON.stringify(sectionData, null, 2));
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