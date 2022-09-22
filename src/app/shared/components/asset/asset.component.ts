import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { NotableAsset } from '../../models/notable';
import { StringUtils } from '../../utils/string.utils';
import { ConfirmationDialogComponent } from '../confirmation-dialog/confirmation-dialog.component';
import { AssetType } from '../upload-assets-dialog/upload-assets-dialog.component';
import { VideoOverlayComponent } from '../video-overlay/video-overlay.component';
import { OverlayVideoService } from '../../services/overlay-video.service';
@Component({
  selector: 'app-asset',
  templateUrl: './asset.component.html',
  styleUrls: ['./asset.component.scss'],
})
export class AssetComponent implements OnInit, AfterViewInit {
  @Input() givenAsset: NotableAsset;
  @Input() isDisplayedOnTable = false;
  @Input() assetType: AssetType;
  @Input() isOnModal = false;
  @Output() saveRenameChange: EventEmitter<string> = new EventEmitter();
  @Output() removeItemChange: EventEmitter<string> = new EventEmitter();

  @ViewChild('element') assetElement: ElementRef<HTMLAudioElement | HTMLVideoElement>;
  @ViewChild('progressCircle') progressCircle: ElementRef<SVGCircleElement>;

  isLoading = true;
  assetId: string;
  assetDuration: number; // in seconds
  percentages: number[];
  percentageIndex = 0;
  progressInterval: any;
  assetName: string;
  beforeRenameAssetName: string;
  beforeBlurAssetName: string;
  hasError = false;
  // https://dom.spec.whatwg.org/#interface-abortcontroller
  abortController = new AbortController();
  allAssetTypes = AssetType;
  overlayRef: OverlayRef;

  constructor(
    public dialogConfirmation: MatDialog,
    private overlay: Overlay,
    private overlayVideoService: OverlayVideoService
  ) {}

  ngOnInit(): void {
    this.assetId = this.givenAsset.key.toString();
    this.assetName = StringUtils.trimFileNameExtension(this.givenAsset?.name);
    this.beforeBlurAssetName = this.beforeRenameAssetName = this.assetName;
  }

  ngAfterViewInit() {
    this.assetElement.nativeElement.addEventListener(
      'loadedmetadata',
      async () => {
        this.assetDuration = Math.round(this.assetElement.nativeElement.duration);
        this.percentages = [...Array(this.assetDuration + 1).keys()];
        this.isLoading = false;
      },
      {
        signal: this.abortController.signal,
      }
    );

    // After 60 seconds, if asset didn't load, remove listener and raise error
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

  openVideoOverlay() {
    this.overlayVideoService.video = this.givenAsset;
    this.overlayRef = this.overlay.create({
      scrollStrategy: this.overlay.scrollStrategies.block(),
      backdropClass: 'backdropBackground',
    });
    const componentPortal = new ComponentPortal(VideoOverlayComponent);
    const openedRef = this.overlayRef.attach(componentPortal);
    openedRef.instance.closePanel.subscribe(() => this.overlayRef.detach());
  }

  playPauseAsset() {
    if (this.hasError) {
      return;
    }

    if (this.isAssetPlaying()) {
      this.assetElement.nativeElement.pause();
      if (this.assetType === AssetType.audio) {
        clearInterval(this.progressInterval);
      }
      return;
    }

    this.assetElement.nativeElement.play();
    if (this.assetType !== AssetType.audio) {
      return;
    }

    this.progressInterval = setInterval(() => {
      this.progressCircle.nativeElement.style.strokeDashoffset = (
        100 -
        (this.percentages[this.percentageIndex] / this.percentages.length) * 100
      ).toString();
      this.percentageIndex++;

      if (this.percentageIndex === this.percentages.length - 1) {
        clearInterval(this.progressInterval);
        this.assetElement.nativeElement.pause();
        this.percentageIndex = 0;
        this.progressCircle.nativeElement.style.strokeDashoffset = '100';
      }
    }, 1000);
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

    // on modal dialog, do not show remove confirmation action
    if (this.isOnModal) {
      this.removeItemChange.emit(this.assetId);
      return;
    }

    let title = `Remove ${this.assetName} from `;
    const message = 'This action cannot be undone.';
    let actionMessage = 'Delete ';
    switch (this.assetType) {
      case AssetType.audio:
        title += 'soundtracks';
        actionMessage += 'soundtrack';
        break;
      case AssetType.video:
        title += 'video files';
        actionMessage += 'video';
        break;
      case AssetType.brush:
        title += 'brush files';
        actionMessage += 'brush';
        break;

      default:
        break;
    }
    title += '?';
    this.openConfirmationDialog(title, message, actionMessage, 'warn');
  }

  openConfirmationDialog(title: string, message: string, actionMessage: string, color: 'warn' | 'info') {
    const dialogConfirmationRef = this.dialogConfirmation.open(ConfirmationDialogComponent, {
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
