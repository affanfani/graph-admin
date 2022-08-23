import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { UploadScope } from '../../models/upload';
import { NotableService } from '../../services/notable.service';
import { ToastService } from '../../services/toast.service';
import { UploadService } from '../../services/upload.service';
import { AcceptedMimeTypes, FileDetails } from '../upload/upload.component';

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
  soundtracks: FileDetails[];
  error: any;
  isEditingCategories = false;
  acceptedMimeTypes = AcceptedMimeTypes;
  userId: string;
  isLoading = false;

  constructor(
    private router: Router,
    public dialogRef: MatDialogRef<UploadSoundtracksDialogComponent>,
    private uploadService: UploadService,
    private notableService: NotableService,
    private toastService: ToastService,
    @Inject(MAT_DIALOG_DATA) public data: UploadSoundtracksDialog
  ) {}

  ngOnInit() {
    this.userId = this.router.url.split('/')[this.router.url.split('/').length - 2];
  }

  cancel() {
    this.soundtracks = [];
    this.dialogRef.close();
  }

  async upload() {
    this.isLoading = true;
    try {
      const soundtracksKeys: string[] = [];
      await Promise.all(
        this.soundtracks.map(async (item) => {
          const upload = await this.uploadService.uploadFile({
            name: item.filename,
            scope: UploadScope.notableCustomSoundtrack,
            file: item.file,
            metadata: {
              filename: item.filename,
              size: item.size,
              duration: item.duration,
            },
          });
          soundtracksKeys.push(upload.key);
        })
      );
      await this.notableService.updateOne(this.userId, { soundtracksKeys });
      this.dialogRef.close();
      this.toastService.showSuccess('Profile updated');
    } catch (error) {
      this.toastService.showError(error);
    } finally {
      this.isLoading = false;
    }
  }
}
