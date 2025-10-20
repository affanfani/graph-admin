import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { AssetType, BackgroundTextPosition } from '../../models/asset';
import { AssetResponseDto } from '../../services/assets.service';
import { ImageVideoOverlayService } from '../../services/overlay-video.service';
// import getBlobDuration from 'get-blob-duration';
import { FileMetadata } from '../../models/upload';
import { UploadService } from '../../services/upload.service';
import { FileUtils } from '../../utils/file.utils';

export interface FileDetails extends FileMetadata {
  file?: File;
  key?: string;
  dataUrl?: string | ArrayBuffer | SafeResourceUrl;
  extension?: string;
  type?: string;
  backgroundTextPosition?: BackgroundTextPosition;
}

export enum AcceptedMimeTypes {
  all = '*',
  imageAll = 'image/*',
  imageAccepted = 'image/*',
  imagePng = 'image/png',
  imageJpeg = 'image/jpeg',
  // videoAccepted = 'video/mp4, .mkv, .mov',
  videoAccepted = 'video/mp4',
  videoMp4 = '.mp4',
  videoMov = '.mov',
  videoMkv = '.mkv',
  // audioAccepted = 'audio/mpeg, audio/mp4, audio/x-wav, audio/ogg',
  audioAccepted = 'audio/mpeg',
  audioMpeg = 'audio/mpeg', // .mp3, .mp2
  audioMp4 = 'audio/mp4', // .m4a
  audioXWav = 'audio/x-wav', // .wav
  audioOgg = 'audio/ogg', // .ogg
}

@Component({
  selector: 'app-upload',
  templateUrl: './upload.component.html',
  styleUrls: ['./upload.component.scss'],
})
export class UploadComponent implements OnInit {
  @ViewChild('videoElement') videoElement: ElementRef<HTMLVideoElement>;

  @Input() message;
  @Input() supportMessage;

  // Accepted file mime types
  @Input() accept: string = AcceptedMimeTypes.all;

  // Shape of the drag-and-drop area
  @Input() shape: 'circle' | 'square' = 'square';

  // Programmatically added picture url
  @Input() dataUrl: string;

  // Programmatically added file type
  @Input() dataType: 'image' | 'audio' | 'video' | null;

  icons = {
    image: 'image.svg',
    audio: 'music.svg',
    video: 'video.svg',
  };

  // If resizing the image, specify the maximum size in px (eg. max width / height is 1500px)
  @Input() imageMaxDimension = 1500;

  // Compression ratio: 0 min - 1 max
  @Input() imageResizeCompressionQuality = 0.85;

  // Which mimetypes to resize if resize = true
  @Input() resizedMimetypes = ['image/jpg', 'image/jpeg', 'image/png'];

  // Should resize the file if it's an image or not
  @Input() resize = true;

  // Should show file details or not
  @Input() showActions = false;

  // Condense paddings
  @Input() condensed = false;

  // Show different upload photo experience
  @Input() showSmallUploadArea = true;

  // Default upload icon
  @Input() uploadIcon = 'image.svg';

  // User full name for displaying initials when empty dataUrl image
  @Input() userFullName: string;

  // Custom validation function that can be passed from parent components
  @Input() customValidator?: (file: File) => { isValid: boolean; errorMessage?: string };

  // emits when file upload is finished and when file is canceled
  // emits an object with two properties
  // file - File object
  // picture - uploaded picture buffer
  // when file is canceled, both properties of emitted object are null
  @Output() change: EventEmitter<FileDetails> = new EventEmitter();

  @Input() fileDetails: FileDetails; // Shown on the upload component
  @Input() hideFile = false;
  finalFileDetails: FileDetails; // Emitted to the parent component on change (includes resize metadata)

  isLoading = false;

  selectedFile: any;
  Math = Math;

  constructor(
    private sanitizer: DomSanitizer,
    private overlayVideoService: ImageVideoOverlayService,
    private cdr: ChangeDetectorRef
  ) {}

  get videoDuration() {
    const val = this.fileDetails?.duration ?? this.videoElement?.nativeElement?.duration ?? 0;
    return isNaN(val) ? 0 : val;
  }

  ngOnInit(): void {
    if (this.dataUrl) {
      setTimeout(() => {
        this.cdr.detectChanges();
      }, 3000);
    }
  }

  onFileSelected(event: File) {
    if (!event) return;

    // Run custom validation if provided
    if (this.customValidator) {
      const validationResult = this.customValidator(event);
      if (!validationResult.isValid) {
        // Don't process the file if validation fails
        return;
      }
    }

    // Some browsers may not populate File.type; infer from filename as fallback
    const inferredType = event.type || this.inferMimeTypeFromName(event.name);

    this.fileDetails = {
      file: event,
      filename: event.name,
      size: event.size,
      extension: /(?:\.([^.]+))?$/.exec(event.name)[0],
      type: inferredType,
    };

    this.finalFileDetails = { ...this.fileDetails };

    if (FileUtils.isImage(inferredType)) {
      this.isLoading = true;
      const reader = new FileReader();
      reader.onload = (e) => {
        this.onImageLoaded(reader.result);
      };
      reader.onabort = (e) => {
        this.isLoading = false;
      };
      reader.onerror = (e) => {
        this.isLoading = false;
      };
      reader.readAsDataURL(event);
    }

    if (FileUtils.isAudio(inferredType)) {
      const reader = new FileReader();
      this.isLoading = true;
      reader.onload = (e) => {
        this.onAudioLoaded(reader.result);
      };
      reader.onabort = (e) => {
        this.isLoading = false;
      };
      reader.onerror = (e) => {
        this.isLoading = false;
      };
      reader.readAsDataURL(event);
    }

    if (FileUtils.isVideo(inferredType)) {
      const reader = new FileReader();
      this.isLoading = true;
      reader.onload = (e) => {
        this.onVideoLoaded(reader.result);
      };
      reader.onabort = (e) => {
        this.isLoading = false;
      };
      reader.onerror = (e) => {
        this.isLoading = false;
      };
      reader.readAsDataURL(event);
    }
  }

  private inferMimeTypeFromName(filename: string): string {
    const ext = (filename.split('.').pop() || '').toLowerCase();
    switch (ext) {
      case 'jpg':
      case 'jpeg':
        return 'image/jpeg';
      case 'png':
        return 'image/png';
      case 'gif':
        return 'image/gif';
      case 'webp':
        return 'image/webp';
      case 'svg':
        return 'image/svg+xml';
      case 'mp4':
        return 'video/mp4';
      case 'mov':
        return 'video/quicktime';
      case 'mkv':
        return 'video/x-matroska';
      case 'mp3':
        return 'audio/mpeg';
      case 'm4a':
        return 'audio/mp4';
      case 'wav':
        return 'audio/x-wav';
      case 'ogg':
        return 'audio/ogg';
      default:
        return '';
    }
  }

  onCancel(event) {
    event.stopPropagation();
    event.preventDefault();
    this.fileDetails = null;
    this.finalFileDetails = null;
    this.dataUrl = null;
    // this.dataType = null;
    this.emitChanges();
    this.selectedFile = null;
  }

  onImageLoaded(result: any) {
    const file = this.fileDetails?.file;
    const mimeType = (this.fileDetails?.type || file?.type || '').toLowerCase();
    if (!mimeType.startsWith('image/')) {
      console.error('Unsupported file type');
      this.isLoading = false;
      return;
    }

    if (!this.resize || !this.resizedMimetypes.includes(mimeType)) {
      this.fileDetails.dataUrl = this.sanitizer.bypassSecurityTrustResourceUrl(result);
    }

    if (mimeType === 'image/svg+xml') {
      this.isLoading = false;
      this.emitChanges();
      return;
    }

    const img = new Image();
    img.addEventListener('load', async () => {
      this.fileDetails.width = img.width;
      this.fileDetails.height = img.height;
      this.finalFileDetails = { ...this.fileDetails };
      if (this.resize && this.resizedMimetypes.includes(file.type)) {
        const { imageUrl, newWidth, newHeight } = this.resizeImage(img);
        this.fileDetails.dataUrl = imageUrl;
        const resizedFile = await this.urltoFile(imageUrl, file.name, file.type);
        this.fileDetails.file = resizedFile;
        this.finalFileDetails.file = resizedFile;
        this.finalFileDetails.width = newWidth;
        this.finalFileDetails.height = newHeight;
        this.finalFileDetails.size = resizedFile.size;
      }
      this.isLoading = false;
      this.emitChanges();
    });
    img.src = URL.createObjectURL(file);
  }

  onAudioLoaded(result: any) {
    const file = this.fileDetails?.file;
    if (!file || !file.type.startsWith('audio/')) {
      console.error('Unsupported file type');
      this.isLoading = false;
      return;
    }

    // Some types of audio files have problems obtaining duration from the HTML Audio DOM.
    // That's an convenience method to patch Chromium bug when getting duration of HTML5 video or audio Blob.
    // this.fileDetails.duration = await getBlobDuration(result)

    const audio = new Audio();
    audio.addEventListener('loadeddata', async () => {
      this.fileDetails.dataUrl = this.sanitizer.bypassSecurityTrustResourceUrl(audio.src);
      this.fileDetails.duration = audio.duration;
      this.finalFileDetails = { ...this.fileDetails };
      this.isLoading = false;
      this.emitChanges();
    });
    audio.src = URL.createObjectURL(file);
  }

  onVideoLoaded(result: any) {
    const file = this.fileDetails?.file;
    if (!file || !file.type.startsWith('video/')) {
      console.error('Unsupported file type');
      this.isLoading = false;
      return;
    }

    const video = document.createElement('video');
    video.addEventListener('loadeddata', async () => {
      this.fileDetails.width = video.videoWidth;
      this.fileDetails.height = video.videoHeight;
      this.fileDetails.duration = video.duration;
      this.fileDetails.dataUrl = this.sanitizer.bypassSecurityTrustResourceUrl(video.src);
      this.finalFileDetails = { ...this.fileDetails };
      this.isLoading = false;
      this.emitChanges();
    });
    video.src = URL.createObjectURL(file);
  }

  urltoFile(url, filename, mimeType): Promise<File> {
    return fetch(url)
      .then((res) => res.arrayBuffer())
      .then((buf) => new File([buf], filename, { type: mimeType }));
  }

  resizeImage(image: HTMLImageElement, size: number = this.imageMaxDimension) {
    const imageWidth = image.naturalWidth;
    const imageHeight = image.naturalHeight;
    let newWidth;
    let newHeight;

    if (imageWidth < size && imageHeight < size) {
      newWidth = imageWidth;
      newHeight = imageHeight;
    } else if (imageWidth > imageHeight) {
      newWidth = size;
      newHeight = Math.floor((newWidth / imageWidth) * imageHeight);
    } else {
      newHeight = size;
      newWidth = Math.floor((newHeight / imageHeight) * imageWidth);
    }

    const canvas = document.createElement('canvas');
    canvas.width = newWidth;
    canvas.height = newHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0, newWidth, newHeight);

    const isPng = this.fileDetails.file.type === 'image/png';
    if (!isPng) {
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;
      for (var i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 255) {
          data[i] = 255 - data[i];
          data[i + 1] = 255 - data[i + 1];
          data[i + 2] = 255 - data[i + 2];
          data[i + 3] = 255 - data[i + 3];
        }
      }
      ctx.putImageData(imgData, 0, 0);
    }

    const imageUrl = canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg', this.imageResizeCompressionQuality);
    return { imageUrl, newWidth, newHeight };
  }

  emitChanges() {
    this.change.emit({
      file: this.finalFileDetails?.file ?? null,
      filename: this.finalFileDetails?.filename,
      height: this.finalFileDetails?.height,
      width: this.finalFileDetails?.width,
      size: this.finalFileDetails?.size,
      dataUrl: this.fileDetails?.dataUrl,
      type: this.finalFileDetails?.type,
      duration: this.finalFileDetails?.duration,
    });
  }

  isVideoFile() {
    return this.fileDetails?.type?.includes('video') || this?.dataType === 'video';
  }

  playVideo(e: MouseEvent) {
    e.stopPropagation();
    this.overlayVideoService.openOverlay(this.fileDetails?.dataUrl || (this.dataUrl as any), 'video');
  }
}
