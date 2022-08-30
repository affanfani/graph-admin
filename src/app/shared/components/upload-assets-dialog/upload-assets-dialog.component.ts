import { Component, Inject, Input, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Notable, NotableAsset } from '../../models/notable';
import { UploadScope } from '../../models/upload';
import { NotableService } from '../../services/notable.service';
import { ToastService } from '../../services/toast.service';
import { UploadService } from '../../services/upload.service';
import { FileDetails } from '../upload/upload.component';

export enum SoundtrackCategories {
  cinematic = 'cinematic',
  dramatic = 'dramatic',
  energetic = 'energetic',
  acoustic = 'acoustic',
  inspiring = 'inspiring',
}

export interface UploadSoundtracksDialog {
  user: Notable;
  uploadAssetType: UploadAssetType;
}

export enum UploadAssetType {
  audio = 'audio',
  video = 'video',
  brush = 'brush',
}

@Component({
  selector: 'app-upload-assets-dialog',
  templateUrl: './upload-assets-dialog.component.html',
  styleUrls: ['./upload-assets-dialog.component.scss'],
})
export class UploadAssetsDialogComponent implements OnInit {
  soundtrackCategories = Object.values(SoundtrackCategories);
  assets: FileDetails[];
  error: any;
  isEditingCategories = false;
  isLoading = false;
  uploadTitle: string;

  constructor(
    public dialogRef: MatDialogRef<UploadAssetsDialogComponent>,
    private uploadService: UploadService,
    private notableService: NotableService,
    private toastService: ToastService,
    @Inject(MAT_DIALOG_DATA) public data: UploadSoundtracksDialog
  ) {}

  ngOnInit() {
    switch (this.data.uploadAssetType) {
      case UploadAssetType.audio:
        this.uploadTitle = 'Upload custom soundtrack';
        break;
      case UploadAssetType.video:
        this.uploadTitle = 'Upload background video';
        break;

      default:
        break;
    }
  }

  cancel() {
    this.assets = [];
    this.dialogRef.close();
  }

  async upload() {
    this.isLoading = true;
    try {
      const assetsKeys: NotableAsset[] = [];
      const scope =
        this.data.uploadAssetType === UploadAssetType.audio
          ? UploadScope.notableCustomSoundtrack
          : UploadScope.notableBackgroundVideo;
      await Promise.all(
        this.assets.map(async (item) => {
          const upload = await this.uploadService.uploadFile({
            name: item.filename,
            scope,
            file: item.file,
            metadata: {
              filename: item.filename,
              size: item.size,
              duration: item.duration,
            },
          });
          assetsKeys.push({ key: upload.key, name: upload.upload.metadata.filename });
        })
      );

      const userUpdates: Partial<Notable> = {};
      switch (this.data.uploadAssetType) {
        case UploadAssetType.audio:
          userUpdates.soundtracksKeys = assetsKeys;
          break;
        case UploadAssetType.video:
          userUpdates.backgroundVideosKeys = assetsKeys;
          break;

        default:
          break;
      }

      await this.notableService.updateOne(this.data.user._id, { ...userUpdates });
      this.dialogRef.close();
      this.toastService.showSuccess('Profile updated');
    } catch (error) {
      this.toastService.showError(error);
    } finally {
      this.isLoading = false;
    }
  }
}
