import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FileDetails } from 'src/app/shared/components/upload/upload.component';
import { Notable } from 'src/app/shared/models/notable';
import { UploadRequest, UploadScope } from 'src/app/shared/models/upload';
import { NotableService } from 'src/app/shared/services/notable.service';
import { UploadService } from 'src/app/shared/services/upload.service';

@Component({
  selector: 'app-upload-modal',
  templateUrl: './upload-modal.component.html',
  styleUrls: ['./upload-modal.component.scss']
})
export class UploadModalComponent {
  @Input() isOpen = false;
  @Output() closeModal = new EventEmitter<void>();
  @Output() fileUploaded = new EventEmitter<FileDetails>();
  @Input() notable: Notable;

  selectedFile: FileDetails | null = null;
  showUploadButton = false;

  constructor(private uploadService: UploadService) {}  // ✅ FIXED

  onBackdropClick(event: Event) {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }

  close() {
    this.isOpen = false;
    this.selectedFile = null;
    this.showUploadButton = false;
    this.closeModal.emit();
  }

  onFileChange(fileDetails: FileDetails) {
    console.log("file details received:", fileDetails);
    
    if (fileDetails && fileDetails.file) {
      this.selectedFile = fileDetails;
      this.showUploadButton = true;
      console.log("Valid file selected:", this.selectedFile);
    } else {
      this.selectedFile = null;
      this.showUploadButton = false;
      console.log("No valid file selected or file is null");
    }
  }

//   uploadFile() {
//     if (this.selectedFile && this.selectedFile.file) {
//       console.log("Uploading file:", this.selectedFile);
//       this.fileUploaded.emit(this.selectedFile);
//       this.close();
//     } else {
//       console.error("No file to upload");
//     }
//   }

  removeFile() {
    this.selectedFile = null;
    this.showUploadButton = false;
  }

  // Add this method to properly format file size
  formatFileSize(bytes: number): string {
    if (!bytes || bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

async uploadFileButton() {
  if (!this.selectedFile || !this.selectedFile.file) {
    console.error('No file selected for upload.');
    return;
  }

  console.log(this.notable._id)
  const metadata = {
    filename: this.selectedFile.filename,
    size: this.selectedFile.size,
    width: this.selectedFile.width,
    height: this.selectedFile.height,
    duration: this.selectedFile.duration
  };

  const uploadRequest: UploadRequest = {
    name: this.selectedFile.filename || this.selectedFile.file.name,
    scope: UploadScope.unassignedScenes,
    file: this.selectedFile.file,
    metadata: metadata,
    owner: this.notable._id
  };

  try {
    const response = await this.uploadService.uploadFile(uploadRequest);
    console.log('Upload successful:', response);

    this.fileUploaded.emit(this.selectedFile);
    this.close();
  } catch (error) {
    console.error('Upload failed:', error);
  }
}

  

  isImage(): boolean {
    return this.selectedFile?.type?.startsWith('image/') || false;
  }

  isVideo(): boolean {
    return this.selectedFile?.type?.startsWith('video/') || false;
  }
}