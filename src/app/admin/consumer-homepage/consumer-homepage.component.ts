import { Component, OnInit } from '@angular/core';
import { HttpResultsScope } from 'src/app/shared/components/select-http-input/select-http-input.component';
import { AcceptedMimeTypes, FileDetails } from 'src/app/shared/components/upload/upload.component';
import { ConsumerHomepage, HeroVideoItem } from 'src/app/shared/models/consumer-homepage';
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
  // Arrays to manage multiple hero videos
  heroVideosDesktopFiles: FileDetails[] = [];
  heroVideosMobileFiles: FileDetails[] = [];
  authenticMobileFile: FileDetails;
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
      this.heroVideosDesktopFiles = [];
      this.heroVideosMobileFiles = [];
      this.authenticMobileFile = null;
      this.authenticPictureFile = null;
      this.data = await this.service.getHomepage();
      
      // Initialize empty arrays if not present
      if (!this.data.heroVideosDesktop) {
        this.data.heroVideosDesktop = [];
      }
      if (!this.data.heroVideosMobile) {
        this.data.heroVideosMobile = [];
      }
      
      // Load desktop videos
      this.heroVideosDesktopFiles = this.data.heroVideosDesktop.map(video => ({
        dataUrl: video.heroVideoUrl || '',
      }));
      
      // Load mobile videos
      this.heroVideosMobileFiles = this.data.heroVideosMobile.map(video => ({
        dataUrl: video.heroVideoUrl || '',
      }));
      
      if (this.data?.authenticMobileUrl) {
        this.authenticMobileFile = {
          dataUrl: this.data.authenticMobileUrl,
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

  addDesktopVideo() {
    this.heroVideosDesktopFiles.push(null);
    if (!this.data.heroVideosDesktop) {
      this.data.heroVideosDesktop = [];
    }
    this.data.heroVideosDesktop.push({});
  }

  addMobileVideo() {
    this.heroVideosMobileFiles.push(null);
    if (!this.data.heroVideosMobile) {
      this.data.heroVideosMobile = [];
    }
    this.data.heroVideosMobile.push({});
  }

  removeDesktopVideo(index: number) {
    this.heroVideosDesktopFiles.splice(index, 1);
    this.data.heroVideosDesktop.splice(index, 1);
  }

  removeMobileVideo(index: number) {
    this.heroVideosMobileFiles.splice(index, 1);
    this.data.heroVideosMobile.splice(index, 1);
  }

  handleChangeDesktopVideo(event: any, index: number) {
    if (event && event.file != null) {
      this.heroVideosDesktopFiles[index] = event;
      return;
    }
    if (event && event.hasOwnProperty('filename') && event.filename == undefined) {
      this.heroVideosDesktopFiles[index] = null;
    }
  }

  handleChangeMobileVideo(event: any, index: number) {
    if (event && event.file != null) {
      this.heroVideosMobileFiles[index] = event;
      return;
    }
    if (event && event.hasOwnProperty('filename') && event.filename == undefined) {
      this.heroVideosMobileFiles[index] = null;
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

  handleChangeAuthenticMobile(event) {
    if (event && event.file != null) {
      this.authenticMobileFile = event;
      return;
    }
    if (event && event.hasOwnProperty('filename') && event.filename == undefined) {
      this.authenticMobileFile = null;
    }
  }

  async saveChanges() {
    try {
      this.error = null;
      this.isLoading = true;

      const changes: Partial<ConsumerHomepage> = {
        featuredNotableIds: [...this.data.featuredNotableIds].filter((v) => !!v),
        heroNotableId: this.data.heroNotableId,
        heroVideosDesktop: [],
        heroVideosMobile: [],
      };

      // Process desktop videos
      for (let i = 0; i < this.heroVideosDesktopFiles.length; i++) {
        const videoFile = this.heroVideosDesktopFiles[i];
        const existingVideo = this.data.heroVideosDesktop[i];
        
        if (videoFile && videoFile.file) {
          // New video uploaded
          const videoUpload = await this.uploadService.uploadFile({
            scope: UploadScope.homepageHeroVideo,
            file: videoFile.file,
            name: 'video',
            metadata: {
              filename: videoFile.filename,
              height: videoFile.height,
              width: videoFile.width,
              size: videoFile.size,
            },
          });

          const {
            blob: thumbnailBlob,
            width: videoThumbnailWidth,
            height: videoThumbnailHeight,
          } = await this.fileService.getVideoThumbnail(videoFile.file);
          const videoThumbnailFile = new File([thumbnailBlob], `thumbnail for ${videoFile.filename}`, {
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

          changes.heroVideosDesktop.push({
            heroVideoKey: videoUpload.key,
            heroVideoThumbnailKey: videoThumbnailUpload.key,
          });
        } else if (existingVideo && existingVideo.heroVideoKey) {
          // Keep existing video
          changes.heroVideosDesktop.push({
            heroVideoKey: existingVideo.heroVideoKey,
            heroVideoThumbnailKey: existingVideo.heroVideoThumbnailKey,
          });
        }
      }

      // Process mobile videos
      for (let i = 0; i < this.heroVideosMobileFiles.length; i++) {
        const videoFile = this.heroVideosMobileFiles[i];
        const existingVideo = this.data.heroVideosMobile[i];
        
        if (videoFile && videoFile.file) {
          // New video uploaded
          const videoUpload = await this.uploadService.uploadFile({
            scope: UploadScope.homepageHeroVideoMobile,
            file: videoFile.file,
            name: 'video',
            metadata: {
              filename: videoFile.filename,
              height: videoFile.height,
              width: videoFile.width,
              size: videoFile.size,
            },
          });

          const {
            blob: thumbnailBlob,
            width: videoThumbnailWidth,
            height: videoThumbnailHeight,
          } = await this.fileService.getVideoThumbnail(videoFile.file);
          const videoThumbnailFile = new File([thumbnailBlob], `thumbnail for ${videoFile.filename}`, {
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

          changes.heroVideosMobile.push({
            heroVideoKey: videoUpload.key,
            heroVideoThumbnailKey: videoThumbnailUpload.key,
          });
        } else if (existingVideo && existingVideo.heroVideoKey) {
          // Keep existing video
          changes.heroVideosMobile.push({
            heroVideoKey: existingVideo.heroVideoKey,
            heroVideoThumbnailKey: existingVideo.heroVideoThumbnailKey,
          });
        }
      }

      if (this.authenticMobileFile && this.authenticMobileFile.dataUrl !== this.data.authenticMobileUrl) {
        const upload = await this.uploadService.uploadFile({
          scope: UploadScope.homepageAuthenticMobile,
          file: this.authenticMobileFile.file,
          name: 'mobile-authentic-picture',
          metadata: {
            filename: this.authenticMobileFile.filename,
            height: this.authenticMobileFile.height,
            width: this.authenticMobileFile.width,
            size: this.authenticMobileFile.size,
          },
        });
        changes.authenticMobileKey = upload.key;
      } else if (!this.authenticMobileFile && this.data.authenticMobileUrl) {
        // Handle delete: clear the keys when file is removed
        changes.authenticMobileKey = '';
        changes.authenticMobileUrl = '';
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
      } else if (!this.authenticPictureFile && this.data.authenticUrl) {
        // Handle delete: clear the keys when file is removed
        changes.authenticKey = '';
        changes.authenticUrl = '';
        changes.authenticUrlPlaceholderBase64 = '';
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
