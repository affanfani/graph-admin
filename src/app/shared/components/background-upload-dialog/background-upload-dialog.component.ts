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
import { UploadScope } from 'src/app/shared/models/upload';
import { AssetResponseDto, AssetsService } from 'src/app/shared/services/assets.service';
import { FileService } from 'src/app/shared/services/file.service';
import { ToastService } from 'src/app/shared/services/toast.service';
import { UploadService } from 'src/app/shared/services/upload.service';
import { StringUtils } from 'src/app/shared/utils/string.utils';
import { FileUtils } from 'src/app/shared/utils/file.utils';
import { IntroOutroPickerAsset } from '../background-intro-outro-picker-dialog/background-intro-outro-picker-dialog.component';
import { AuthService } from '../../services/auth.service';
import { AdminType } from '../../models/admin';

export interface BackgroundUploadDialogData {
  mode?: 'add' | 'edit';
  notableId?: string;
  notable?: Notable;
  isAlreadyAssignedNotable?: boolean;
  asset?: AssetResponseDto;
}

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
        (asset) => asset.status === AssetStatus.SHOWING
      ) as unknown as IntroOutroPickerAsset[];
      this.outroAssets = resp[1].data.filter(
        (asset) => asset.status === AssetStatus.SHOWING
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
      !this.selectedNotableId ||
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
      (this.backgroundType === BackgroundType.STATIC && !this.staticImage && !this.asset?.backgroundStaticImageKey)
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

  // Custom validator functions for different upload sections
  getStaticImageValidator = (file: File) => {
    if (!FileUtils.isImage(file.type)) {
      this.toastService.showError('Static background main image only accepts image files (JPEG, PNG). Please upload an image file instead.');
      return { isValid: false, errorMessage: 'Invalid file type' };
    }
    return { isValid: true };
  };

  getDynamicVideoValidator = (file: File) => {
    if (!FileUtils.isVideo(file.type)) {
      this.toastService.showError('Dynamic background section only accepts video files (.mp4). Please upload a video file instead.');
      return { isValid: false, errorMessage: 'Invalid file type' };
    }
    return { isValid: true };
  };

  getIntroOutroVideoValidator = (file: File) => {
    if (!FileUtils.isVideo(file.type)) {
      this.toastService.showError('Intro and outro sections only accept video files (.mp4). Please upload a video file instead.');
      return { isValid: false, errorMessage: 'Invalid file type' };
    }
    return { isValid: true };
  };

  setFile(
    event: FileDetails,
    property: 'uploadedIntroVideo' | 'loopingVideo' | 'uploadedOutroVideo' | 'staticImage' | 'mainVideo'
  ) {
    // If this is the normal file upload flow with FileDetails
    if (event && event.file != null) {
      // Validate file type based on the upload section and property
      const fileType = event.file.type;
      
      // Check for dynamic section - should only accept videos
      if (this.backgroundType === BackgroundType.DYNAMIC_LEGACY && 
          (property === 'mainVideo' || property === 'loopingVideo')) {
        if (!FileUtils.isVideo(fileType)) {
          this.toastService.showError('Dynamic background section only accepts video files (.mp4). Please upload a video file instead.');
          // Clear the invalid file immediately
          this[property] = null;
          // Force Angular change detection to update the UI
          setTimeout(() => {
            this[property] = null;
          }, 0);
          return;
        }
      }
      
      // Check for static section main image - should only accept images
      if (this.backgroundType === BackgroundType.STATIC && property === 'staticImage') {
        if (!FileUtils.isImage(fileType)) {
          this.toastService.showError('Static background main image only accepts image files (JPEG, PNG). Please upload an image file instead.');
          // Clear the invalid file immediately
          this[property] = null;
          // Force Angular change detection to update the UI
          setTimeout(() => {
            this[property] = null;
          }, 0);
          return;
        }
      }
      
      // Check for intro/outro videos - should only accept videos
      if ((property === 'uploadedIntroVideo' || property === 'uploadedOutroVideo') && 
          !FileUtils.isVideo(fileType)) {
        this.toastService.showError('Intro and outro sections only accept video files (.mp4). Please upload a video file instead.');
        // Clear the invalid file immediately
        this[property] = null;
        // Force Angular change detection to update the UI
        setTimeout(() => {
          this[property] = null;
        }, 0);
        return;
      }

      if (!this.assetTitle || this.assetTitle == this.oldAssetTitle) {
        this.oldAssetTitle = this.getTitleFromFilename(event.filename);
        this.assetTitle = this.getTitleFromFilename(event.filename);
      }
      
      this[property] = event;
      return;
    }

    // If this is a file removal event (filename is undefined)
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
      console.log("mainVideo", this.mainVideo);
      return;
    }

    // This handles the case where event might be a raw DOM event or other format
    console.log('setFile', event, property);

    const newEvent = event as any;
    const inputElement = newEvent.target as HTMLInputElement;
    const file = inputElement.files?.[0];

    if (file) {
      // Validate file type at the raw file level as well
      const fileType = file.type;
      
      // Check for dynamic section - should only accept videos
      if (this.backgroundType === BackgroundType.DYNAMIC_LEGACY && 
          (property === 'mainVideo' || property === 'loopingVideo')) {
        if (!FileUtils.isVideo(fileType)) {
          this.toastService.showError('Dynamic background section only accepts video files (.mp4). Please upload a video file instead.');
          // Reset the input
          inputElement.value = '';
          return;
        }
      }
      
      // Check for static section main image - should only accept images
      if (this.backgroundType === BackgroundType.STATIC && property === 'staticImage') {
        if (!FileUtils.isImage(fileType)) {
          this.toastService.showError('Static background main image only accepts image files (JPEG, PNG). Please upload an image file instead.');
          // Reset the input
          inputElement.value = '';
          return;
        }
      }
      
      // Check for intro/outro videos - should only accept videos
      if ((property === 'uploadedIntroVideo' || property === 'uploadedOutroVideo') && 
          !FileUtils.isVideo(fileType)) {
        this.toastService.showError('Intro and outro sections only accept video files (.mp4). Please upload a video file instead.');
        // Reset the input
        inputElement.value = '';
        return;
      }

      const reader = new FileReader();
  
      reader.onload = () => {
        const videoElement = document.createElement('video');
        videoElement.src = reader.result as string;
  
        // Style it so it's not visible but still rendered
        Object.assign(videoElement.style, {
          all: 'initial',
          position: 'absolute',
          left: '-9999px',
          top: '-9999px',
          visibility: 'hidden',
          width: 'auto',
          height: 'auto',
          maxWidth: 'none',
          maxHeight: 'none',
          padding: '0',
          margin: '0',
          border: '0',
          objectFit: 'contain',
        });
        document.body.appendChild(videoElement);
  
        videoElement.onloadedmetadata = () => {
          // Give it a moment to apply rotation/render
          setTimeout(() => {
            const rect = videoElement.getBoundingClientRect();
  
            console.log('✅ True display size (after rotation):');
            console.log('videoWidth:', videoElement.videoWidth); // Intrinsic
            console.log('videoHeight:', videoElement.videoHeight); // Intrinsic
            console.log('bounding box width:', rect.width); // Rendered
            console.log('bounding box height:', rect.height); // Rendered
  
            videoElement.remove();
          }, 100);
        };
      };
      reader.readAsDataURL(file);
    }
  }

  private async uploadImage({
    item,
    scope,
    thumbnailScope,
  }: {
    item: FileDetails;
    scope: UploadScope;
    thumbnailScope: UploadScope;
  }) {
    const upload = await this.uploadService.uploadFile({
      name: item.filename,
      scope,
      file: item.file,
      metadata: {
        filename: item.filename,
        size: item.size,
        height: item.height,
        width: item.width,
      },
    });

    const {
      blob: thumbnailBlob,
      width: thumbnailWidth,
      height: thumbnailHeight,
    } = await this.fileService.getImageThumbnail(item.file);
    const thumbnailFile = new File([thumbnailBlob], `thumbnail for ${item.filename}`, { type: 'image/jpeg' });

    const thumbnailUpload = await this.uploadService.uploadFile({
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

    return { upload, thumbnailUpload };
  }

  private async uploadVideo({
    item,
    scope,
    thumbnailScope,
  }: {
    item: FileDetails;
    scope: UploadScope;
    thumbnailScope: UploadScope;
  }) {
    const upload = await this.uploadService.uploadFile({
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
    });

    const {
      blob: thumbnailBlob,
      width: thumbnailWidth,
      height: thumbnailHeight,
    } = await this.fileService.getVideoThumbnail(item.file);
    const thumbnailFile = new File([thumbnailBlob], `thumbnail for ${item.filename}`, { type: 'image/jpeg' });

    const thumbnailUpload = await this.uploadService.uploadFile({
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

    return { upload, thumbnailUpload };
  }

  private async uploadMainVideo(): Promise<Partial<NotableAsset>> {
    const { upload, thumbnailUpload } = await this.uploadVideo({
      item: this.mainVideo,
      scope: UploadScope.assetBackgroundVideoIntro,
      thumbnailScope: UploadScope.assetBackgroundVideoIntroThumbnail,
    });

    return {
      backgroundIntroKey: upload.key,
      backgroundIntroThumbnailKey: thumbnailUpload.key,
      backgroundIntroName: this.mainVideo.filename,
      width: this.mainVideo.width,
      height: this.mainVideo.height,
    };
  }

  private async uploadLoopingVideo(): Promise<Partial<NotableAsset>> {
    const { upload, thumbnailUpload } = await this.uploadVideo({
      item: this.loopingVideo,
      scope: UploadScope.assetBackgroundVideoLoop,
      thumbnailScope: UploadScope.assetBackgroundVideoLoopThumbnail,
    });

    return {
      backgroundLoopKey: upload.key,
      backgroundLoopThumbnailKey: thumbnailUpload.key,
      backgroundLoopName: this.loopingVideo.filename,
    };
  }

  private async uploadIntroVideo(): Promise<Partial<NotableAsset>> {
    const { upload, thumbnailUpload } = await this.uploadVideo({
      item: this.uploadedIntroVideo,
      scope: UploadScope.assetBackgroundVideoIntro,
      thumbnailScope: UploadScope.assetBackgroundVideoIntroThumbnail,
    });

    return {
      backgroundIntroKey: upload.key,
      backgroundIntroThumbnailKey: thumbnailUpload.key,
      backgroundIntroName: this.uploadedIntroVideo.filename,
    };
  }

  private async uploadOutroVideo(): Promise<Partial<NotableAsset>> {
    const { upload, thumbnailUpload } = await this.uploadVideo({
      item: this.uploadedOutroVideo,
      scope: UploadScope.assetBackgroundVideoOutro,
      thumbnailScope: UploadScope.assetBackgroundVideoOutroThumbnail,
    });

    return {
      backgroundOutroKey: upload.key,
      backgroundOutroThumbnailKey: thumbnailUpload.key,
      backgroundOutroName: this.uploadedOutroVideo.filename,
    };
  }

  private async uploadStaticImage(): Promise<Partial<NotableAsset>> {
    const { upload, thumbnailUpload } = await this.uploadImage({
      item: this.staticImage,
      scope: UploadScope.assetBackgroundStaticImage,
      thumbnailScope: UploadScope.assetBackgroundStaticImageThumbnail,
    });

    return {
      backgroundStaticImageKey: upload.key,
      backgroundStaticImageThumbnailKey: thumbnailUpload.key,
      backgroundStaticImageName: this.staticImage.filename,
      width: this.staticImage.width,
      height: this.staticImage.height,
    };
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
          const mainVideoAssetDetails = await this.uploadMainVideo();
          asset = {
            ...asset,
            ...mainVideoAssetDetails,
          };
        }

        // Selected looping video from computer (else it's from edit mode)
        if (this.loopingVideo) {
          const loopingVideoAssetDetails = await this.uploadLoopingVideo();
          asset = {
            ...asset,
            ...loopingVideoAssetDetails,
          };
        }
      } else if (this.backgroundType === BackgroundType.STATIC) {
        delete asset.backgroundLoopKey;
        delete asset.backgroundLoopThumbnailKey;
        delete asset.backgroundLoopName;

        // Is custom intro and has selected intro video from computer (else it's from edit mode)
        if (this.isCustomIntro && this.uploadedIntroVideo) {
          const introVideoAssetDetails = await this.uploadIntroVideo();
          asset = {
            ...asset,
            ...introVideoAssetDetails,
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
          const staticImageAssetDetails = await this.uploadStaticImage();
          asset = {
            ...asset,
            ...staticImageAssetDetails,
          };
        }
      }

      // Is custom outro and has selected outro video from computer (else it's from edit mode)
      if (this.isCustomOutro && this.uploadedOutroVideo) {
        const outroVideoAssetDetails = await this.uploadOutroVideo();
        asset = {
          ...asset,
          ...outroVideoAssetDetails,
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

      if (this.mode === 'edit') {
        const updateAsset: UpdateAssetsDto = {
          asset,
          notableId: this.selectedNotableId,
        };
        await this.assetsService.updateAsset(updateAsset.asset._id, updateAsset);
        this.toastService.showSuccess('Background updated');
      } else {
        const createAsset: CreateAssetsDto = {
          assets: [asset],
          ...(this.selectedNotableId && { notableId: this.selectedNotableId }),
        };
        await this.assetsService.addOne(createAsset);
        this.toastService.showSuccess('Background added');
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
