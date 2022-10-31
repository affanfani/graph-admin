import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ToastService } from '../../services/toast.service';
import { FileUtils } from '../../utils/file.utils';
import { AcceptedMimeTypes, FileDetails } from '../upload/upload.component';
import { DomSanitizer } from '@angular/platform-browser';
import { NotableAsset } from '../../models/notable';
import { AssetType } from '../../models/asset';

const VIDEO_WIDTH = 1920;
const VIDEO_HEIGHT = 1080;

@Component({
  selector: 'app-upload-asset',
  templateUrl: './upload-asset.component.html',
  styleUrls: ['./upload-asset.component.scss'],
})
export class UploadAssetComponent implements OnInit {
  @Input() isNotableSelected = true;
  @Input() isGeneralTab = false;
  @Input() assetType: AssetType = AssetType.audio;
  @Input() isAddingNotable = false;
  @Output() changeFiles: EventEmitter<FileDetails[]> = new EventEmitter();

  isLoading = false;
  fileDetails: FileDetails;
  multipleFilesDetails: FileDetails[] = [];
  fileName: string;
  pendingUploadFiles: NotableAsset[] = [];
  acceptedFiles: AcceptedMimeTypes;
  fileCategoryMessage: string;
  iconDisplay: string;
  allAssetType = AssetType;
  isValidResolution: 'loading' | false | true;

  constructor(private toastService: ToastService, private sanitizer: DomSanitizer) {}

  ngOnInit(): void {
    switch (this.assetType) {
      case AssetType.audio:
        this.fileCategoryMessage = 'soundtracks';
        this.iconDisplay = 'music';
        this.acceptedFiles = AcceptedMimeTypes.audioAccepted;
        break;
      case AssetType.video:
        this.fileCategoryMessage = 'video files';
        this.iconDisplay = 'video';
        this.acceptedFiles = AcceptedMimeTypes.videoAccepted;
        break;
      case AssetType.brush:
        this.fileCategoryMessage = 'brushes';
        this.iconDisplay = 'pen';
        this.acceptedFiles = AcceptedMimeTypes.videoAccepted;
        break;

      default:
        break;
    }
  }

  onMultipleFilesSelected(events: File[]) {
    if (!events) return;

    for (const event of events) {
      if (this.assetType === AssetType.audio && !FileUtils.isAudio(event.type)) {
        continue;
      }
      if (
        (this.assetType === AssetType.video || this.assetType === AssetType.brush) &&
        !FileUtils.isVideo(event.type)
      ) {
        continue;
      }

      if (this.multipleFilesDetails.length && this.isFileAlreadyPendingUpload(event.name)) {
        if (this.assetType === AssetType.audio) {
          this.toastService.show(`Soundtrack ${event.name} is already in the list`);
          continue;
        }
        if (this.assetType === AssetType.video) {
          this.toastService.show(`Video ${event.name} is already in the list`);
          continue;
        }
        if (this.assetType === AssetType.brush) {
          this.toastService.show(`Brush ${event.name} is already in the list`);
          continue;
        }
      }

      if (this.assetType === AssetType.video || this.assetType === AssetType.brush) {
        this.validateVideoResolution(event);
        while (this.isValidResolution === 'loading') {
          // wait for metadata load
          this.isLoading = true;
        }
        this.isLoading = false;
        if (!this.isValidResolution) {
          this.toastService.show(`Video resolution width must be 1,920 pixels and 1,080 pixels height.`);
          continue;
        }
        this.putAssetEventDetails(event);
      }

      this.multipleFilesDetails.push({
        ...this.fileDetails,
      });
      this.pendingUploadFiles.push({
        name: this.fileDetails.filename,
        key: this.fileDetails.dataUrl,
        type: this.assetType,
      });
    }

    this.emitChanges();
  }

  private validateVideoResolution(event: File) {
    const video = document.createElement('video');
    video.addEventListener('loadedmetadata', (event) => {
      if (video.videoWidth !== VIDEO_WIDTH || video.videoHeight !== VIDEO_HEIGHT) {
        this.isValidResolution = false;
        return;
      }
      this.isValidResolution = true;
    });
    video.src = URL.createObjectURL(event);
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
      dataUrl: this.sanitizer.bypassSecurityTrustUrl(URL.createObjectURL(event)),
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
