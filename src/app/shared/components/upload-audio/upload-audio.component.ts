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
  isLoading = false;
  audioFileDetails: FileDetails;
  multipleAudioFileDetails: FileDetails[] = [];
  fileName: string;
  pendingUploadSoundtracks: NotableAsset[] = [];
  audioAccepted = AcceptedMimeTypes.audioAccepted;
  @Output() changeAudio: EventEmitter<FileDetails[]> = new EventEmitter();

  constructor(private toastService: ToastService, private sanitizer: DomSanitizer) {}

  ngOnInit(): void {}

  onMultipleAudioFilesSelected(events: File[]) {
    if (!events) return;

    for (const event of events) {
      if (!FileUtils.isAudio(event.type)) {
        return;
      }

      if (this.multipleAudioFileDetails.length && this.isFileAlreadyPendingUpload(event.name)) {
        this.toastService.show('Soundtrack is already in the list');
        return;
      }

      this.putAudioEventDetails(event);
      this.multipleAudioFileDetails.push({
        ...this.audioFileDetails,
      });
      this.pendingUploadSoundtracks.push({
        name: this.audioFileDetails.filename,
        key: this.sanitizer.bypassSecurityTrustUrl(URL.createObjectURL(this.audioFileDetails.file)),
      });
    }
    this.emitChanges();
  }

  private isFileAlreadyPendingUpload(filename: string) {
    return this.multipleAudioFileDetails.findIndex((item) => item.filename === filename) !== -1;
  }

  private putAudioEventDetails(event: File) {
    this.audioFileDetails = {
      file: event,
      filename: event.name,
      size: event.size,
      extension: /(?:\.([^.]+))?$/.exec(event.name)[0],
      type: event.type,
    };
  }

  private emitChanges() {
    this.changeAudio.emit(this.multipleAudioFileDetails);
  }

  onRemove(event, index: number) {
    this.multipleAudioFileDetails.splice(index, 1);
    this.pendingUploadSoundtracks.splice(index, 1);
  }

  onSaveRename(newName: string, index: number) {
    this.multipleAudioFileDetails[index].filename = newName;
  }
}
