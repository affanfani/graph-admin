import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { take } from 'rxjs';
import { AssetType, BackgroundTextPosition } from '../../models/asset';
import { AssetResponseDto } from '../../services/assets.service';
import { OverlayVideoService } from '../../services/overlay-video.service';
import { StringUtils } from '../../utils/string.utils';
import { ConfirmationDialogComponent } from '../confirmation-dialog/confirmation-dialog.component';

@Component({
  selector: 'app-asset-preview',
  templateUrl: './asset-preview.component.html',
  styleUrls: ['./asset-preview.component.scss'],
})
export class AssetPreviewComponent implements OnInit {
  @Input() asset: AssetResponseDto;

  @ViewChild('element') assetElement: ElementRef<HTMLAudioElement | HTMLVideoElement>;
  @ViewChild('progressCircle') progressCircle: ElementRef<SVGCircleElement>;

  isLoading = false;
  assetId: string;
  assetDuration: number; // in seconds
  percentages: number[];
  percentageIndex = 0;
  progressInterval: any;
  assetName: string;
  beforeRenameAssetName: string;
  beforeBlurAssetName: string;
  AssetType = AssetType;
  isAssetLoaded = false;

  BackgroundTextPosition = BackgroundTextPosition;
  backgroundTextPosition = BackgroundTextPosition.LEFT;

  constructor(public dialogConfirmation: MatDialog, public overlayVideoService: OverlayVideoService) {}

  ngOnInit(): void {
    if (this.asset.key) {
      this.assetId = this.asset.key.toString();
    }
    this.assetName = StringUtils.trimFileNameExtension(this.asset?.name);
    this.beforeBlurAssetName = this.beforeRenameAssetName = this.assetName;
  }

  ngAfterViewInit(): void {
    if (this.asset?.thumbnailUrl) {
      this.assetElement.nativeElement.style.backgroundImage = `url('${this.asset.thumbnailUrl}')`;
    }
  }

  private isAssetPlaying() {
    return this.assetElement && !this.assetElement.nativeElement.paused;
  }

  playPauseAudio() {
    if (this.isAssetPlaying()) {
      this.assetElement.nativeElement.pause();
      clearInterval(this.progressInterval);
      return;
    }

    this.assetElement.nativeElement.play();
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

  loadAsset(shouldPlayAfterLoad = true) {
    const loadAssetMetadata = () => {
      this.assetElement.nativeElement.addEventListener('loadedmetadata', async () => {
        this.assetDuration = Math.round(this.assetElement.nativeElement.duration);
        this.percentages = [...Array(this.assetDuration + 1).keys()];
        this.isLoading = false;
        this.isAssetLoaded = true;
        if (shouldPlayAfterLoad) {
          this.playAsset();
        }
      });
    };

    if (this.isAssetLoaded) {
      if (shouldPlayAfterLoad) {
        this.playAsset();
      }
      return;
    }

    this.isLoading = true;
    this.assetElement.nativeElement.src = this.asset.url.toString();
    loadAssetMetadata();
  }

  playAsset() {
    switch (this.asset.type) {
      case this.AssetType.audio:
        this.playPauseAudio();
        break;
      case this.AssetType.video:
      case this.AssetType.brush:
        this.overlayVideoService.openVideoOverlay(this.asset);
        break;
      default:
        break;
    }
  }

  isVideoAsset() {
    return this.asset.type === this.AssetType.video || this.asset.type === this.AssetType.brush;
  }
}
