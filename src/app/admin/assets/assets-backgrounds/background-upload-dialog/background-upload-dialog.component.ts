import { HttpErrorResponse } from '@angular/common/http';
import { Component, Inject, OnInit } from '@angular/core';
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
import { AssetsService } from 'src/app/shared/services/assets.service';
import { FileService } from 'src/app/shared/services/file.service';
import { ToastService } from 'src/app/shared/services/toast.service';
import { UploadService } from 'src/app/shared/services/upload.service';
import { StringUtils } from 'src/app/shared/utils/string.utils';

@Component({
  selector: 'app-background-upload-dialog',
  templateUrl: './background-upload-dialog.component.html',
  styleUrls: ['./background-upload-dialog.component.scss'],
})
export class BackgroundUploadDialogComponent implements OnInit {
  title: string;
  assetTitle: string;
  selectedNotableId: string;
  introVideo: FileDetails;
  loopingVideo: FileDetails;
  outroVideo: FileDetails;
  backgroundTextPosition = BackgroundTextPosition.LEFT;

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
    if (this.data?.user?._id) {
      this.selectedNotableId = this.data.user._id;
    }
  }

  ngOnInit() {
    if (this.data.isReassign) {
      this.title = 'Move to...';
      return;
    }

    switch (this.data.assetType) {
      case AssetType.audio:
        this.title =
          this.data.isGeneral && !this.data.user ? 'Upload general soundtracks' : 'Upload custom soundtracks';
        break;
      case AssetType.backgroundVideo:
        this.title = 'Upload background videos';
        break;
      case AssetType.brush:
        this.title = 'Upload brush assets';
        break;

      default:
        break;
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

  async upload() {
    this.isLoading = true;

    try {
      const asset: NotableAsset = {
        name: this.assetTitle,
        type: AssetType.backgroundVideo,
        backgroundTextPosition: this.backgroundTextPosition,
      };

      console.log('this.introVideo :>> ', this.introVideo);
      await Promise.all(
        (
          [
            [
              this.introVideo,
              UploadScope.assetBackgroundVideoIntro,
              'backgroundIntroKey',
              UploadScope.assetBackgroundVideoIntroThumbnail,
              'backgroundIntroThumbnailKey',
              this.introVideo?.filename || 'Intro Video',
            ],
            [
              this.loopingVideo,
              UploadScope.assetBackgroundVideoLoop,
              'backgroundLoopKey',
              UploadScope.assetBackgroundVideoLoopThumbnail,
              'backgroundLoopThumbnailKey',
              this.loopingVideo?.filename || 'Looping Video',
            ],
            [
              this.outroVideo,
              UploadScope.assetBackgroundVideoOutro,
              'backgroundOutroKey',
              UploadScope.assetBackgroundVideoOutroThumbnail,
              'backgroundOutroThumbnailKey',
              this.outroVideo?.filename || 'Outro Video',
            ],
          ] as const
        ).map(async ([item, videoScope, videoKey, thumbnailScope, thumbnailKey]) => {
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

          const thumbnailBlob = (await this.fileService.getVideoThumbnail(item.file)) as Blob;
          const thumbnailFile = new File([thumbnailBlob], `thumbnail for ${item.filename}`, { type: 'image/jpeg' });
          const uploadThumbnailFile = await this.uploadService.uploadFile({
            name: thumbnailFile.name,
            scope: thumbnailScope,
            file: thumbnailFile,
            metadata: {
              filename: thumbnailFile.name,
              size: thumbnailFile.size,
            },
          });

          asset[videoKey] = uploadAssetFile.key;
          asset[thumbnailKey] = uploadThumbnailFile.key;
        })
      );

      const createAsset: CreateAssets = {
        assetsKeys: [asset],
        ...(this.selectedNotableId && { notableId: this.selectedNotableId }),
      };

      console.log('asset :>> ', asset);
      await this.assetsService.addOne(createAsset);
      this.dialogRef.close();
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

  async reassignItems() {
    try {
      this.isLoading = true;
      const reassignAssets: ReassignAssets = {
        assetsKeys: this.data.partialAssets,
        ...(this.selectedNotableId && { notableId: this.selectedNotableId }),
      };
      await this.assetsService.updateManyData(reassignAssets);
      this.dialogRef.close(true);
      this.toastService.showSuccess('Assets updated');
    } catch (error) {
      this.toastService.showError(error);
    } finally {
      this.isLoading = false;
    }
  }
}
