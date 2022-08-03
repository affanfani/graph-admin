import { AfterViewInit, Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-video',
  templateUrl: './video.component.html',
  styleUrls: ['./video.component.scss'],
})
export class VideoComponent implements AfterViewInit {
  @Input() showDelete = true;
  @Input() videoSize: 'small' | 'large' = 'small';
  @Input() videoUrl: string;
  videoDurationTime: string;
  video: HTMLVideoElement;

  ngAfterViewInit() {
    this.video = document.getElementById('video ' + this.videoUrl) as HTMLVideoElement;
    this.calculateVideoDurationTime();
  }

  calculateVideoDurationTime() {
    this.video?.addEventListener('loadedmetadata', () => {
      const videoDuration = this.video.duration;
      const minutes = parseInt((videoDuration / 60).toString());
      const seconds =
        videoDuration % 60 < 10
          ? '0' + Math.ceil(videoDuration % 60).toString()
          : Math.ceil(videoDuration % 60).toString();
      this.videoDurationTime = minutes + ':' + seconds;
    });
  }

  isVideoPlaying() {
    return !!(this.video.currentTime > 0 && !this.video.paused && !this.video.ended && this.video.readyState > 2);
  }

  playVideo() {
    this.video.play();
  }

  pauseVideo() {
    this.video.pause();
  }
}
