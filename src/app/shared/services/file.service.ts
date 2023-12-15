import { Injectable } from '@angular/core';
import { drawImageOnCanvasCover } from '../utils/canvas.utils';
import { ToastService } from './toast.service';
import { FileMetadata } from '../models/upload';

const MAX_THUMBNAIL_WIDTH = 1280;

@Injectable({
  providedIn: 'root',
})
export class FileService {
  isLoading: boolean;

  constructor(private toastService: ToastService) {}

  async getVideoThumbnail(file: File, seekTo?: number): Promise<{ blob: Blob; width: number; height: number }> {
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
          const adjustedHeight = (MAX_THUMBNAIL_WIDTH * videoPlayer.videoHeight) / videoPlayer.videoWidth;

          canvas.width = MAX_THUMBNAIL_WIDTH;
          canvas.height = adjustedHeight;

          // draw the video frame to canvas
          const ctx = canvas.getContext('2d');
          drawImageOnCanvasCover(ctx, videoPlayer);
          // ctx.drawImage(videoPlayer, 0, 0, canvas.width, canvas.height);

          // return the canvas image as a blob
          ctx.canvas.toBlob(
            (blob) => {
              resolve({ blob, width: canvas.width, height: canvas.height });
            },
            'image/jpeg',
            0.7 /* quality */
          );
        });
      });
    });
  }

  async getImageThumbnail(file: File, seekTo?: number): Promise<{ blob: Blob; width: number; height: number }> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.addEventListener('load', async () => {
        // define canvas dimensions
        const canvas = document.createElement('canvas');
        const adjustedHeight = (MAX_THUMBNAIL_WIDTH * img.height) / img.width;

        canvas.width = MAX_THUMBNAIL_WIDTH;
        canvas.height = adjustedHeight;

        // draw the video frame to canvas
        const ctx = canvas.getContext('2d');
        drawImageOnCanvasCover(ctx, img);

        // return the canvas image as a blob
        ctx.canvas.toBlob(
          (blob) => {
            resolve({ blob, width: canvas.width, height: canvas.height });
          },
          'image/jpeg',
          0.7 /* quality */
        );
      });
      img.src = URL.createObjectURL(file);
    });
  }

  async getVideoMetadata(file: File) {
    return new Promise<FileMetadata>((resolve, reject) => {
      const video = document.createElement('video');
      video.src = URL.createObjectURL(file);
      video.addEventListener('loadedmetadata', () => {
        resolve({
          width: video.videoWidth,
          height: video.videoHeight,
          duration: video.duration,
        });
      });
      video.addEventListener('error', () => {
        reject();
      });
    });
  }
}
