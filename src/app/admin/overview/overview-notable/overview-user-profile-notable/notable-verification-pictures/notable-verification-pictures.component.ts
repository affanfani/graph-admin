import { Component, Input, OnInit } from '@angular/core';
import { Notable } from 'src/app/shared/models/notable';
import { OverlayPictureService } from 'src/app/shared/services/overlay-picture.service';

@Component({
  selector: 'app-notable-verification-pictures',
  templateUrl: './notable-verification-pictures.component.html',
  styleUrls: ['./notable-verification-pictures.component.scss'],
})
export class NotableVerificationPicturesComponent implements OnInit {
  @Input() notable: Notable;

  constructor(private overlayPictureService: OverlayPictureService) {}

  ngOnInit(): void {}

  open(img: string) {
    this.overlayPictureService.openPictureOverlay(img);
  }
}
