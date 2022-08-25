import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NotableAsset } from '../../models/notable';

@Component({
  selector: 'app-soundtrack',
  templateUrl: './soundtrack.component.html',
  styleUrls: ['./soundtrack.component.scss'],
})
export class SoundtrackComponent implements OnInit, AfterViewInit {
  isLoading = true;
  soundtrackId: string;
  soundtrackName: string;
  beforeRenameSoundtrackName: string;
  beforeBlurSoundtrackName: string;
  soundtrackAudio: HTMLAudioElement;
  hasError = false;
  // https://dom.spec.whatwg.org/#interface-abortcontroller
  abortController = new AbortController();
  @Input() soundtrackAsset: NotableAsset;
  @Output() saveRenameChange: EventEmitter<string> = new EventEmitter();
  @Output() removeItemChange: EventEmitter<string> = new EventEmitter();

  constructor() {}

  ngOnInit(): void {
    this.soundtrackId = this.soundtrackAsset.key.toString();
    this.soundtrackName = this.soundtrackAsset?.name?.split('.').slice(0, -1).join('.') || this.soundtrackAsset?.name;
    this.beforeBlurSoundtrackName = this.beforeRenameSoundtrackName = this.soundtrackName;
  }

  ngAfterViewInit() {
    this.soundtrackAudio = document.getElementById(this.soundtrackId) as HTMLAudioElement;
    this.soundtrackAudio.addEventListener(
      'loadedmetadata',
      async () => {
        this.isLoading = false;
      },
      {
        signal: this.abortController.signal,
      }
    );

    // After 60 seconds, if audio didn't load, remove listener and raise error
    setTimeout(() => {
      if (this.isLoading) {
        this.abortController.abort();
        this.hasError = true;
        this.isLoading = false;
      }
    }, 60000);
  }

  private isSoundtrackPlaying() {
    return this.soundtrackAudio && !this.soundtrackAudio.paused;
  }

  playPauseAudio() {
    if (this.hasError) {
      return;
    }
    if (this.isSoundtrackPlaying()) {
      this.soundtrackAudio.pause();
      return;
    }
    this.soundtrackAudio.play();
  }

  onBlurFileName() {
    this.beforeBlurSoundtrackName = this.soundtrackName;
    this.soundtrackName = this.beforeRenameSoundtrackName;
  }

  onSaveRename(event) {
    event.target.blur();
    this.soundtrackName = this.beforeBlurSoundtrackName;
    this.saveRenameChange.emit(this.soundtrackName);
  }

  onRemove(event) {
    event.target.blur();
    this.removeItemChange.emit(this.soundtrackId);
  }

  onCancelRename(event) {
    event.target.blur();
    this.soundtrackName = this.beforeRenameSoundtrackName;
  }

  onClickInput() {
    this.beforeRenameSoundtrackName = this.soundtrackName;
  }
}
