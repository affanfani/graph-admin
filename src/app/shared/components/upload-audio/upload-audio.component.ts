import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ToastService } from '../../services/toast.service';
import { FileUtils } from '../../utils/file.utils';
import { FileDetails } from '../upload/upload.component';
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

  @Input() isAudioUpload = false;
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
        url: this.sanitizer.bypassSecurityTrustUrl(URL.createObjectURL(this.audioFileDetails.file)),
      });
    }
  }

  isFileAlreadyPendingUpload(filename: string) {
    return this.multipleAudioFileDetails.findIndex((item) => item.filename === filename) !== -1;
  }

  putAudioEventDetails(event: File) {
    this.audioFileDetails = {
      file: event,
      filename: event.name,
      size: event.size,
      extension: /(?:\.([^.]+))?$/.exec(event.name)[0],
      type: event.type,
    };
  }

  emitChanges() {
    this.changeAudio.emit(this.multipleAudioFileDetails);
  }

  onRemove(event, index: number) {
    this.multipleAudioFileDetails.splice(index, 1);

    // event.stopPropagation();
    // event.preventDefault();
    // this.audioFileDetails = null;
    // this.audioFileDetails = null;
    // this.emitChanges();
  }

  onFocusFileName() {}

  onBlurFileName(index: number) {
    console.log('this.fileName :>> ', this.fileName);
    this.fileName = 'ceva';
    // if (this.fileName === '') {
    //   this.assignFileName(this.multipleAudioFileDetails[index].filename);
    //   return;
    // }
    // this.multipleAudioFileDetails[index].filename = this.fileName;
  }

  onSaveRename(index: number) {
    this.multipleAudioFileDetails[index].filename = this.fileName;
  }

  onCancelRename() {}

  removeFileNameExtension(audioFileName: string) {
    return audioFileName?.split('.').slice(0, -1).join('.') || audioFileName;
  }
}
