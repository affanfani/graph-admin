import { Component, Input, OnInit } from '@angular/core';
import { Notable } from 'src/app/shared/models/notable';

@Component({
  selector: 'app-notable-background-video',
  templateUrl: './notable-background-video.component.html',
  styleUrls: ['./notable-background-video.component.scss'],
})
export class NotableBackgroundVideoComponent implements OnInit {
  @Input() user: Notable;

  constructor() {}

  ngOnInit(): void {}

  openUploadDialog() {
    // const data: UploadSoundtracksDialog = {
    //   user: this.user,
    // };
    // this.dialog.open(UploadSoundtracksDialogComponent, {
    //   width: '560px',
    //   data,
    //   autoFocus: false,
    // });
  }
}
