import { Component, Inject, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Notable, NotableAsset } from '../../models/notable';
import { CreateAsset, SoundtrackCategory } from '../../models/asset';
import { UploadScope } from '../../models/upload';
import { AssetsService } from '../../services/assets.service';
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
  assetType: AssetType;
}

export enum AssetType {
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
    private assetService: AssetsService,
    private toastService: ToastService,
    @Inject(MAT_DIALOG_DATA) public data: UploadSoundtracksDialog
  ) {}

  ngOnInit() {
    switch (this.data.assetType) {
      case AssetType.audio:
        this.uploadTitle = 'Upload custom soundtrack';
        break;
      case AssetType.video:
        this.uploadTitle = 'Upload background video';
        break;
      case AssetType.brush:
        this.uploadTitle = 'Upload brush assets';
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
      let scope: UploadScope;
      switch (this.data.assetType) {
        case AssetType.audio:
          scope = UploadScope.notableCustomSoundtrack;
          break;
        case AssetType.video:
          scope = UploadScope.notableBackgroundVideo;
          break;
        case AssetType.brush:
          scope = UploadScope.notableCustomBrush;
          break;

        default:
          break;
      }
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
          assetsKeys.push({
            key: upload.key,
            name: upload.upload.metadata.filename,
            type: this.data.assetType,
          });
        })
      );

      const createAsset: CreateAsset = {
        assetsKeys,
        notableId: this.data.user._id,
        ...(this.data.assetType === AssetType.audio && { soundtrackCategory: SoundtrackCategory.ENERGETIC }),
      };
      await this.assetService.addOne(createAsset);
      this.dialogRef.close();
      this.toastService.showSuccess('Profile updated');
    } catch (error) {
      const customError = error as HttpErrorResponse;
      if (
        customError?.error &&
        typeof customError.error === 'string' &&
        customError.error?.includes('EntityTooLarge')
      ) {
        this.toastService.showError('Your upload exceeds the maximum allowed size of 300 MB');
        return;
      }
      this.toastService.showError(error);
    } finally {
      this.isLoading = false;
    }
  }
}
