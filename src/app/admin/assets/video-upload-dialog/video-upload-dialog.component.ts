import { HttpErrorResponse } from '@angular/common/http';
import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { HttpResultsScope } from 'src/app/shared/components/select-http-input/select-http-input.component';
import { AcceptedMimeTypes, FileDetails } from 'src/app/shared/components/upload/upload.component';
import { AssetType, BackgroundTextPosition, CreateAssetsDto } from 'src/app/shared/models/asset';
import { NotableAsset } from 'src/app/shared/models/notable';
import { UploadScope } from 'src/app/shared/models/upload';
import { AssetsService } from 'src/app/shared/services/assets.service';
import { FileService } from 'src/app/shared/services/file.service';
import { ToastService } from 'src/app/shared/services/toast.service';
import { UploadService } from 'src/app/shared/services/upload.service';
import { StringUtils } from 'src/app/shared/utils/string.utils';

export interface VideoUploadDialogData {
  assetType: AssetType;
}

@Component({
  selector: 'app-video-upload-dialog',
  templateUrl: './video-upload-dialog.component.html',
  styleUrls: ['./video-upload-dialog.component.scss'],
})
export class VideoUploadDialogComponent implements OnInit {
  title: string;

  oldAssetTitle: string;
  assetTitle: string;

  videoFile: FileDetails;

  AssetType = AssetType;
  HttpResultsScope = HttpResultsScope;
  BackgroundTextPosition = BackgroundTextPosition;
  AcceptedMimeTypes = AcceptedMimeTypes;

  error: any;
  isLoading = false;

  constructor(
    public dialogRef: MatDialogRef<VideoUploadDialogComponent>,
    private uploadService: UploadService,
    private assetsService: AssetsService,
    private fileService: FileService,
    private toastService: ToastService,
    @Inject(MAT_DIALOG_DATA) public data: VideoUploadDialogData
  ) {}

  ngOnInit() {
    switch (this.data.assetType) {
      case AssetType.backgroundIntroVideo:
        this.title = 'Upload intro video';
        break;
      case AssetType.backgroundOutroVideo:
        this.title = 'Upload outro video';
        break;
      default:
        break;
    }
  }

  cancel() {
    this.dialogRef.close();
  }

  getTitleFromFilename(filename: string) {
    return StringUtils.textHumanize(filename?.split('.')?.slice(0, -1)?.join(' ')?.replace(/-/g, ' ') ?? '');
  }

  setFile(event: FileDetails) {
    if (event && event.file != null) {
      if (!this.assetTitle || this.assetTitle == this.oldAssetTitle) {
        this.oldAssetTitle = this.getTitleFromFilename(event.filename);
        this.assetTitle = this.getTitleFromFilename(event.filename);
      }
      this.videoFile = event;
      return;
    }
    if (event && event.hasOwnProperty('filename') && event.filename == undefined) {
      this.videoFile = null;
    }
  }

  async upload() {
    this.isLoading = true;

    try {
      const asset: NotableAsset = {
        name: this.assetTitle,
        type: this.data.assetType,
      };

      const uploadAssetFile = await this.uploadService.uploadFile({
        name: this.videoFile.filename,
        scope:
          this.data.assetType === AssetType.backgroundIntroVideo
            ? UploadScope.assetIntroVideo
            : UploadScope.assetOutroVideo,
        file: this.videoFile.file,
        metadata: {
          filename: this.videoFile.filename,
          size: this.videoFile.size,
          duration: this.videoFile.duration,
          height: this.videoFile.height,
          width: this.videoFile.width,
        },
      });

      const {
        blob: thumbnailBlob,
        width: thumbnailWidth,
        height: thumbnailHeight,
      } = await this.fileService.getVideoThumbnail(this.videoFile.file);
      const thumbnailFile = new File([thumbnailBlob], `thumbnail_${this.videoFile.filename}`, { type: 'image/jpeg' });
      const uploadThumbnailFile = await this.uploadService.uploadFile({
        name: thumbnailFile.name,
        scope:
          this.data.assetType === AssetType.backgroundIntroVideo
            ? UploadScope.assetIntroVideoThumbnail
            : UploadScope.assetOutroVideoThumbnail,
        file: thumbnailFile,
        metadata: {
          filename: thumbnailFile.name,
          size: thumbnailFile.size,
          width: thumbnailWidth,
          height: thumbnailHeight,
        },
      });

      asset.key = uploadAssetFile.key;
      asset.thumbnailKey = uploadThumbnailFile.key;
      asset.width = this.videoFile.width;
      asset.height = this.videoFile.height;

      const createAsset: CreateAssetsDto = {
        assets: [asset],
      };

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
        this.error = 'Your upload exceeds the maximum allowed size of 300 MB';
        return;
      }

      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }
}
