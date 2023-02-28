import { HttpErrorResponse } from '@angular/common/http';
import { Component, Inject, Input } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { HttpResultsScope } from 'src/app/shared/components/select-http-input/select-http-input.component';
import {
  UploadAssetsDialogComponent,
  UploadAssetDialogData,
} from 'src/app/shared/components/upload-assets-dialog/upload-assets-dialog.component';
import { FileDetails } from 'src/app/shared/components/upload/upload.component';
import { AssetType, BackgroundTextPosition, CreateAssets, ReassignAssets } from 'src/app/shared/models/asset';
import { NotableAsset } from 'src/app/shared/models/notable';
import { UploadScope } from 'src/app/shared/models/upload';
import { AssetResponseDto, AssetsService } from 'src/app/shared/services/assets.service';
import { FileService } from 'src/app/shared/services/file.service';
import { ToastService } from 'src/app/shared/services/toast.service';
import { UploadService } from 'src/app/shared/services/upload.service';
import { StringUtils } from 'src/app/shared/utils/string.utils';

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

  introVideoAsset: AssetResponseDto = {};
  loopingVideoAsset: AssetResponseDto = {};
  outroVideoAsset: AssetResponseDto = {};

  AssetType = AssetType;
  HttpResultsScope = HttpResultsScope;
  BackgroundTextPosition = BackgroundTextPosition;

  error: any;
  isLoading = false;

  constructor(
    public dialogRef: MatDialogRef<UploadAssetsDialogComponent>,
    private uploadService: UploadService,
    private assetsService: AssetsService,
    private fileService: FileService,
    private toastService: ToastService,
    @Inject(MAT_DIALOG_DATA) public data: UploadAssetDialogData
  ) {
    if (this.data?.partialAssets?.length) {
      const asset = this.data.partialAssets[0];
      this.assetTitle = asset.name;
      this.backgroundTextPosition = asset.backgroundTextPosition;

      this.introVideoAsset.url = asset.backgroundIntroUrl;
      this.introVideoAsset.thumbnailUrl = asset.backgroundIntroThumbnailUrl;
      this.introVideoAsset.name = asset.name;
      this.introVideoAsset.type = asset.type;

      this.loopingVideoAsset.url = asset.backgroundLoopUrl;
      this.loopingVideoAsset.thumbnailUrl = asset.backgroundLoopThumbnailUrl;
      this.loopingVideoAsset.name = asset.name;
      this.loopingVideoAsset.type = asset.type;

      this.outroVideoAsset.url = asset.backgroundOutroUrl;
      this.outroVideoAsset.thumbnailUrl = asset.backgroundOutroThumbnailUrl;
      this.outroVideoAsset.name = asset.name;
      this.outroVideoAsset.type = asset.type;
    }

    if (this.data?.user?._id) {
      this.selectedNotableId = this.data.user._id;
    }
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
      //   const asset: NotableAsset = {
      //     name: this.assetTitle,
      //     type: AssetType.backgroundVideo,
      //     backgroundTextPosition: this.backgroundTextPosition,
      //   };

      //   await Promise.all(
      //     (
      //       [
      //         [
      //           this.introVideo,
      //           UploadScope.assetBackgroundVideoIntro,
      //           'backgroundIntroKey',
      //           UploadScope.assetBackgroundVideoIntroThumbnail,
      //           'backgroundIntroThumbnailKey',
      //         ],
      //         [
      //           this.loopingVideo,
      //           UploadScope.assetBackgroundVideoLoop,
      //           'backgroundLoopKey',
      //           UploadScope.assetBackgroundVideoLoopThumbnail,
      //           'backgroundLoopThumbnailKey',
      //         ],
      //         [
      //           this.outroVideo,
      //           UploadScope.assetBackgroundVideoOutro,
      //           'backgroundOutroKey',
      //           UploadScope.assetBackgroundVideoOutroThumbnail,
      //           'backgroundOutroThumbnailKey',
      //         ],
      //       ] as const
      //     ).map(async ([item, videoScope, videoKey, thumbnailScope, thumbnailKey]) => {
      //       const uploadAssetFile = await this.uploadService.uploadFile({
      //         name: item.filename,
      //         scope: videoScope,
      //         file: item.file,
      //         metadata: {
      //           filename: item.filename,
      //           size: item.size,
      //           duration: item.duration,
      //         },
      //       });

      //       const thumbnailBlob = (await this.fileService.getVideoThumbnail(item.file)) as Blob;
      //       const thumbnailFile = new File([thumbnailBlob], `thumbnail for ${item.filename}`, { type: 'image/jpeg' });
      //       const uploadThumbnailFile = await this.uploadService.uploadFile({
      //         name: thumbnailFile.name,
      //         scope: thumbnailScope,
      //         file: thumbnailFile,
      //         metadata: {
      //           filename: thumbnailFile.name,
      //           size: thumbnailFile.size,
      //         },
      //       });

      //       asset[videoKey] = uploadAssetFile.key;
      //       asset[thumbnailKey] = uploadThumbnailFile.key;
      //     })
      //   );

      //   const createAsset: CreateAssets = {
      //     assetsKeys: [asset],
      //     ...(this.selectedNotableId && { notableId: this.selectedNotableId }),
      //   };

      //   await this.assetsService.addOne(createAsset);
      this.dialogRef.close();
      this.toastService.showSuccess('Assets updated');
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
