import { Component, EventEmitter, HostListener, OnInit, Output } from '@angular/core';
import { ImageVideoOverlayService } from '../../services/overlay-video.service';

@Component({
  selector: 'app-image-video-overlay',
  templateUrl: './image-video-overlay.component.html',
  styleUrls: ['./image-video-overlay.component.scss'],
})
export class ImageVideoOverlayComponent implements OnInit {
  @Output() closePanel = new EventEmitter<void>();

  url: string;
  type: 'image' | 'video';

  constructor(private overlayService: ImageVideoOverlayService) {}

  ngOnInit(): void {
    this.url = this.overlayService.url;
    this.type = this.overlayService.type;
  }

  @HostListener('document:keydown.escape', ['$event'])
  onKeydownHandler(event: KeyboardEvent) {
    this.closePanel.emit();
  }

  closeOverlay() {
    this.closePanel.emit();
  }

  preventCloseOverlay(e) {
    e.stopPropagation();
    e.preventDefault();
  }
}
