import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { NotableAsset } from '../../models/notable';
import { OverlayVideoService } from '../../services/overlay-video.service';

@Component({
  selector: 'app-video-overlay',
  templateUrl: './video-overlay.component.html',
  styleUrls: ['./video-overlay.component.scss'],
})
export class VideoOverlayComponent implements OnInit {
  @Input() message: string;
  @Output() closePanel = new EventEmitter<void>();

  @ViewChild('videoElement') videoElement: ElementRef<HTMLAudioElement | HTMLVideoElement>;

  videoAsset: NotableAsset;

  constructor(private overlayVideoService: OverlayVideoService) {}

  ngOnInit(): void {
    this.videoAsset = this.overlayVideoService.video;
  }

  onChangeSlider(e) {
    const el = e.target;
    el.style.setProperty('--value', el.value);
    el.style.setProperty('--min', el.min === '' ? '0' : el.min);
    el.style.setProperty('--max', el.max === '' ? '100' : el.max);
    el.style.setProperty('--value', el.value);
  }

  closeOverlay(e) {
    this.closePanel.emit();
  }
}
