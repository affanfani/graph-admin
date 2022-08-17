import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FileDetails } from '../upload/upload.component';

export enum SoundtrackCategories {
  cinematic = 'cinematic',
  dramatic = 'dramatic',
  energetic = 'energetic',
  acoustic = 'acoustic',
  inspiring = 'inspiring',
}

export interface UploadSoundtracksDialog {
  category: SoundtrackCategories;
}

@Component({
  selector: 'app-upload-soundtracks-dialog',
  templateUrl: './upload-soundtracks-dialog.component.html',
  styleUrls: ['./upload-soundtracks-dialog.component.scss'],
})
export class UploadSoundtracksDialogComponent implements OnInit {
  soundtrackCategories = Object.values(SoundtrackCategories);
  soundtrack: FileDetails;
  soundtracks: FileDetails[];
  error: any;
  isEditingCategories = false;

  constructor(
    public dialogRef: MatDialogRef<UploadSoundtracksDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: UploadSoundtracksDialog
  ) {}

  ngOnInit(): void {}

  cancel() {
    this.dialogRef.close();
  }
}
