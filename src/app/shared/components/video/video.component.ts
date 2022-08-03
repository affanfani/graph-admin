import { AfterViewInit, Component, Input } from '@angular/core';
import { GraphVideo } from '../../models/notable';

@Component({
  selector: 'app-video',
  templateUrl: './video.component.html',
  styleUrls: ['./video.component.scss'],
})
export class VideoComponent implements AfterViewInit {
  @Input() showDelete = true;
  @Input() videoSize: 'small' | 'large' = 'small';
  @Input() video: GraphVideo;
  videoDurationTime: string;
  videoElement: HTMLVideoElement;

  ngAfterViewInit() {
    this.videoElement = document.getElementById('video ' + this.video?.url) as HTMLVideoElement;
    this.calculateVideoDurationTime();
  }

  calculateVideoDurationTime() {
    this.videoElement?.addEventListener('loadedmetadata', () => {
      const videoDuration = this.videoElement.duration;
      const minutes = parseInt((videoDuration / 60).toString());
      const seconds =
        videoDuration % 60 < 10
          ? '0' + Math.ceil(videoDuration % 60).toString()
          : Math.ceil(videoDuration % 60).toString();
      this.videoDurationTime = minutes + ':' + seconds;
    });
  }

  isVideoPlaying() {
    if (!this.videoElement) {
      return false;
    }
    return !this.videoElement.paused;
  }

  playVideo() {
    this.videoElement.play();
  }

  pauseVideo() {
    this.videoElement.pause();
  }
}
