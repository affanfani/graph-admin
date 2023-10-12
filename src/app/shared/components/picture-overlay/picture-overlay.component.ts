import { Component, ElementRef, EventEmitter, HostListener, Input, OnInit, Output, ViewChild } from '@angular/core';
import { OverlayPictureService } from '../../services/overlay-picture.service';

@Component({
  selector: 'app-picture-overlay',
  templateUrl: './picture-overlay.component.html',
  styleUrls: ['./picture-overlay.component.scss'],
})
export class PictureOverlayComponent implements OnInit {
  @Input() message: string;
  @Output() closePanel = new EventEmitter<void>();

  @ViewChild('assetElement') assetElement: ElementRef<HTMLVideoElement>;

  imageUrl: string;

  constructor(private overlayPictureService: OverlayPictureService) {}

  ngOnInit(): void {
    this.imageUrl = this.overlayPictureService.imageUrl;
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
