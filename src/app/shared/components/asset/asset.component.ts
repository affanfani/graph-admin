import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { NotableAsset } from '../../models/notable';
import { ConfirmationDialogComponent } from '../confirmation-dialog/confirmation-dialog.component';
import { UploadAssetType } from '../upload-assets-dialog/upload-assets-dialog.component';

@Component({
  selector: 'app-asset',
  templateUrl: './asset.component.html',
  styleUrls: ['./asset.component.scss'],
})
export class SoundtrackComponent implements OnInit, AfterViewInit {
  @Input() givenAsset: NotableAsset;
  @Input() uploadAssetType: UploadAssetType;
  @Output() saveRenameChange: EventEmitter<string> = new EventEmitter();
  @Output() removeItemChange: EventEmitter<string> = new EventEmitter();

  @ViewChild('element', { static: true }) assetElement: ElementRef<HTMLAudioElement | HTMLVideoElement>;
  @ViewChild('progressCircle') progressCircle: ElementRef<SVGCircleElement>;

  isLoading = true;
  assetId: string;
  assetName: string;
  beforeRenameAssetName: string;
  beforeBlurAssetName: string;
  hasError = false;
  // https://dom.spec.whatwg.org/#interface-abortcontroller
  abortController = new AbortController();
  allUploadAssetTypes = UploadAssetType;

  constructor(public dialogConfirmation: MatDialog) {}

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

    if (this.uploadAssetType === UploadAssetType.audio) {
      this.drawDurationCircle();
    }
  }

  private drawDurationCircle() {
    const fakeUploadPercentage = [...Array(17).keys()];
    const circumference = this.progressCircle.nativeElement.getTotalLength();
    let i = 0;
    const interval = setInterval(() => {
      this.progressCircle.nativeElement.style.strokeDashoffset = (
        circumference -
        (fakeUploadPercentage[i] / 100) * circumference
      ).toString();
      i++;
      if (i === fakeUploadPercentage.length) {
        clearInterval(interval);
      }
    }, 1000);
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
    const title = `Remove ${this.assetName} from ${
      this.uploadAssetType === UploadAssetType.audio ? 'soundtracks' : 'video files'
    }?`;
    const message = 'This action cannot be undone.';
    const actionMessage = `Delete ${this.uploadAssetType === UploadAssetType.audio ? 'soundtrack' : 'video'}`;
    this.openConfirmationDialog(title, message, actionMessage, 'warn');
  }

  openConfirmationDialog(title: string, message: string, actionMessage: string, color: 'warn' | 'info') {
    let dialogConfirmationRef = this.dialogConfirmation.open(ConfirmationDialogComponent, {
      data: {
        title,
        message,
        actionMessage,
        color,
      },
      autoFocus: false,
      restoreFocus: false,
    });

    dialogConfirmationRef.afterClosed().subscribe(async (result: boolean) => {
      if (!result) return;
      this.removeItemChange.emit(this.assetId);
    });
  }

  onCancelRename(event) {
    event.target.blur();
    this.assetName = this.beforeRenameAssetName;
  }

  onClickInput() {
    this.beforeRenameAssetName = this.assetName;
  }
}
