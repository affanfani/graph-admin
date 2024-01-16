import { HttpErrorResponse } from '@angular/common/http';
import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { HttpResultsScope } from 'src/app/shared/components/select-http-input/select-http-input.component';
import { AcceptedMimeTypes, FileDetails } from 'src/app/shared/components/upload/upload.component';
import {
  Asset,
  AssetStatus,
  AssetTab,
  AssetType,
  BackgroundTextPosition,
  BackgroundType,
  CreateAssetsDto,
  UpdateAssetsDto,
} from 'src/app/shared/models/asset';
import { Notable, NotableAsset } from 'src/app/shared/models/notable';
import { UploadRequest, UploadScope } from 'src/app/shared/models/upload';
import { AssetResponseDto, AssetsService } from 'src/app/shared/services/assets.service';
import { FileService } from 'src/app/shared/services/file.service';
import { ToastService } from 'src/app/shared/services/toast.service';
import { UploadService } from 'src/app/shared/services/upload.service';
import { StringUtils } from 'src/app/shared/utils/string.utils';
import {
  IntroOutroPickerAsset,
} from '../background-intro-outro-picker-dialog/background-intro-outro-picker-dialog.component';
import { AuthService } from '../../services/auth.service';
import { AdminType } from '../../models/admin';
import { DomSanitizer } from '@angular/platform-browser';

export interface BackgroundUploadDialogData {
  mode?: 'add' | 'edit';
  notableId?: string;
  notable?: Notable;
  isAlreadyAssignedNotable?: boolean;
  asset?: AssetResponseDto;
  returnObjectWithoutUploading?: boolean;
}

export interface UploadFileData {
  item: FileDetails;
  scope: UploadScope;
  thumbnailScope: UploadScope;
}

export interface AssetDataToUpload {
  asset: Partial<NotableAsset>,
  thumbnailBlob?: any,
  staticImage?: AssetUploadData,
  mainVideo?: AssetUploadData,
  loopingVideo?: AssetUploadData,
  uploadedIntroVideo?: AssetUploadData,
  uploadedOutroVideo?: AssetUploadData,
}

export interface AssetUploadData {
  uploadFileData: UploadRequest,
  uploadThumbnailData: UploadRequest,
  extraData: any
}

const VALID_VIDEO_BG_RESOLUTIONS = [
  [1920, 1080],
  [2532, 1170],
];
const validResolutionsString = '1920x1080px or 2532x1170px';

@Component({
  selector: 'app-background-upload-dialog',
  templateUrl: './background-upload-dialog.component.html',
  styleUrls: ['./background-upload-dialog.component.scss'],
})
export class BackgroundUploadDialogComponent implements OnInit {
  oldAssetTitle: string;
  assetTitle: string;

  selectedNotableId: string;
  asset?: AssetResponseDto;
  returnObjectWithoutUploading = false;
  objectToUploadAtTheEnd: AssetDataToUpload = { asset: {} };

  mainVideo: FileDetails;
  loopingVideo: FileDetails;
  staticImage: FileDetails;

  uploadedIntroVideo: FileDetails;
  uploadedOutroVideo: FileDetails;

  libraryIntroVideo: IntroOutroPickerAsset;
  libraryOutroVideo: IntroOutroPickerAsset;

  isCustomIntro = false;
  isCustomOutro = false;

  backgroundType: BackgroundType = BackgroundType.DYNAMIC_LEGACY;
  backgroundTextPosition = BackgroundTextPosition.LEFT;
  backgroundIntroDurationSeconds = 6;

  AcceptedMimeTypes = AcceptedMimeTypes;
  AssetType = AssetType;
  HttpResultsScope = HttpResultsScope;
  BackgroundTextPosition = BackgroundTextPosition;
  BackgroundType = BackgroundType;
  AdminType = AdminType;

  adminType: AdminType;
  mode: 'add' | 'edit' = 'add';
  supportMessage = `Supported resolutions: ${validResolutionsString}`;

  introAssets: IntroOutroPickerAsset[];
  outroAssets: IntroOutroPickerAsset[];

  error: any;
  isLoading = false;

  constructor(
    public dialogRef: MatDialogRef<BackgroundUploadDialogComponent>,
    private authService: AuthService,
    private uploadService: UploadService,
    private assetsService: AssetsService,
    private fileService: FileService,
    private toastService: ToastService,
    @Inject(MAT_DIALOG_DATA) public data: BackgroundUploadDialogData
  ) {
    this.adminType = this.authService.user.type;
    this.returnObjectWithoutUploading = this.data?.returnObjectWithoutUploading ?? false;

    if (this.adminType !== AdminType.SUPERADMIN) {
      this.backgroundType = BackgroundType.STATIC;
    }

    if (this.data?.notable?._id) {
      this.selectedNotableId = this.data.notable._id;
    }

    this.mode = this.data.mode ?? 'add';

    if (this.mode === 'edit') {
      this.selectedNotableId = this.data.notableId;
      this.asset = { ...this.data.asset };
      this.assetTitle = this.asset.name;
      this.backgroundTextPosition = this.asset.backgroundTextPosition;
      this.backgroundIntroDurationSeconds = this.asset.backgroundIntroDurationSeconds;
      this.backgroundType = this.asset.backgroundType || BackgroundType.DYNAMIC_LEGACY;
    }
  }

  async ngOnInit() {
    try {
      this.isLoading = true;
      const resp = await Promise.all([
        this.assetsService.getAll({
          start: 0,
          length: 9999,
          assetType: AssetType.backgroundIntroVideo,
          assetTab: AssetTab.GENERAL,
        }),
        this.assetsService.getAll({
          start: 0,
          length: 9999,
          assetType: AssetType.backgroundOutroVideo,
          assetTab: AssetTab.GENERAL,
        }),
      ]);

      this.introAssets = resp[0].data.filter(
        (asset) => asset.status === AssetStatus.SHOWING,
      ) as unknown as IntroOutroPickerAsset[];
      this.outroAssets = resp[1].data.filter(
        (asset) => asset.status === AssetStatus.SHOWING,
      ) as unknown as IntroOutroPickerAsset[];

      if (this.mode === 'edit') {
        if (this.asset.backgroundType === BackgroundType.STATIC) {
          const foundIntroAsset = this.introAssets.find((asset) => asset.key === this.asset.backgroundIntroKey);
          this.isCustomIntro = !foundIntroAsset;
          if (foundIntroAsset) {
            this.libraryIntroVideo = foundIntroAsset;
          }
        }
        const foundOutroAsset = this.outroAssets.find((asset) => asset.key === this.asset.backgroundOutroKey);
        this.isCustomOutro = !foundOutroAsset;
        if (foundOutroAsset) {
          this.libraryOutroVideo = foundOutroAsset;
        }
      }
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }

  get isUploadDisabled() {
    return (
      // No notable selected
      (!this.returnObjectWithoutUploading && !this.selectedNotableId) ||
      // No title
      !this.assetTitle ||
      // No intro duration
      !this.backgroundIntroDurationSeconds ||
      // Intro duration is less than 1 second
      this.backgroundIntroDurationSeconds < 1 ||
      // No intro custom video (uploaded or from asset)
      (this.isCustomIntro && !this.uploadedIntroVideo && !this.asset?.backgroundIntroKey) ||
      // No intro lbrary video
      (!this.isCustomIntro && !this.libraryIntroVideo) ||
      // No outro custom video (uploaded or from asset)
      (this.isCustomOutro && !this.uploadedOutroVideo && !this.asset?.backgroundOutroKey) ||
      // No outro lbrary video
      (!this.isCustomOutro && !this.libraryOutroVideo) ||
      // Dynamic legacy background and no main video (uploaded or from asset)
      (this.backgroundType === BackgroundType.DYNAMIC_LEGACY && !this.mainVideo && !this.asset?.backgroundIntroKey) ||
      // Dynamic legacy background and no looping video (uploaded or from asset)
      (this.backgroundType === BackgroundType.DYNAMIC_LEGACY && !this.loopingVideo && !this.asset?.backgroundLoopKey) ||
      // Static background and no image (uploaded or from asset)
      (this.backgroundType === BackgroundType.STATIC && !this.staticImage && !this.asset?.backgroundStaticImageKey) ||
      // Videos are not the same size
      !this.areVideosSameSize
    );
  }

  get areVideosSameSize() {
    let files: (FileDetails | IntroOutroPickerAsset)[] = [];
    if (this.backgroundType === BackgroundType.DYNAMIC_LEGACY) {
      files = [
        this.mainVideo,
        this.loopingVideo,
        this.isCustomOutro ? this.uploadedOutroVideo : this.libraryOutroVideo,
      ];
    } else if (this.backgroundType === BackgroundType.STATIC) {
      files = [
        this.isCustomIntro ? this.uploadedIntroVideo : this.libraryIntroVideo,
        this.staticImage,
        this.isCustomOutro ? this.uploadedOutroVideo : this.libraryOutroVideo,
      ];
    }

    const sizes = files.filter((file) => !!file).map((file) => [file.width, file.height]);

    for (let i = 0; i < sizes.length - 1; i++) {
      if (sizes[i][0] !== sizes[i + 1][0] || sizes[i][1] !== sizes[i + 1][1]) {
        return false;
      }
    }

    return true;
  }

  cancel() {
    this.dialogRef.close();
  }

  getTitleFromFilename(filename: string) {
    return StringUtils.textHumanize(filename?.split('.')?.slice(0, -1)?.join(' ')?.replace(/-/g, ' ') ?? '');
  }

  setFile(
    event: FileDetails,
    property: 'uploadedIntroVideo' | 'loopingVideo' | 'uploadedOutroVideo' | 'staticImage' | 'mainVideo',
  ) {
    if (event && event.file != null) {
      if (!this.assetTitle || this.assetTitle == this.oldAssetTitle) {
        this.oldAssetTitle = this.getTitleFromFilename(event.filename);
        this.assetTitle = this.getTitleFromFilename(event.filename);
      }

      if (VALID_VIDEO_BG_RESOLUTIONS.some(([width, height]) => event.width === width && event.height === height)) {
        this[property] = event;
      } else {
        let error;
        if (property === 'staticImage') {
          error = `Image dimensions are not supported. Valid resolutions are: ${validResolutionsString}`;
        } else {
          error = `Video resolution is not supported. Valid resolutions are: ${validResolutionsString}`;
        }

        this.toastService.showError(error);
        setTimeout(() => {
          this[property] = null;
        });
      }
      return;
    }

    if (event && event.hasOwnProperty('filename') && event.filename == undefined) {
      this[property] = null;
      if (this.mode === 'edit') {
        switch (property) {
          case 'uploadedIntroVideo':
          case 'mainVideo':
            delete this.asset.backgroundIntroKey;
            break;
          case 'loopingVideo':
            delete this.asset.backgroundLoopKey;
            break;
          case 'uploadedOutroVideo':
            delete this.asset.backgroundOutroKey;
            break;
          case 'staticImage':
            delete this.asset.backgroundStaticImageKey;
            break;
        }
      }
    }
  }


  private async generateUploadImageData({ item, scope, thumbnailScope }: UploadFileData) {
    const uploadFileData = {
      name: item.filename,
      scope,
      file: item.file,
      metadata: {
        filename: item.filename,
        size: item.size,
        height: item.height,
        width: item.width,
      },
    };
    const {
      blob: thumbnailBlob,
      width: thumbnailWidth,
      height: thumbnailHeight,
    } = await this.fileService.getImageThumbnail(item.file);
    const thumbnailFile = new File([thumbnailBlob], `thumbnail for ${item.filename}`, { type: 'image/jpeg' });

    const uploadThumbnailData = {
      name: thumbnailFile.name,
      scope: thumbnailScope,
      file: thumbnailFile,
      metadata: {
        filename: thumbnailFile.name,
        size: thumbnailFile.size,
        width: thumbnailWidth,
        height: thumbnailHeight,
      },
    };
    return { uploadFileData, uploadThumbnailData, thumbnailBlob };
  }

  private async generateUploadVideoData({ item, scope, thumbnailScope }: UploadFileData): Promise<{
    uploadFileData: UploadRequest,
    uploadThumbnailData: UploadRequest
  }> {
    const uploadFileData: UploadRequest = {
      name: item.filename,
      scope,
      file: item.file,
      metadata: {
        filename: item.filename,
        size: item.size,
        duration: item.duration,
        height: item.height,
        width: item.width,
      },
    };
    const {
      blob: thumbnailBlob,
      width: thumbnailWidth,
      height: thumbnailHeight,
    } = await this.fileService.getVideoThumbnail(item.file);
    const thumbnailFile = new File([thumbnailBlob], `thumbnail for ${item.filename}`, { type: 'image/jpeg' });

    const uploadThumbnailData: UploadRequest = {
      name: thumbnailFile.name,
      scope: thumbnailScope,
      file: thumbnailFile,
      metadata: {
        filename: thumbnailFile.name,
        size: thumbnailFile.size,
        width: thumbnailWidth,
        height: thumbnailHeight,
      },
    };
    return { uploadFileData, uploadThumbnailData };
  }


  async submit() {
    this.isLoading = true;

    try {
      let asset: NotableAsset = this.mode === 'edit' ? this.asset : {};

      asset = {
        ...asset,
        name: this.assetTitle,
        type: AssetType.backgroundVideo,
        backgroundIntroDurationSeconds: this.backgroundIntroDurationSeconds,
        backgroundTextPosition: this.backgroundTextPosition,
        backgroundType: this.backgroundType,
      };

      if (this.backgroundType === BackgroundType.DYNAMIC_LEGACY) {
        delete asset.backgroundStaticImageKey;
        delete asset.backgroundStaticImageThumbnailKey;
        delete asset.backgroundStaticImageName;

        // Selected main video from computer (else it's from edit mode)
        if (this.mainVideo) {
          this.objectToUploadAtTheEnd.mainVideo = {
            ...await this.generateUploadVideoData(
              {
                item: this.mainVideo,
                scope: UploadScope.assetBackgroundVideoIntro,
                thumbnailScope: UploadScope.assetBackgroundVideoIntroThumbnail,
              },
            ),
            extraData: {
              backgroundIntroName: this.mainVideo.filename,
              width: this.mainVideo.width,
              height: this.mainVideo.height,
            },
          };
          this.objectToUploadAtTheEnd.thumbnailBlob = this.mainVideo.dataUrl;
        }

        // Selected looping video from computer (else it's from edit mode)
        if (this.loopingVideo) {
          this.objectToUploadAtTheEnd.loopingVideo = {
            ...await this.generateUploadVideoData(
              {
                item: this.loopingVideo,
                scope: UploadScope.assetBackgroundVideoLoop,
                thumbnailScope: UploadScope.assetBackgroundVideoLoopThumbnail,
              },
            ),
            extraData: {
              backgroundLoopName: this.loopingVideo.filename,
            },
          };
        }
      } else if (this.backgroundType === BackgroundType.STATIC) {
        delete asset.backgroundLoopKey;
        delete asset.backgroundLoopThumbnailKey;
        delete asset.backgroundLoopName;

        // Is custom intro and has selected intro video from computer (else it's from edit mode)
        if (this.isCustomIntro && this.uploadedIntroVideo) {
          this.objectToUploadAtTheEnd.uploadedIntroVideo = {
            ...await this.generateUploadVideoData(
              {
                item: this.uploadedIntroVideo,
                scope: UploadScope.assetBackgroundVideoIntro,
                thumbnailScope: UploadScope.assetBackgroundVideoIntroThumbnail,
              },
            ),
            extraData: {
              backgroundIntroName: this.uploadedIntroVideo.filename,
            },
          };
        }

        if (!this.isCustomIntro) {
          asset = {
            ...asset,
            backgroundIntroKey: this.libraryIntroVideo.key,
            backgroundIntroThumbnailKey: this.libraryIntroVideo.thumbnailKey,
            backgroundIntroName: this.libraryIntroVideo.name,
          };
        }

        // Selected static image from computer (else it's from edit mode)
        if (this.staticImage) {
          const { uploadFileData, uploadThumbnailData, thumbnailBlob } = await this.generateUploadImageData(
            {
              item: this.staticImage,
              scope: UploadScope.assetBackgroundStaticImage,
              thumbnailScope: UploadScope.assetBackgroundStaticImageThumbnail,
            },
          );
          this.objectToUploadAtTheEnd.staticImage = {
            uploadFileData,
            uploadThumbnailData,
            extraData: {
              backgroundStaticImageName: this.staticImage.filename,
              width: this.staticImage.width,
              height: this.staticImage.height,
            },
          };
          this.objectToUploadAtTheEnd.thumbnailBlob = this.staticImage.dataUrl;
        }
      }

      // Is custom outro and has selected outro video from computer (else it's from edit mode)
      if (this.isCustomOutro && this.uploadedOutroVideo) {
        this.objectToUploadAtTheEnd.uploadedOutroVideo = {
          ...await this.generateUploadVideoData(
            {
              item: this.uploadedOutroVideo,
              scope: UploadScope.assetBackgroundVideoOutro,
              thumbnailScope: UploadScope.assetBackgroundVideoOutroThumbnail,
            },
          ),
          extraData: {
            backgroundOutroName: this.uploadedOutroVideo.filename,
          },
        };
      }

      if (!this.isCustomOutro) {
        asset = {
          ...asset,
          backgroundOutroKey: this.libraryOutroVideo.key,
          backgroundOutroThumbnailKey: this.libraryOutroVideo.thumbnailKey,
          backgroundOutroName: this.libraryOutroVideo.name,
        };
      }
      this.objectToUploadAtTheEnd.asset = asset;


      if (this.mode === 'edit') {
        const assetWithNewUploads = await this.uploadService.uploadBackgroundVideoFilesFromObject(this.objectToUploadAtTheEnd);
        const updateAsset: UpdateAssetsDto = {
          asset: assetWithNewUploads,
          notableId: this.selectedNotableId,
        };
        const updatedObject = await this.assetsService.updateAsset(updateAsset.asset._id, updateAsset);
        this.toastService.showSuccess('Background updated');
      } else {
        if (this.returnObjectWithoutUploading) {
          return this.dialogRef.close(this.objectToUploadAtTheEnd);
        } else {
          const updatedAsset = await this.uploadService.uploadBackgroundVideoFilesFromObject(this.objectToUploadAtTheEnd);
          const createAsset: CreateAssetsDto = {
            assets: [updatedAsset],
            ...(this.selectedNotableId && { notableId: this.selectedNotableId }),
          };
          // TODO: the output should be a single element, not an array
          await this.assetsService.addOne(createAsset);
          this.toastService.showSuccess('Background added');
        }

      }

      this.dialogRef.close(true);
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
