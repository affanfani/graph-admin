import { Component, OnInit } from '@angular/core';
import { HttpResultsScope } from 'src/app/shared/components/select-http-input/select-http-input.component';
import { AcceptedMimeTypes, FileDetails } from 'src/app/shared/components/upload/upload.component';
import { ConsumerHomepage } from 'src/app/shared/models/consumer-homepage';
import { UploadScope } from 'src/app/shared/models/upload';
import { ConsumerHomepageService } from 'src/app/shared/services/consumer-homepage.service';
import { FileService } from 'src/app/shared/services/file.service';
import { ToastService } from 'src/app/shared/services/toast.service';
import { UploadService } from 'src/app/shared/services/upload.service';

@Component({
  selector: 'app-consumer-homepage',
  templateUrl: './consumer-homepage.component.html',
  styleUrls: ['./consumer-homepage.component.scss'],
})
export class ConsumerHomepageComponent implements OnInit {
  data: ConsumerHomepage;
  heroVideoFile: FileDetails; // Desktop video (keeping original name)
  heroVideoMobileFile: FileDetails;
  authenticPictureFile: FileDetails;
  HttpResultsScope = HttpResultsScope;

  imageMimetypes = AcceptedMimeTypes.imageAccepted;
  videoMimetypes = AcceptedMimeTypes.videoAccepted;
  error: any;
  isLoading = false;

  constructor(
    private service: ConsumerHomepageService,
    private uploadService: UploadService,
    private toastService: ToastService,
    private fileService: FileService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  async loadData() {
    try {
      this.error = null;
      this.isLoading = true;
      this.heroVideoFile = null; // Desktop video (keeping original name)
      this.heroVideoMobileFile = null;
      this.authenticPictureFile = null;
      this.data = await this.service.getHomepage();
      if (this.data?.heroVideoUrl) {
        this.heroVideoFile = {
          dataUrl: this.data.heroVideoUrl,
        };
      }
      if (this.data?.heroVideoMobileUrl) {
        this.heroVideoMobileFile = {
          dataUrl: this.data.heroVideoMobileUrl,
        };
      }
      if (this.data?.authenticUrl) {
        this.authenticPictureFile = {
          dataUrl: this.data.authenticUrl,
        };
      }
      this.data.featuredNotableIds = new Array(5).fill(undefined).map((_, i) => this.data.featuredNotableIds[i]);
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }

  handleChangeHeroVideo(event) {
    if (event && event.file != null) {
      this.heroVideoFile = event;
      return;
    }
    if (event && event.hasOwnProperty('filename') && event.filename == undefined) {
      this.heroVideoFile = null;
    }
  }

  handleChangeHeroVideoMobile(event) {
    if (event && event.file != null) {
      this.heroVideoMobileFile = event;
      return;
    }
    if (event && event.hasOwnProperty('filename') && event.filename == undefined) {
      this.heroVideoMobileFile = null;
    }
  }

  handleChangeAuthenticPicture(event) {
    if (event && event.file != null) {
      this.authenticPictureFile = event;
      return;
    }
    if (event && event.hasOwnProperty('filename') && event.filename == undefined) {
      this.authenticPictureFile = null;
    }
  }

  async saveChanges() {
    try {
      this.error = null;
      this.isLoading = true;

      const changes: Partial<ConsumerHomepage> = {
        featuredNotableIds: [...this.data.featuredNotableIds].filter((v) => !!v),
        heroNotableId: this.data.heroNotableId,
      };

      if (this.heroVideoFile && this.heroVideoFile.dataUrl !== this.data.heroVideoUrl) {
        const videoUpload = await this.uploadService.uploadFile({
          scope: UploadScope.homepageHeroVideo,
          file: this.heroVideoFile.file,
          name: 'video',
          metadata: {
            filename: this.heroVideoFile.filename,
            height: this.heroVideoFile.height,
            width: this.heroVideoFile.width,
            size: this.heroVideoFile.size,
          },
        });
        changes.heroVideoKey = videoUpload.key;

        const {
          blob: thumbnailBlob,
          width: videoThumbnailWidth,
          height: videoThumbnailHeight,
        } = await this.fileService.getVideoThumbnail(this.heroVideoFile.file);
        const videoThumbnailFile = new File([thumbnailBlob], `thumbnail for ${this.heroVideoFile.filename}`, {
          type: 'image/jpeg',
        });
        const videoThumbnailUpload = await this.uploadService.uploadFile({
          scope: UploadScope.homepageHeroVideoThumbnail,
          file: videoThumbnailFile,
          name: videoThumbnailFile.name,
          metadata: {
            filename: videoThumbnailFile.name,
            height: videoThumbnailHeight,
            width: videoThumbnailWidth,
            size: videoThumbnailFile.size,
          },
        });
        changes.heroVideoThumbnailKey = videoThumbnailUpload.key;
      }

      if (this.heroVideoMobileFile && this.heroVideoMobileFile.dataUrl !== this.data.heroVideoMobileUrl) {
        const videoUpload = await this.uploadService.uploadFile({
          scope: UploadScope.homepageHeroVideoMobile,
          file: this.heroVideoMobileFile.file,
          name: 'video',
          metadata: {
            filename: this.heroVideoMobileFile.filename,
            height: this.heroVideoMobileFile.height,
            width: this.heroVideoMobileFile.width,
            size: this.heroVideoMobileFile.size,
          },
        });
        changes.heroVideoMobileKey = videoUpload.key;

        const {
          blob: thumbnailBlob,
          width: videoThumbnailWidth,
          height: videoThumbnailHeight,
        } = await this.fileService.getVideoThumbnail(this.heroVideoMobileFile.file);
        const videoThumbnailFile = new File([thumbnailBlob], `thumbnail for ${this.heroVideoMobileFile.filename}`, {
          type: 'image/jpeg',
        });
        const videoThumbnailUpload = await this.uploadService.uploadFile({
          scope: UploadScope.homepageHeroVideoMobileThumbnail,
          file: videoThumbnailFile,
          name: videoThumbnailFile.name,
          metadata: {
            filename: videoThumbnailFile.name,
            height: videoThumbnailHeight,
            width: videoThumbnailWidth,
            size: videoThumbnailFile.size,
          },
        });
        changes.heroVideoMobileThumbnailKey = videoThumbnailUpload.key;
      }

      if (this.authenticPictureFile && this.authenticPictureFile.dataUrl !== this.data.authenticUrl) {
        const upload = await this.uploadService.uploadFile({
          scope: UploadScope.homepageAuthenticPicture,
          file: this.authenticPictureFile.file,
          name: 'picture',
          metadata: {
            filename: this.authenticPictureFile.filename,
            height: this.authenticPictureFile.height,
            width: this.authenticPictureFile.width,
            size: this.authenticPictureFile.size,
          },
        });
        changes.authenticKey = upload.key;
      }

      await this.service.updateHomepage(changes);
      await this.loadData();
      this.toastService.showSuccess('Your changes have been saved!');
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }
}
