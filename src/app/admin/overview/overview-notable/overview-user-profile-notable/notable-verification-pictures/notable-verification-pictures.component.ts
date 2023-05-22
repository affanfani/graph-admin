import { Component, Input, OnInit } from '@angular/core';
import { Lightbox } from 'ngx-lightbox';
import { Notable } from 'src/app/shared/models/notable';

@Component({
  selector: 'app-notable-verification-pictures',
  templateUrl: './notable-verification-pictures.component.html',
  styleUrls: ['./notable-verification-pictures.component.scss'],
})
export class NotableVerificationPicturesComponent implements OnInit {
  @Input() notable: Notable;

  constructor(private lightbox: Lightbox) {}

  ngOnInit(): void {}

  open(img: string) {
    this.lightbox.open([{ src: img, thumb: img }]);
  }
}
