import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ToastService } from '../../services/toast.service';
import { FileUtils } from '../../utils/file.utils';
import { FileDetails } from '../upload/upload.component';
import { DomSanitizer } from '@angular/platform-browser';

export interface FileDetailsAudio extends FileDetails {
  isPlaying: boolean;
}

@Component({
  selector: 'app-upload-audio',
  templateUrl: './upload-audio.component.html',
  styleUrls: ['./upload-audio.component.scss'],
})
export class UploadAudioComponent implements OnInit {
  isLoading = false;
  fileDetails: FileDetails; // Shown on the upload component
  finalFileDetails: FileDetails; // Emitted to the parent component on change (includes resize metadata)
  multipleAudioFileDetails: FileDetailsAudio[] = [];

  @Input() isAudioUpload = false;
  @Output() changeAudio: EventEmitter<FileDetailsAudio[]> = new EventEmitter();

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

      this.onAudioFileSelected(event);

      this.multipleAudioFileDetails.push({
        ...this.finalFileDetails,
        isPlaying: false,
      });
    }
  }

  isFileAlreadyPendingUpload(filename: string) {
    return this.multipleAudioFileDetails.findIndex((item) => item.filename === filename) !== -1;
  }

  onAudioFileSelected(event: File) {
    this.fileDetails = {
      file: event,
      filename: event.name,
      size: event.size,
      extension: /(?:\.([^.]+))?$/.exec(event.name)[0],
      type: event.type,
    };
    this.finalFileDetails = { ...this.fileDetails };
  }

  appendDurationToAudio(index: number) {
    const soundAudio = document.getElementById(this.getAudioFileIndex(index)) as HTMLAudioElement;
    const source = document.createElement('source');

    source.type = this.multipleAudioFileDetails[index].type;
    source.src = URL.createObjectURL(this.multipleAudioFileDetails[index].file);

    soundAudio.appendChild(source);
    soundAudio.addEventListener('loadedmetadata', async () => {
      this.fileDetails.dataUrl = this.sanitizer.bypassSecurityTrustResourceUrl(soundAudio.src);
      this.fileDetails.duration = soundAudio.duration;
      this.finalFileDetails = { ...this.fileDetails };
      this.multipleAudioFileDetails[index].duration = soundAudio.duration;
      this.multipleAudioFileDetails[index].dataUrl = this.sanitizer.bypassSecurityTrustResourceUrl(soundAudio.src);
      this.isLoading = false;
      this.emitChanges();
    });
  }

  getAudioFileIndex(index: number) {
    return this.multipleAudioFileDetails[index].filename.concat(index.toString());
  }

  emitChanges() {
    this.changeAudio.emit(this.multipleAudioFileDetails);
  }

  onRemove(event, index: number) {
    this.multipleAudioFileDetails.splice(index, 1);

    // event.stopPropagation();
    // event.preventDefault();
    // this.fileDetails = null;
    // this.finalFileDetails = null;
    // this.emitChanges();
  }

  playPauseAudio(index: number) {
    const soundAudio = document.getElementById(this.getAudioFileIndex(index)) as HTMLAudioElement;
    if (this.multipleAudioFileDetails[index].isPlaying) {
      soundAudio.pause();
      this.multipleAudioFileDetails[index].isPlaying = false;
      return;
    }
    // soundAudio.play();
    this.multipleAudioFileDetails[index].isPlaying = true;
  }
}
