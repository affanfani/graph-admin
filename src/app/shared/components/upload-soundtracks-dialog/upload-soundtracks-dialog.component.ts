import { Component, Inject, Input, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Notable, NotableAssetKey } from '../../models/notable';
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
  user: Notable;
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
  isLoading = false;

  constructor(
    public dialogRef: MatDialogRef<UploadSoundtracksDialogComponent>,
    private uploadService: UploadService,
    private notableService: NotableService,
    private toastService: ToastService,
    @Inject(MAT_DIALOG_DATA) public data: UploadSoundtracksDialog
  ) {}

  ngOnInit() {}

  cancel() {
    this.soundtracks = [];
    this.dialogRef.close();
  }

  async upload() {
    this.isLoading = true;
    try {
      const soundtracksKeys: NotableAssetKey[] = [];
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
          soundtracksKeys.push({ key: upload.key, name: upload.upload.metadata.filename });
        })
      );

      await this.notableService.updateOne(this.data.user._id, { soundtracksKeys });
      this.dialogRef.close();
      this.toastService.showSuccess('Profile updated');
    } catch (error) {
      this.toastService.showError(error);
    } finally {
      this.isLoading = false;
    }
  }
}
