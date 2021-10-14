import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChange, SimpleChanges } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
// import getBlobDuration from 'get-blob-duration';
import { UploadService } from '../../services/upload.service';

export interface FileDetails {
  file?: File;
  filename?: string;
  size?: number;
  isImage?: boolean;
  dataUrl?: string | ArrayBuffer | SafeResourceUrl;
  extension?: string;
  width?: number;
  height?: number;
  duration?: number;
}

@Component({
  selector: 'app-upload',
  templateUrl: './upload.component.html',
  styleUrls: ['./upload.component.scss'],
})
export class UploadComponent implements OnChanges {
  // Message to display below the drag-and-drop area
  @Input() message;

  // Accepted file mime types
  @Input() accept = '*';

  // Shape of the drag-and-drop area
  @Input() shape: 'circle' | 'square' = 'square';

  // Programmatically added picture url
  @Input() imageUrl: string;

  // Programmatically added file key
  @Input() uploadKey: string;

  // If resizing the image, specify the maximum size in px (eg. max width / height is 1500px)
  @Input() imageMaxDimension = 1500;

  // Compression ratio: 0 min - 1 max
  @Input() imageResizeCompressionQuality = 0.85;

  // Which mimetypes to resize if resize = true
  @Input() resizedMimetypes = ['image/jpg', 'image/jpeg', 'image/png'];

  // Should resize the file if it's an image or not
  @Input() resize = true;

  // Should show file details or not
  @Input() showInfo = true;

  // Condense paddings
  @Input() condensed = false;

  // emits when file upload is finished and when file is canceled
  // emits an object with two properties
  // file - File object
  // picture - uploaded picture buffer
  // when file is canceled, both properties of emitted object are null
  @Output() change: EventEmitter<FileDetails> = new EventEmitter();

  fileDetails: FileDetails; // Shown on the upload component
  finalFileDetails: FileDetails; // Emitted to the parent component on change (includes resize metadata)

  isLoading = false;

  constructor(private uploadService: UploadService, private sanitizer: DomSanitizer) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes.uploadKey && changes.uploadKey.previousValue !== changes.uploadKey.currentValue && this.uploadKey) {
      // Get upload from API to display metadata
      if (this.showInfo) {
        this.loadFileMetadataFromApi();
      }
    }
  }

  durationToString(duration: number) {
    const hours = Math.trunc(duration / 3600).toLocaleString('en-US', { minimumIntegerDigits: 2 });
    const minutes = Math.trunc((duration % 3600) / 60).toLocaleString('en-US', { minimumIntegerDigits: 2 });
    const seconds = Math.trunc(duration % 60).toLocaleString('en-US', { minimumIntegerDigits: 2 });
    if (duration / 3600 >= 1) {
      return `${hours}:${minutes}:${seconds}`;
    }
    return `${minutes}:${seconds}`;
  }

  async loadFileMetadataFromApi() {
    try {
      const upload = await this.uploadService.getUploadByKey(this.uploadKey);
      if (upload.metadata) {
        this.fileDetails = {
          ...upload.metadata,
          extension: upload.mimetype.split('/').pop(),
        };
      }
    } catch (error) {
      console.error(error);
    }
  }

  onFileSelected(event: File) {
    if (!event) return;

    this.fileDetails = {
      file: event,
      filename: event.name,
      size: event.size,
      isImage: event.type.startsWith('image'),
      extension: /(?:\.([^.]+))?$/.exec(event.name)[0],
    };

    this.finalFileDetails = { ...this.fileDetails };

    if (this.fileDetails.isImage) {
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

    if (event.type.startsWith('audio/')) {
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
  }

  onCancel(event) {
    event.stopPropagation();
    event.preventDefault();
    this.fileDetails = null;
    this.finalFileDetails = null;
    this.imageUrl = null;
    this.uploadKey = null;
    this.emitChanges();
  }

  onImageLoaded(result: any) {
    const file = this.fileDetails?.file;
    if (!file || !file.type.startsWith('image/')) {
      console.error('Unsupported file type');
      this.isLoading = false;
      return;
    }

    if (!this.resize || !this.resizedMimetypes.includes(file.type)) {
      this.fileDetails.dataUrl = this.sanitizer.bypassSecurityTrustResourceUrl(result);
    }

    if (file.type === 'image/svg+xml') {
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
        const { dataUrl, newWidth, newHeight } = this.resizeImage(img);
        this.fileDetails.dataUrl = dataUrl;
        const resizedFile = await this.urltoFile(dataUrl, file.name, file.type);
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
    this.fileDetails.dataUrl = this.sanitizer.bypassSecurityTrustResourceUrl(result);

    // Some types of audio files have problems obtaining duration from the HTML Audio DOM.
    // That's an convenience method to patch Chromium bug when getting duration of HTML5 video or audio Blob.
    // this.fileDetails.duration = await getBlobDuration(result)

    const audio = new Audio();
    audio.addEventListener('loadedmetadata', async () => {
      this.fileDetails.duration = audio.duration;
      this.finalFileDetails = { ...this.fileDetails };
      this.isLoading = false;
      this.emitChanges();
    });
    audio.src = URL.createObjectURL(file);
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

    const dataUrl = canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg', this.imageResizeCompressionQuality);
    return { dataUrl, newWidth, newHeight };
  }

  emitChanges() {
    this.change.emit({
      file: this.finalFileDetails?.file ?? null,
      filename: this.finalFileDetails?.filename,
      height: this.finalFileDetails?.height,
      width: this.finalFileDetails?.width,
      size: this.finalFileDetails?.size,
      dataUrl: this.fileDetails?.dataUrl,
      duration: this.finalFileDetails?.duration,
    });
  }
}
