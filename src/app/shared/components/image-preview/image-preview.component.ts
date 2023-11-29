import { Component, Input, OnInit } from '@angular/core';
import { ImageVideoOverlayService } from '../../services/overlay-video.service';

@Component({
  selector: 'app-image-preview',
  templateUrl: './image-preview.component.html',
  styleUrls: ['./image-preview.component.scss'],
})
export class ImagePreviewComponent implements OnInit {
  @Input() url: string;
  @Input() thumbnailUrl: string;

  constructor(private overlayService: ImageVideoOverlayService) {}

  ngOnInit(): void {}

  openPreview() {
    this.overlayService.openOverlay(this.url, 'image');
  }
}
