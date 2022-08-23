import { AfterViewInit, Component, Input } from '@angular/core';
import { NotableAsset } from '../../models/notable';

@Component({
  selector: 'app-video',
  templateUrl: './video.component.html',
  styleUrls: ['./video.component.scss'],
})
export class VideoComponent implements AfterViewInit {
  @Input() showDelete = true;
  @Input() videoSize: 'small' | 'large' = 'small';
  @Input() video: NotableAsset;
  videoDurationTime: string;
  videoElement: HTMLVideoElement;

  ngAfterViewInit() {
    this.videoElement = document.getElementById('video ' + this.video?.url) as HTMLVideoElement;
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
