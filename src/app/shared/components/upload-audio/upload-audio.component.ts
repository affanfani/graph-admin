import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { ToastService } from '../../services/toast.service';
import { FileUtils } from '../../utils/file.utils';
import { AcceptedMimeTypes, FileDetails } from '../upload/upload.component';
import { DomSanitizer } from '@angular/platform-browser';
import { NotableAsset } from '../../models/notable';
@Component({
  selector: 'app-upload-audio',
  templateUrl: './upload-audio.component.html',
  styleUrls: ['./upload-audio.component.scss'],
})
export class UploadAudioComponent implements OnInit {
  @Output() changeFiles: EventEmitter<FileDetails[]> = new EventEmitter();

  isLoading = false;
  fileDetails: FileDetails;
  multipleFilesDetails: FileDetails[] = [];
  fileName: string;
  pendingUploadFiles: NotableAsset[] = [];
  audioAccepted = AcceptedMimeTypes.audioAccepted;

  constructor(private toastService: ToastService, private sanitizer: DomSanitizer) {}

  ngOnInit(): void {}

  onMultipleFilesSelected(events: File[]) {
    if (!events) return;

    for (const event of events) {
      if (!FileUtils.isAudio(event.type)) {
        continue;
      }

      if (this.multipleFilesDetails.length && this.isFileAlreadyPendingUpload(event.name)) {
        this.toastService.show(`Soundtrack ${event.name} is already in the list`);
        continue;
      }

      this.putAudioEventDetails(event);
      this.multipleFilesDetails.push({
        ...this.fileDetails,
      });
      this.pendingUploadFiles.push({
        name: this.fileDetails.filename,
        key: this.sanitizer.bypassSecurityTrustUrl(URL.createObjectURL(this.fileDetails.file)),
      });
    }
    this.emitChanges();
  }

  private isFileAlreadyPendingUpload(filename: string) {
    return this.multipleFilesDetails.findIndex((item) => item.filename === filename) !== -1;
  }

  private putAudioEventDetails(event: File) {
    this.fileDetails = {
      file: event,
      filename: event.name,
      size: event.size,
      extension: /(?:\.([^.]+))?$/.exec(event.name)[0],
      type: event.type,
    };
  }

  private emitChanges() {
    this.changeFiles.emit(this.multipleFilesDetails);
  }

  onRemove(event, index: number) {
    this.multipleFilesDetails.splice(index, 1);
    this.pendingUploadFiles.splice(index, 1);
  }

  onSaveRename(newName: string, index: number) {
    this.multipleFilesDetails[index].filename = newName;
  }
}
