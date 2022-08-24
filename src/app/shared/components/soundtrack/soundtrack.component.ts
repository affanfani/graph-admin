import { AfterViewInit, Component, Input, OnInit } from '@angular/core';
import { SafeResourceUrl } from '@angular/platform-browser';
import { NotableAsset } from '../../models/notable';

@Component({
  selector: 'app-soundtrack',
  templateUrl: './soundtrack.component.html',
  styleUrls: ['./soundtrack.component.scss'],
})
export class SoundtrackComponent implements OnInit, AfterViewInit {
  isLoading = true;
  soundtrackId: string | ArrayBuffer | SafeResourceUrl;
  soundtrackName: string;
  soundAudio: HTMLAudioElement;
  @Input() soundtrack: NotableAsset;

  constructor() {}

  ngOnInit(): void {
    this.soundtrackId = this.soundtrack.url;
    this.soundtrackName = this.soundtrack?.name?.split('.').slice(0, -1).join('.') || this.soundtrack?.name;
  }

  ngAfterViewInit() {
    this.soundAudio = document.getElementById(this.soundtrackId.toString()) as HTMLAudioElement;
    this.soundAudio.addEventListener('loadedmetadata', async () => {
      this.isLoading = false;
    });
  }

  private isAudioPlaying() {
    return this.soundAudio && !this.soundAudio.paused;
  }

  onRemove(event, soundtrackUrl: string | ArrayBuffer | SafeResourceUrl) {}

  playPauseAudio() {
    if (this.isAudioPlaying()) {
      this.soundAudio.pause();
      return;
    }
    this.soundAudio.play();
  }

  onFocusFileName() {}

  onSaveRename() {
    // this.multipleAudioFileDetails[index].filename = this.fileName;
  }

  onCancelRename() {}

  onBlurFileName() {
    console.log('this.fileName :>> ', this.soundtrackName);
    // if (this.fileName === '') {
    //   this.assignFileName(this.multipleAudioFileDetails[index].filename);
    //   return;
    // }
    // this.multipleAudioFileDetails[index].filename = this.fileName;
  }
}
