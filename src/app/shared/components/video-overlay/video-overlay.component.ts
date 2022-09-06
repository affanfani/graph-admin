import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-video-overlay',
  templateUrl: './video-overlay.component.html',
  styleUrls: ['./video-overlay.component.scss'],
})
export class VideoOverlayComponent implements OnInit {
  constructor() {}

  ngOnInit(): void {}

  onChangeSlider(e) {
    const el = e.target;
    el.style.setProperty('--value', el.value);
    el.style.setProperty('--min', el.min === '' ? '0' : el.min);
    el.style.setProperty('--max', el.max === '' ? '100' : el.max);
    el.style.setProperty('--value', el.value);
  }
}
