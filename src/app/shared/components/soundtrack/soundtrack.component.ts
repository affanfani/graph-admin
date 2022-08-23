import { Component, Input, OnInit } from '@angular/core';
import { NotableAsset } from '../../models/notable';

@Component({
  selector: 'app-soundtrack',
  templateUrl: './soundtrack.component.html',
  styleUrls: ['./soundtrack.component.scss'],
})
export class SoundtrackComponent implements OnInit {
  @Input() soundtrack: NotableAsset;
  isLoading = true;

  constructor() {}

  ngOnInit(): void {}

  getSoundtrackId(soundtrackUrl: string) {
    return soundtrackUrl;
  }

  getAudioData(soundtrackUrl: string) {
    const soundAudio = document.getElementById(this.getSoundtrackId(soundtrackUrl)) as HTMLAudioElement;
    soundAudio.addEventListener('loadedmetadata', async () => {
      this.isLoading = false;
    });
  }

  onRemove(event, soundtrackUrl: string) {}

  isAudioPlaying(soundtrackUrl: string) {
    const soundAudio = document.getElementById(this.getSoundtrackId(soundtrackUrl)) as HTMLAudioElement;
    return !soundAudio.paused;
  }

  playPauseAudio(soundtrackUrl: string) {
    const soundAudio = document.getElementById(this.getSoundtrackId(soundtrackUrl)) as HTMLAudioElement;
    if (this.isAudioPlaying(soundtrackUrl)) {
      soundAudio.pause();
      return;
    }
    soundAudio.play();
  }
}
