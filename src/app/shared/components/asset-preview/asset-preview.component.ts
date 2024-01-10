import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AssetType, BackgroundTextPosition, BackgroundType } from '../../models/asset';
import { AssetResponseDto } from '../../services/assets.service';
import { ImageVideoOverlayService } from '../../services/overlay-video.service';
import { BrushDefinition } from '../../utils/constants';
import { UploadService } from 'src/app/shared/services/upload.service';

@Component({
  selector: 'app-asset-preview',
  templateUrl: './asset-preview.component.html',
  styleUrls: ['./asset-preview.component.scss'],
})
export class AssetPreviewComponent implements OnInit {
  @Input() asset: AssetResponseDto | BrushDefinition;

  @ViewChild('element') audioElement: ElementRef<HTMLAudioElement | HTMLVideoElement>;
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

  BackgroundType = BackgroundType;
  BackgroundTextPosition = BackgroundTextPosition;
  backgroundTextPosition = BackgroundTextPosition.LEFT;

  constructor(public dialogConfirmation: MatDialog, public overlayVideoService: ImageVideoOverlayService, public uploadService: UploadService) {
  }

  async ngOnInit(): Promise<void> {
    if ('key' in this.asset && this.asset.key) {
      this.assetId = this.asset.key.toString();
    }

    this.assetName = this.asset?.name ?? '';
    this.beforeBlurAssetName = this.beforeRenameAssetName = this.assetName;
    if (!(this.asset as AssetResponseDto).backgroundStaticImageThumbnailUrl) {
      const thumb = await this.uploadService.getUploadByKey((this.asset as AssetResponseDto).backgroundStaticImageThumbnailKey);
    }
  }

  ngAfterViewInit(): void {
    if (this.asset.type === AssetType.audio) {
      if (this.asset?.thumbnailUrl) {
        this.audioElement.nativeElement.style.backgroundImage = `url('${this.asset.thumbnailUrl}')`;
      }
    }
  }

  private isAssetPlaying() {
    return this.audioElement && !this.audioElement.nativeElement.paused;
  }

  playPauseAudio() {
    if (this.isAssetPlaying()) {
      this.audioElement.nativeElement.pause();
      clearInterval(this.progressInterval);
      return;
    }

    this.audioElement.nativeElement.play();
    this.progressInterval = setInterval(() => {
      this.progressCircle.nativeElement.style.strokeDashoffset = (
        100 -
        (this.percentages[this.percentageIndex] / this.percentages.length) * 100
      ).toString();
      this.percentageIndex++;

      if (this.percentageIndex === this.percentages.length - 1) {
        clearInterval(this.progressInterval);
        this.audioElement.nativeElement.pause();
        this.percentageIndex = 0;
        this.progressCircle.nativeElement.style.strokeDashoffset = '100';
      }
    }, 1000);
  }

  loadAsset(shouldPlayAfterLoad = true) {
    if (this.asset.type === AssetType.backgroundVideo) {
      this.asset.url = this.asset?.backgroundLoopUrl || this.asset.url;
    }

    if (!('url' in this.asset)) return;

    const loadAssetMetadata = () => {
      this.audioElement.nativeElement.addEventListener('loadedmetadata', async () => {
        this.assetDuration = Math.round(this.audioElement.nativeElement.duration);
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
    this.audioElement.nativeElement.src = this.asset.url.toString();
    loadAssetMetadata();
  }

  playAsset() {
    if (!('type' in this.asset)) return;

    switch (this.asset.type) {
      case this.AssetType.audio:
        this.playPauseAudio();
        break;
      case this.AssetType.backgroundVideo:
        this.overlayVideoService.openOverlay(this.asset.url || this.asset.key, 'video');
        break;
      default:
        break;
    }
  }
}
