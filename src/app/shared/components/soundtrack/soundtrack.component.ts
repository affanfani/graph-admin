import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { NotableAsset } from '../../models/notable';

@Component({
  selector: 'app-soundtrack',
  templateUrl: './soundtrack.component.html',
  styleUrls: ['./soundtrack.component.scss'],
})
export class SoundtrackComponent implements OnInit, AfterViewInit {
  @Input() givenAsset: NotableAsset;
  @Output() saveRenameChange: EventEmitter<string> = new EventEmitter();
  @Output() removeItemChange: EventEmitter<string> = new EventEmitter();

  @ViewChild('audioElement') assetElement: ElementRef<HTMLAudioElement>;

  isLoading = true;
  assetId: string;
  assetName: string;
  beforeRenameAssetName: string;
  beforeBlurAssetName: string;
  hasError = false;
  // https://dom.spec.whatwg.org/#interface-abortcontroller
  abortController = new AbortController();

  constructor() {}

  ngOnInit(): void {
    this.assetId = this.givenAsset.key.toString();
    // Trim file extension
    this.assetName = this.givenAsset?.name?.split('.').slice(0, -1).join('.') || this.givenAsset?.name;
    this.beforeBlurAssetName = this.beforeRenameAssetName = this.assetName;
  }

  ngAfterViewInit() {
    this.assetElement.nativeElement.addEventListener(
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

  private isAssetPlaying() {
    return this.assetElement && !this.assetElement.nativeElement.paused;
  }

  playPauseAsset() {
    if (this.hasError) {
      return;
    }
    if (this.isAssetPlaying()) {
      this.assetElement.nativeElement.pause();
      return;
    }
    this.assetElement.nativeElement.play();
  }

  onBlurFileName() {
    this.beforeBlurAssetName = this.assetName;
    this.assetName = this.beforeRenameAssetName;
  }

  onSaveRename(event) {
    event.target.blur();
    this.assetName = this.beforeBlurAssetName;
    this.saveRenameChange.emit(this.assetName);
  }

  onRemove(event) {
    event.target.blur();
    this.removeItemChange.emit(this.assetId);
  }

  onCancelRename(event) {
    event.target.blur();
    this.assetName = this.beforeRenameAssetName;
  }

  onClickInput() {
    this.beforeRenameAssetName = this.assetName;
  }
}
