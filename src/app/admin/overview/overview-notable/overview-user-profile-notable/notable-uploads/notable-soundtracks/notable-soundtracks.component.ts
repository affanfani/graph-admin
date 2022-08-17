import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import {
  SoundtrackCategories,
  UploadSoundtracksDialog,
  UploadSoundtracksDialogComponent,
} from 'src/app/shared/components/upload-soundtracks-dialog/upload-soundtracks-dialog.component';

@Component({
  selector: 'app-notable-soundtracks',
  templateUrl: './notable-soundtracks.component.html',
  styleUrls: ['./notable-soundtracks.component.scss'],
})
export class NotableSoundtracksComponent implements OnInit {
  constructor(public dialog: MatDialog) {}

  ngOnInit() {}

  openUploadDialog() {
    const data: UploadSoundtracksDialog = {
      category: SoundtrackCategories.cinematic,
    };

    this.dialog.open(UploadSoundtracksDialogComponent, {
      width: '560px',
      data,
      autoFocus: false,
    });
  }
}
