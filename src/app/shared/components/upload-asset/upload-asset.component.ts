import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ToastService } from '../../services/toast.service';
import { FileUtils } from '../../utils/file.utils';
import { AcceptedMimeTypes, FileDetails } from '../upload/upload.component';
import { DomSanitizer } from '@angular/platform-browser';
import { AssetStatus, NotableAsset } from '../../models/notable';
import { UploadAssetType } from '../upload-assets-dialog/upload-assets-dialog.component';
@Component({
  selector: 'app-upload-asset',
  templateUrl: './upload-asset.component.html',
  styleUrls: ['./upload-asset.component.scss'],
})
export class UploadAssetComponent implements OnInit {
  @Input() uploadAssetType: UploadAssetType = UploadAssetType.audio;
  @Output() changeFiles: EventEmitter<FileDetails[]> = new EventEmitter();

  isLoading = false;
  fileDetails: FileDetails;
  multipleFilesDetails: FileDetails[] = [];
  fileName: string;
  pendingUploadFiles: NotableAsset[] = [];
  acceptedFiles: AcceptedMimeTypes;
  fileCategoryMessage: string;
  allUploadAssetTypes = UploadAssetType;
  iconDisplay: string;

  constructor(private toastService: ToastService, private sanitizer: DomSanitizer) {}

  ngOnInit(): void {
    switch (this.uploadAssetType) {
      case UploadAssetType.audio:
        this.fileCategoryMessage = 'soundtracks';
        this.iconDisplay = 'music';
        this.acceptedFiles = AcceptedMimeTypes.audioAccepted;
        break;
      case UploadAssetType.video:
        this.fileCategoryMessage = 'video files';
        this.iconDisplay = 'video';
        this.acceptedFiles = AcceptedMimeTypes.videoAll;
        break;

      default:
        break;
    }
  }

  onMultipleFilesSelected(events: File[]) {
    if (!events) return;

    for (const event of events) {
      if (this.uploadAssetType === UploadAssetType.audio && !FileUtils.isAudio(event.type)) {
        continue;
      }
      if (this.uploadAssetType === UploadAssetType.video && !FileUtils.isVideo(event.type)) {
        continue;
      }

      if (this.multipleFilesDetails.length && this.isFileAlreadyPendingUpload(event.name)) {
        if (this.uploadAssetType === UploadAssetType.audio) {
          this.toastService.show(`Soundtrack ${event.name} is already in the list`);
          continue;
        }
        if (this.uploadAssetType === UploadAssetType.video) {
          this.toastService.show(`Video ${event.name} is already in the list`);
          continue;
        }
      }

      this.putAssetEventDetails(event);
      this.multipleFilesDetails.push({
        ...this.fileDetails,
      });
      this.pendingUploadFiles.push({
        name: this.fileDetails.filename,
        key: this.sanitizer.bypassSecurityTrustUrl(URL.createObjectURL(this.fileDetails.file)),
        type: this.uploadAssetType,
        status: AssetStatus.SHOWING,
      });
    }

    this.emitChanges();
  }

  private isFileAlreadyPendingUpload(filename: string) {
    return this.multipleFilesDetails.findIndex((item) => item.filename === filename) !== -1;
  }

  private putAssetEventDetails(event: File) {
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
