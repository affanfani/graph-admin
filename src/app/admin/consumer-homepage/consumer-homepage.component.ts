import { Component, OnInit } from '@angular/core';
import { HttpResultsScope } from 'src/app/shared/components/select-http-input/select-http-input.component';
import { AcceptedMimeTypes, FileDetails } from 'src/app/shared/components/upload/upload.component';
import { ConsumerHomepage, HeroVideoItem, HeroPictureItem } from 'src/app/shared/models/consumer-homepage';
import { UploadScope } from 'src/app/shared/models/upload';
import { ConsumerHomepageService } from 'src/app/shared/services/consumer-homepage.service';
import { FileService } from 'src/app/shared/services/file.service';
import { ToastService } from 'src/app/shared/services/toast.service';
import { UploadService } from 'src/app/shared/services/upload.service';
import { ThemeService } from 'src/app/shared/services/theme.service';
import { FileUtils } from 'src/app/shared/utils/file.utils';

@Component({
  selector: 'app-consumer-homepage',
  templateUrl: './consumer-homepage.component.html',
  styleUrls: ['./consumer-homepage.component.scss'],
})
export class ConsumerHomepageComponent implements OnInit {
  data: ConsumerHomepage;
  // Arrays to manage multiple hero files (videos or images)
  heroFilesDesktop: FileDetails[] = [];
  heroFilesMobile: FileDetails[] = [];
  authenticMobileFile: FileDetails;
  authenticPictureFile: FileDetails;
  HttpResultsScope = HttpResultsScope;

  // File type controls
  desktopFileType: 'video' | 'image' = 'video';
  mobileFileType: 'video' | 'image' = 'video';

  imageMimetypes = AcceptedMimeTypes.imageAccepted;
  videoMimetypes = AcceptedMimeTypes.videoAccepted;
  error: any;
  isLoading = false;

  // Tab management
  selectedTab = 0;
  tabs = [
    { label: 'Notable', icon: 'person' },
    { label: 'Authenticity', icon: 'verified' },
    { label: 'Hero Videos', icon: 'videocam' },
    { label: 'Themes', icon: 'palette' }
  ];

  // Theme management
  currentTheme: any = null;
  isThemeLoading = false;
  isThemeSaving = false;
  availableThemes = [
    { name: 'Son of Anarchy', value: 'sonofanarchy' as const, description: 'Blood theme based on the season Son of Anarchy' },
    { name: 'Standard', value: 'standard' as const, description: 'Classic dark theme' }
  ];

  constructor(
    private service: ConsumerHomepageService,
    private uploadService: UploadService,
    private toastService: ToastService,
    private fileService: FileService,
    private themeService: ThemeService
  ) {}

  ngOnInit(): void {
    this.loadData();
    this.loadCurrentTheme();
  }

  async loadData() {
    try {
      this.error = null;
      this.isLoading = true;
      this.heroFilesDesktop = [];
      this.heroFilesMobile = [];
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
      
      // Initialize empty arrays if not present
      if (!this.data.heroPicturesDesktop) {
        this.data.heroPicturesDesktop = [];
      }
      if (!this.data.heroPicturesMobile) {
        this.data.heroPicturesMobile = [];
      }
      
      // Load desktop files - check if there are hero images or videos
      if (this.data.heroPicturesDesktop && this.data.heroPicturesDesktop.length > 0) {
        // If there are hero images, set desktop to image mode
        this.desktopFileType = 'image';
        this.heroFilesDesktop = this.data.heroPicturesDesktop.map(picture => ({
          dataUrl: picture.heroPictureUrl || '',
        }));
      } else if (this.data.heroVideosDesktop && this.data.heroVideosDesktop.length > 0) {
        // If there are videos, set desktop to video mode
        this.desktopFileType = 'video';
        this.heroFilesDesktop = this.data.heroVideosDesktop.map(video => ({
          dataUrl: video.heroVideoUrl || '',
        }));
      } else {
        // Default to video mode with no files
        this.desktopFileType = 'video';
        this.heroFilesDesktop = [];
      }
      
      // Load mobile files - check if there are mobile images or videos
      if (this.data.heroPicturesMobile && this.data.heroPicturesMobile.length > 0) {
        // If there are mobile images, set mobile to image mode
        this.mobileFileType = 'image';
        this.heroFilesMobile = this.data.heroPicturesMobile.map(picture => ({
          dataUrl: picture.heroPictureUrl || '',
        }));
      } else if (this.data.heroVideosMobile && this.data.heroVideosMobile.length > 0) {
        // If there are mobile videos, set mobile to video mode
        this.mobileFileType = 'video';
        this.heroFilesMobile = this.data.heroVideosMobile.map(video => ({
          dataUrl: video.heroVideoUrl || '',
        }));
      } else {
        // Default to video mode with no files
        this.mobileFileType = 'video';
        this.heroFilesMobile = [];
      }
      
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

  setDesktopFileType(type: 'video' | 'image') {
    if (this.desktopFileType !== type) {
      this.desktopFileType = type;
      // Clear existing files when switching types
      this.heroFilesDesktop = [];
      this.data.heroVideosDesktop = [];
      this.toastService.show(`Switched to ${type} uploads for desktop`);
    }
  }

  setMobileFileType(type: 'video' | 'image') {
    if (this.mobileFileType !== type) {
      this.mobileFileType = type;
      // Clear existing files when switching types
      this.heroFilesMobile = [];
      this.data.heroVideosMobile = [];
      this.toastService.show(`Switched to ${type} uploads for mobile`);
    }
  }

  getFileTypeValidator(fileType: 'video' | 'image') {
    return (file: File) => {
      if (fileType === 'video' && !FileUtils.isVideo(file.type)) {
        return { 
          isValid: false, 
          errorMessage: 'Please upload a video file (.mp4). This section only accepts videos.' 
        };
      }
      if (fileType === 'image' && !FileUtils.isImage(file.type)) {
        return { 
          isValid: false, 
          errorMessage: 'Please upload an image file (JPEG, PNG). This section only accepts images.' 
        };
      }
      return { isValid: true };
    };
  }

  addDesktopFile() {
    // Both images and videos now support multiple files
    this.heroFilesDesktop.push(null);
    if (this.desktopFileType === 'video') {
      if (!this.data.heroVideosDesktop) {
        this.data.heroVideosDesktop = [];
      }
      this.data.heroVideosDesktop.push({});
    } else {
      if (!this.data.heroPicturesDesktop) {
        this.data.heroPicturesDesktop = [];
      }
      this.data.heroPicturesDesktop.push({});
    }
  }

  addMobileFile() {
    // Both images and videos now support multiple files
    this.heroFilesMobile.push(null);
    if (this.mobileFileType === 'video') {
      if (!this.data.heroVideosMobile) {
        this.data.heroVideosMobile = [];
      }
      this.data.heroVideosMobile.push({});
    } else {
      if (!this.data.heroPicturesMobile) {
        this.data.heroPicturesMobile = [];
      }
      this.data.heroPicturesMobile.push({});
    }
  }

  removeDesktopFile(index: number) {
    this.heroFilesDesktop.splice(index, 1);
    if (this.desktopFileType === 'video') {
      this.data.heroVideosDesktop.splice(index, 1);
    } else {
      this.data.heroPicturesDesktop.splice(index, 1);
    }
  }

  removeMobileFile(index: number) {
    this.heroFilesMobile.splice(index, 1);
    if (this.mobileFileType === 'video') {
      this.data.heroVideosMobile.splice(index, 1);
    } else {
      this.data.heroPicturesMobile.splice(index, 1);
    }
  }

  handleChangeDesktopFile(event: any, index: number) {
    if (event && event.file != null) {
      this.heroFilesDesktop[index] = event;
      return;
    }
    if (event && event.hasOwnProperty('filename') && event.filename == undefined) {
      this.heroFilesDesktop[index] = null;
    }
  }

  handleChangeMobileFile(event: any, index: number) {
    if (event && event.file != null) {
      this.heroFilesMobile[index] = event;
      return;
    }
    if (event && event.hasOwnProperty('filename') && event.filename == undefined) {
      this.heroFilesMobile[index] = null;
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

      // Clear unused media arrays based on selected file type to prevent stale data
      if (this.desktopFileType === 'image') {
        // If desktop is set to image mode, clear video arrays
        changes.heroVideosDesktop = [];
      } else {
        // If desktop is set to video mode, clear image arrays
        changes.heroPicturesDesktop = [];
      }

      if (this.mobileFileType === 'image') {
        // If mobile is set to image mode, clear video arrays
        changes.heroVideosMobile = [];
      } else {
        // If mobile is set to video mode, clear image arrays
        changes.heroPicturesMobile = [];
      }

      // Handle desktop files
      if (this.desktopFileType === 'image') {
        // For images, use the heroPicturesDesktop array (multiple images supported)
        changes.heroPicturesDesktop = [];
        for (let i = 0; i < this.heroFilesDesktop.length; i++) {
          const file = this.heroFilesDesktop[i];
          const existingFile = this.data.heroPicturesDesktop?.[i];
          
          if (file && file.file) {
            // New image uploaded
            const upload = await this.uploadService.uploadFile({
              scope: UploadScope.homepageHeroPicture,
              file: file.file,
              name: 'image',
              metadata: {
                filename: file.filename,
                height: file.height,
                width: file.width,
                size: file.size,
              },
            });
            
            changes.heroPicturesDesktop.push({
              heroPictureKey: upload.key,
            });
          } else if (existingFile && existingFile.heroPictureKey) {
            // Keep existing image
            changes.heroPicturesDesktop.push({
              heroPictureKey: existingFile.heroPictureKey,
            });
          }
        }
      } else {
        // For videos, use the heroVideosDesktop array
        for (let i = 0; i < this.heroFilesDesktop.length; i++) {
          const file = this.heroFilesDesktop[i];
          const existingFile = this.data.heroVideosDesktop[i];
          
          if (file && file.file) {
            // New video uploaded
            const upload = await this.uploadService.uploadFile({
              scope: UploadScope.homepageHeroVideo,
              file: file.file,
              name: 'video',
              metadata: {
                filename: file.filename,
                height: file.height,
                width: file.width,
                size: file.size,
              },
            });

            // Generate thumbnail for videos
            const {
              blob: thumbnailBlob,
              width: videoThumbnailWidth,
              height: videoThumbnailHeight,
            } = await this.fileService.getVideoThumbnail(file.file);
            const videoThumbnailFile = new File([thumbnailBlob], `thumbnail for ${file.filename}`, {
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
              heroVideoKey: upload.key,
              heroVideoThumbnailKey: videoThumbnailUpload.key,
            });
          } else if (existingFile && existingFile.heroVideoKey) {
            // Keep existing video
            changes.heroVideosDesktop.push({
              heroVideoKey: existingFile.heroVideoKey,
              heroVideoThumbnailKey: existingFile.heroVideoThumbnailKey,
            });
          }
        }
      }

      // Handle mobile files
      if (this.mobileFileType === 'image') {
        // For mobile images, use the heroPicturesMobile array (multiple images supported)
        changes.heroPicturesMobile = [];
        for (let i = 0; i < this.heroFilesMobile.length; i++) {
          const file = this.heroFilesMobile[i];
          const existingFile = this.data.heroPicturesMobile?.[i];
          
          if (file && file.file) {
            // New image uploaded
            const upload = await this.uploadService.uploadFile({
              scope: UploadScope.homepageHeroPicture,
              file: file.file,
              name: 'mobile-image',
              metadata: {
                filename: file.filename,
                height: file.height,
                width: file.width,
                size: file.size,
              },
            });
            
            changes.heroPicturesMobile.push({
              heroPictureKey: upload.key,
            });
          } else if (existingFile && existingFile.heroPictureKey) {
            // Keep existing image
            changes.heroPicturesMobile.push({
              heroPictureKey: existingFile.heroPictureKey,
            });
          }
        }
      } else {
        // For mobile videos, use the heroVideosMobile array
        for (let i = 0; i < this.heroFilesMobile.length; i++) {
          const file = this.heroFilesMobile[i];
          const existingFile = this.data.heroVideosMobile[i];
          
          if (file && file.file) {
            // New video uploaded
            const upload = await this.uploadService.uploadFile({
              scope: UploadScope.homepageHeroVideoMobile,
              file: file.file,
              name: 'video',
              metadata: {
                filename: file.filename,
                height: file.height,
                width: file.width,
                size: file.size,
              },
            });

            // Generate thumbnail for videos
            const {
              blob: thumbnailBlob,
              width: videoThumbnailWidth,
              height: videoThumbnailHeight,
            } = await this.fileService.getVideoThumbnail(file.file);
            const videoThumbnailFile = new File([thumbnailBlob], `thumbnail for ${file.filename}`, {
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
              heroVideoKey: upload.key,
              heroVideoThumbnailKey: videoThumbnailUpload.key,
            });
          } else if (existingFile && existingFile.heroVideoKey) {
            // Keep existing video
            changes.heroVideosMobile.push({
              heroVideoKey: existingFile.heroVideoKey,
              heroVideoThumbnailKey: existingFile.heroVideoThumbnailKey,
            });
          }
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

  // Tab management methods
  selectTab(index: number) {
    this.selectedTab = index;
  }

  // Theme management methods
  async loadCurrentTheme(): Promise<void> {
    try {
      this.isThemeLoading = true;
      const response = await this.themeService.getCurrentTheme();
      this.currentTheme = {
        name: this.availableThemes.find(t => t.value === response.siteTheme)?.name || response.siteTheme,
        value: response.siteTheme as 'sonofanarchy' | 'standard',
        isActive: true
      };
    } catch (error) {
      this.toastService.showError('Failed to load current theme');
      console.error('Error loading current theme:', error);
    } finally {
      this.isThemeLoading = false;
    }
  }

  async switchTheme(themeValue: 'sonofanarchy' | 'standard'): Promise<void> {
    try {
      this.isThemeSaving = true;
      const response = await this.themeService.setActiveTheme(themeValue);
      
      this.currentTheme = {
        name: this.availableThemes.find(t => t.value === response.siteTheme)?.name || response.siteTheme,
        value: response.siteTheme as 'sonofanarchy' | 'standard',
        isActive: true
      };
      
      this.toastService.showSuccess(`Theme switched to ${this.currentTheme.name}`);
    } catch (error) {
      this.toastService.showError('Failed to switch theme');
      console.error('Error switching theme:', error);
    } finally {
      this.isThemeSaving = false;
    }
  }

  isThemeActive(themeValue: string): boolean {
    return this.currentTheme?.value === themeValue;
  }
}
