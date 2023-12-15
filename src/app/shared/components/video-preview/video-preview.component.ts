import { Component, Input, OnInit } from '@angular/core';
import { ImageVideoOverlayService } from '../../services/overlay-video.service';

@Component({
  selector: 'app-video-preview',
  templateUrl: './video-preview.component.html',
  styleUrls: ['./video-preview.component.scss']
})
export class VideoPreviewComponent implements OnInit {
  @Input() url: string;
  @Input() thumbnailUrl: string;

  constructor(private overlayService: ImageVideoOverlayService) { }

  ngOnInit(): void {
  }

  openPreview() {
    this.overlayService.openOverlay(this.url, 'video');
  }

}
