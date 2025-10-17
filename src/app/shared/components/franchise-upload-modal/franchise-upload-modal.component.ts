import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FileDetails } from '../upload/upload.component';
import { UploadService } from 'src/app/shared/services/upload.service';
import { UploadScope } from 'src/app/shared/models/upload';

@Component({
  selector: 'app-franchise-upload-modal',
  templateUrl: './franchise-upload-modal.component.html',
  styleUrls: ['./franchise-upload-modal.component.scss']
})
export class FranchiseUploadModalComponent {
  @Input() isOpen = false;
  @Input() title = 'Upload File';
  @Input() description = 'Select an image to upload';
  @Input() accept = 'image/jpeg,image/png,image/jpg';
  @Input() uploadScope: UploadScope = UploadScope.franchiseHeroImage;
  @Output() closeModal = new EventEmitter<void>();
  @Output() fileSelected = new EventEmitter<{ key: string; url: string }>();

  constructor(private uploadService: UploadService) {}

  onBackdropClick(event: Event) {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }

  close() {
    this.closeModal.emit();
  }

  async onFileChange(fileDetails: FileDetails) {
    if (!fileDetails?.file) return;

    try {
      const uploadResponse = await this.uploadService.uploadFile({
        name: fileDetails.filename || 'franchise-image',
        scope: this.uploadScope,
        file: fileDetails.file,
        metadata: {
          filename: fileDetails.filename,
          size: fileDetails.size,
          width: fileDetails.width,
          height: fileDetails.height,
        }
      });

      this.fileSelected.emit({
        key: uploadResponse.key,
        url: uploadResponse.url
      });
      this.close();
    } catch (error) {
      console.error('Upload failed:', error);
      // Handle error - could emit an error event or show a toast
    }
  }
}
