# Photo A Day Processing Workflow

**THIS IS A WORK IN PROGRESS**

This repository stores the processing workflow I use to create my photo every day videos.
I have produced one so far at 1,000 days in, you can watch it [here](https://youtu.be/4p5SHrevCVI)

### WHAT THIS REPOSITORY CONTAINS
- The server, which acts as a central source of truth
- The code to extract and rename the photos downloaded from my Google Drive and put them
in order
- The code to convert and combine these photos into one video
- The code to track the eyes in the photos and send that data back to the server
- The code to edit eye positions from the tracker and otuput it into a scaled, rotated, and positioned version
- The code to generate a compiled thumbnail image from a final video

### WHAT THIS REPOSITORY DOES NOT CONTAIN
- The code on the Google AppScript side that I use to organize my photos and download them into a certain structure. This could come later. Who knows. Information about how the zip files are structured is below. 
- Any Adobe Project files, though they exist in my folder in reality, they are ignored
- Any of my personal video files or personal data files

### GENERAL INFORMATION

Originally, I downloaded all of my photos and reprocessed them all every time I wanted to add onto the video. This became unwieldy and so I began using "sections" instead.

Sections are simply groups of a set number of photos. This gives the advantage of being able to process smaller numbers of photos at once, and instead store the final secton video where the photos are tracked and repositioned in the frame. I have this set to 200 photos, so the maxmimum number of photos I have to process at once is 200. This can be changed in the server script.

The server will attempt to detect from your files the section number and last photo. The server MUST be running for any script that requires data from it. Any changes to the data from other scripts must be confirmed on the server. Data will not be committed to file until you close the server and confirm.

When extracting the photos, missing days (days with empty day folders) instead copy MISSING.HEIC, which is a black photo.

What each folder is for is described below, generally they are steps in the process towards a final video.

This is not meant to be download and go, many things are left missing. Get in contact if you need more information!


### Dependancies

imagemagick - for converting HEIC files from an IPhone to JPG

Node.js - duh

Windows, if you want to use the batch files

### Downloaded ZIP Format

My Google AppScript (again, not included) downloads the photos in a section into the following format, when extracting the ZIP file, for example:
- Sec0-20261130T022728Z-1-001
    - Sec0
        - 00000
            - IMG_1345.HEIC
        - 00001
            - IMG_1360.HEIC
        - etc.

The 02_Rename script will extract photos from a properly structured folder and with a running server to the 03_Combine folder

# Folder / Workflow Description

- 00_server

    This folder contains the server, which is responsible for handling the data
    of your photo a day project. The server has an express server which has endpoints for
    setting and getting data. Data will be stored long term in the data folder as JSON files,
    in sections as described above. 

- 01_Extract

    This is where your zip folder of images is stored, as described above in the ZIP format section

- 02_Rename

    Renames the photos and prepares them for the next step by ordering them into a single folder of HEIC files.

- 03_Combine

    A two step process. Part A uses imagemagick to convert the HEIC files to JPGs.
    Part B then uses FFmpeg to combine those photos into a single mp4 video file. 
    Run start.bat on windows to run both steps.

- 04_Track

    A web app that uses a machine learning model to detect faces and therefore the eyes of the subject, and sends that updated data back to the server.

- 05_Edit

    A web app that lets you view the video from step 3 with dots shown for the tracking data
    You can then adjust the eye positions before rendering out the rotated, scaled, and positioned video on the server, and commiting the data.

- 06_FinalEdit

    This is currently an After Effects Project (not included), though may become a web app eventually.

- 07_ThumbnailMaker

    A web app to create a collage image of different photos for use in a YouTube thumbnail.
    Note: has not been updated recently for the newer workflow.