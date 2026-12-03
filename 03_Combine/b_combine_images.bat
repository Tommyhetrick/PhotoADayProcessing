@echo off
set "IN_DIR=_Photos"
set "OUT_DIR=_JPG_Temp"

rmdir /s /q "%IN_DIR%"

ffmpeg -framerate 30 -i "_JPG_Temp/%%05d.jpg" -vf "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2" -c:v libx264 -pix_fmt yuv420p -crf 18 output.mp4
rmdir /s /q "%OUT_DIR%"