import { readdirSync } from 'fs';
import { data } from "./index.js";

export const setMaxInd = () => {

    for (let i=data.sectionSize;i>=0;i--) {
        let dayFolderName = i.toString().padStart(5,"0");

        let fPath = `../01_Extract/${data.folderName}/Sec${data.selectedSection}/${dayFolderName}`;
        
        try {

            let dayFiles = readdirSync(fPath);

            if (dayFiles.length > 0) {
                data.maxInd = i;
                break;
            }
        } catch (e) {}
    }
}