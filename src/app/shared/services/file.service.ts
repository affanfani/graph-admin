import { Injectable } from '@angular/core';
import { drawImageOnCanvasCover } from '../utils/canvas.utils';

@Injectable({
  providedIn: 'root',
})
export class FileService {
  async getVideoThumbnail(file: File, seekTo?: number) {
    // Original answer: https://stackoverflow.com/a/63474748/11322237
    return new Promise((resolve, reject) => {
      // load the file to a video player
      const videoPlayer = document.createElement('video');
      videoPlayer.setAttribute('src', URL.createObjectURL(file));
      videoPlayer.load();
      videoPlayer.addEventListener('error', () => {
        reject('error when loading video file');
      });

      // load metadata of the video to get video duration and dimensions
      videoPlayer.addEventListener('loadedmetadata', () => {
        // seek to desired timestamp (in seconds) if possible
        if (!seekTo || videoPlayer.duration < seekTo) {
          seekTo = videoPlayer.duration / 2;
        }

        // delay seeking or else 'seeked' event won't fire on Safari
        setTimeout(() => {
          videoPlayer.currentTime = seekTo;
        }, 200);

        // extract video thumbnail once seeking is complete
        videoPlayer.addEventListener('seeked', () => {
          // define canvas dimensions
          const canvas = document.createElement('canvas');
          canvas.width = 1280;
          canvas.height = 720;

          // draw the video frame to canvas
          const ctx = canvas.getContext('2d');
          drawImageOnCanvasCover(ctx, videoPlayer);
          // ctx.drawImage(videoPlayer, 0, 0, canvas.width, canvas.height);

          // return the canvas image as a blob
          ctx.canvas.toBlob(
            (blob) => {
              resolve(blob);
            },
            'image/jpeg',
            0.7 /* quality */
          );
        });
      });
    });
  }
}
