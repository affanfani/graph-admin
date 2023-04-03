import { Component, Input, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { take } from 'rxjs';
import { AssetType } from '../../../../../shared/models/asset';
import { Notable } from '../../../../../shared/models/notable';
import { AssetResponseDto } from '../../../../../shared/services/assets.service';
import { NotableService } from '../../../../../shared/services/notable.service';
import { BrushDefinition } from '../../../../../shared/utils/constants';
import { NotableSelectAssetDialogComponent } from '../notable-select-asset-dialog/notable-select-asset-dialog.component';

@Component({
  selector: 'app-notable-intro-video-assets',
  templateUrl: './notable-intro-video-assets.component.html',
  styleUrls: ['./notable-intro-video-assets.component.scss'],
})
export class NotableIntroVideoAssetsComponent implements OnInit {
  @Input() notable: Notable;

  AssetType = AssetType;

  isLoading = false;
  loadingAssetType: AssetType;
  error: any;

  constructor(private dialog: MatDialog, private notableService: NotableService) {}

  ngOnInit(): void {}

  selectAsset(assetType: AssetType) {
    this.dialog
      .open(NotableSelectAssetDialogComponent, {
        width: 'auto',
        height: 'auto',
        minWidth: '500px',
        maxWidth: '90vw',
        maxHeight: '90vh',
        autoFocus: false,
        data: {
          notable: this.notable,
          assetType: assetType,
          selectedAsset:
            assetType === AssetType.backgroundVideo
              ? this.notable.introVideoAssets?.background
              : assetType === AssetType.brushDefinition
              ? {
                  ...this.notable.introVideoAssets?.brush,
                  _id: this.notable.introVideoAssets.brush?.name,
                }
              : assetType === AssetType.audio
              ? this.notable.introVideoAssets.soundtrack
              : undefined,
        },
      })
      .afterClosed()
      .pipe(take(1))
      .subscribe(async (result: AssetResponseDto | BrushDefinition) => {
        if (!result) return;
        try {
          this.isLoading = true;
          this.loadingAssetType = assetType;
          switch (result.type) {
            case AssetType.backgroundVideo:
              await this.notableService.updateOne(this.notable._id, {
                introVideoAssets: { backgroundId: result._id },
              });
              this.notable.introVideoAssets = {
                ...this.notable.introVideoAssets,
                background: result,
              };
              break;
            case AssetType.audio:
              await this.notableService.updateOne(this.notable._id, {
                introVideoAssets: { soundtrackId: result._id },
              });
              this.notable.introVideoAssets = {
                ...this.notable.introVideoAssets,
                soundtrack: result,
              };
              break;
            case AssetType.brushDefinition:
              await this.notableService.updateOne(this.notable._id, {
                introVideoAssets: { brushType: (result as BrushDefinition).name },
              });
              this.notable.introVideoAssets = {
                ...this.notable.introVideoAssets,
                brush: result as BrushDefinition,
              };
              break;
          }
        } catch (error) {
          this.error = error;
        } finally {
          this.isLoading = false;
        }
      });
  }
}
