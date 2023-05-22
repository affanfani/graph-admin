import { HttpErrorResponse } from '@angular/common/http';
import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { HttpResultsScope } from 'src/app/shared/components/select-http-input/select-http-input.component';
import { UploadAssetsDialogComponent } from 'src/app/shared/components/upload-assets-dialog/upload-assets-dialog.component';
import { FileDetails } from 'src/app/shared/components/upload/upload.component';
import { AssetType, BackgroundTextPosition, UpdateAssets } from 'src/app/shared/models/asset';
import { NotableAsset } from 'src/app/shared/models/notable';
import { UploadScope } from 'src/app/shared/models/upload';
import { AssetResponseDto, AssetsService } from 'src/app/shared/services/assets.service';
import { FileService } from 'src/app/shared/services/file.service';
import { ToastService } from 'src/app/shared/services/toast.service';
import { UploadService } from 'src/app/shared/services/upload.service';
import { StringUtils } from 'src/app/shared/utils/string.utils';

export interface EditBackgroundUploadDialogData {
  notableId: string;
  assetType: AssetType;
  partialAssets: AssetResponseDto;
  backgroundVideosTitle: string;
}

@Component({
  selector: 'app-edit-background-upload-dialog',
  templateUrl: './edit-background-upload-dialog.component.html',
  styleUrls: ['./edit-background-upload-dialog.component.scss'],
})
export class EditBackgroundUploadDialogComponent {
  assetTitle: string;
  title: string;
  selectedNotableId: string;
  introVideo: FileDetails;
  loopingVideo: FileDetails;
  outroVideo: FileDetails;
  backgroundTextPosition = BackgroundTextPosition.LEFT;
  backgroundIntroDurationSeconds: number;

  introVideoAsset: AssetResponseDto = {};
  loopingVideoAsset: AssetResponseDto = {};
  outroVideoAsset: AssetResponseDto = {};

  AssetType = AssetType;
  HttpResultsScope = HttpResultsScope;
  BackgroundTextPosition = BackgroundTextPosition;
  asset: AssetResponseDto;

  error: any;
  isLoading = false;

  constructor(
    public dialogRef: MatDialogRef<UploadAssetsDialogComponent>,
    private uploadService: UploadService,
    private assetsService: AssetsService,
    private fileService: FileService,
    private toastService: ToastService,
    @Inject(MAT_DIALOG_DATA) public data: EditBackgroundUploadDialogData
  ) {
    this.asset = this.data.partialAssets;
    this.selectedNotableId = this.data.notableId;

    this.assetTitle = this.data.backgroundVideosTitle;
    this.backgroundTextPosition = this.asset.backgroundTextPosition;
    this.backgroundIntroDurationSeconds = this.asset.backgroundIntroDurationSeconds;

    this.introVideoAsset.key = this.asset.backgroundIntroKey;
    this.introVideoAsset.url = this.asset.backgroundIntroUrl;
    this.introVideoAsset.thumbnailUrl = this.asset.backgroundIntroThumbnailUrl;
    this.introVideoAsset.name = this.asset.backgroundIntroName || this.asset.name;
    this.introVideoAsset.type = this.asset.type;

    this.loopingVideoAsset.key = this.asset.backgroundLoopKey;
    this.loopingVideoAsset.url = this.asset.backgroundLoopUrl;
    this.loopingVideoAsset.thumbnailUrl = this.asset.backgroundLoopThumbnailUrl;
    this.loopingVideoAsset.name = this.asset.backgroundLoopName || this.asset.name;
    this.loopingVideoAsset.type = this.asset.type;

    this.outroVideoAsset.key = this.asset.backgroundOutroKey;
    this.outroVideoAsset.url = this.asset.backgroundOutroUrl;
    this.outroVideoAsset.thumbnailUrl = this.asset.backgroundOutroThumbnailUrl;
    this.outroVideoAsset.name = this.asset.backgroundOutroName || this.asset.name;
    this.outroVideoAsset.type = this.asset.type;
  }

  cancel() {
    this.dialogRef.close();
  }

  setFile(file: FileDetails, property: 'introVideo' | 'loopingVideo' | 'outroVideo') {
    this[property] = file;
    if (!this.assetTitle) {
      this.assetTitle = StringUtils.textHumanize(file.filename?.split('.')?.slice(0, -1)?.join(' ') ?? '');
    }
  }

  async saveEdits() {
    this.isLoading = true;

    try {
      let updateAssetsKeys: NotableAsset = {
        _id: this.asset._id,
        name: this.assetTitle,
        type: AssetType.backgroundVideo,
        backgroundIntroDurationSeconds: this.backgroundIntroDurationSeconds,
        ...(this.introVideo &&
          (this.introVideo.key === this.introVideoAsset.url || this.introVideo.hasOwnProperty('filename')) && {
            backgroundIntroName: this.introVideo.filename,
          }),
        ...(this.loopingVideo &&
          (this.loopingVideo.key === this.loopingVideoAsset.url || this.loopingVideo.hasOwnProperty('filename')) && {
            backgroundLoopName: this.loopingVideo.filename,
          }),
        ...(this.outroVideo &&
          (this.outroVideo.key === this.outroVideoAsset.url || this.outroVideo.hasOwnProperty('filename')) && {
            backgroundOutroName: this.outroVideo.filename,
          }),
      };

      if (this.backgroundTextPosition !== this.asset.backgroundTextPosition) {
        updateAssetsKeys.backgroundTextPosition = this.backgroundTextPosition;
      }

      // only update changes
      const pendingUpdateAssetsKeys = [];
      if (this.introVideo && this.introVideo.key !== this.introVideoAsset.url) {
        pendingUpdateAssetsKeys.push([
          this.introVideo,
          UploadScope.assetBackgroundVideoIntro,
          'backgroundIntroKey',
          UploadScope.assetBackgroundVideoIntroThumbnail,
          'backgroundIntroThumbnailKey',
        ]);
      }

      if (this.loopingVideo && this.loopingVideo.key !== this.loopingVideoAsset.url) {
        pendingUpdateAssetsKeys.push([
          this.loopingVideo,
          UploadScope.assetBackgroundVideoLoop,
          'backgroundLoopKey',
          UploadScope.assetBackgroundVideoLoopThumbnail,
          'backgroundLoopThumbnailKey',
        ]);
      }

      if (this.outroVideo && this.outroVideo.key !== this.outroVideoAsset.url) {
        pendingUpdateAssetsKeys.push([
          this.outroVideo,
          UploadScope.assetBackgroundVideoOutro,
          'backgroundOutroKey',
          UploadScope.assetBackgroundVideoOutroThumbnail,
          'backgroundOutroThumbnailKey',
        ]);
      }

      await Promise.all(
        pendingUpdateAssetsKeys.map(async ([item, videoScope, videoKey, thumbnailScope, thumbnailKey]) => {
          const uploadAssetFile = await this.uploadService.uploadFile({
            name: item.filename,
            scope: videoScope,
            file: item.file,
            metadata: {
              filename: item.filename,
              size: item.size,
              duration: item.duration,
            },
          });

          const {
            blob: thumbnailBlob,
            width: thumbnailWidth,
            height: thumbnailHeight,
          } = await this.fileService.getVideoThumbnail(item.file);
          const thumbnailFile = new File([thumbnailBlob], `thumbnail for ${item.filename}`, { type: 'image/jpeg' });
          const uploadThumbnailFile = await this.uploadService.uploadFile({
            name: thumbnailFile.name,
            scope: thumbnailScope,
            file: thumbnailFile,
            metadata: {
              filename: thumbnailFile.name,
              size: thumbnailFile.size,
              width: thumbnailWidth,
              height: thumbnailHeight,
            },
          });

          updateAssetsKeys[videoKey] = uploadAssetFile.key;
          updateAssetsKeys[thumbnailKey] = uploadThumbnailFile.key;
        })
      );

      const updateAsset: UpdateAssets = {
        assetsKeys: updateAssetsKeys,
        notableId: this.selectedNotableId,
      };

      await this.assetsService.updateOne(updateAsset.assetsKeys._id, updateAsset);
      this.dialogRef.close(true);
      this.toastService.showSuccess('Assets updated');
    } catch (error) {
      const customError = error as HttpErrorResponse;
      if (
        customError?.error &&
        typeof customError.error === 'string' &&
        customError.error?.includes('EntityTooLarge')
      ) {
        this.toastService.showError('Your upload exceeds the maximum allowed size of 600 MB');
        return;
      }

      this.toastService.showError(error);
    } finally {
      this.isLoading = false;
    }
  }
}
