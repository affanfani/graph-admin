import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import {
  BackgroundUploadDialogComponent,
  BackgroundUploadDialogData,
} from 'src/app/shared/components/background-upload-dialog/background-upload-dialog.component';
import {
  UploadAssetDialogData,
  UploadAssetsDialogComponent,
} from 'src/app/shared/components/upload-assets-dialog/upload-assets-dialog.component';
import { AssetType, BackgroundTextPosition } from 'src/app/shared/models/asset';
import { Notable, NotableAssetDisplayed, NotableAssetForUpdate } from 'src/app/shared/models/notable';
import { AssetsService } from 'src/app/shared/services/assets.service';

@Component({
  selector: 'app-notable-assets',
  templateUrl: './notable-assets.component.html',
  styleUrls: ['./notable-assets.component.scss'],
})
export class NotableAssetsComponent implements OnInit, OnChanges {
  @Input() notable: Notable;
  @Input() assetType: AssetType;

  AssetType = AssetType;
  headerText: string;
  emptyAssetsText: string;
  assetsToDisplay: NotableAssetDisplayed[] = [];

  constructor(public dialog: MatDialog, private assetsService: AssetsService) {}

  ngOnInit() {
    switch (this.assetType) {
      case AssetType.audio:
        this.headerText = 'Custom Soundtracks';
        this.emptyAssetsText = 'There are no custom soundtracks.';
        this.assetsToDisplay = this.notable?.soundtracks;
        break;
      case AssetType.backgroundVideo:
        this.headerText = 'Background videos';
        this.emptyAssetsText = 'There are no background videos';
        break;
      case AssetType.brush:
        this.headerText = 'Custom brushes';
        this.emptyAssetsText = 'There are no custom brushes ';
        this.assetsToDisplay = this.notable?.brushes;
        break;

      default:
        break;
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    switch (this.assetType) {
      case AssetType.audio:
        this.assetsToDisplay = changes.notable.currentValue?.soundtracks;
        break;
      case AssetType.backgroundVideo:
        this.assetsToDisplay = [];
        changes.notable.currentValue?.backgrounds.map((item: NotableAssetDisplayed) => {
          let count = 0;
          while (count++ < 3) {
            this.assetsToDisplay.push({
              ...item,
              title: item.name,
              url:
                count === 1 ? item.backgroundIntroUrl : count === 2 ? item.backgroundLoopUrl : item.backgroundOutroUrl,
              thumbnailUrl:
                count === 1
                  ? item.backgroundIntroThumbnailUrl
                  : count == 2
                  ? item.backgroundLoopThumbnailUrl
                  : item.backgroundOutroThumbnailUrl,
            });
          }
        });
        break;
      case AssetType.brush:
        this.assetsToDisplay = changes.notable.currentValue?.brushes;
        break;

      default:
        break;
    }
  }

  openUploadDialog() {
    if (this.assetType === AssetType.backgroundVideo) {
      this.dialog.open(BackgroundUploadDialogComponent, {
        maxWidth: '95vw',
        maxHeight: '95vh',
        data: {
          notable: this.notable,
          isAlreadyAssignedNotable: true,
          mode: 'add',
        } as BackgroundUploadDialogData,
        autoFocus: false,
      });
    } else {
      const data: UploadAssetDialogData = {
        user: this.notable,
        assetType: this.assetType,
        isGeneral: true,
        isReassign: false,
      };

      this.dialog.open(UploadAssetsDialogComponent, {
        width: '560px',
        data,
        autoFocus: false,
      });
    }
  }

  async saveRenameChangeAsset(newName: string, index: number) {
    const updatedAsset: NotableAssetForUpdate = {
      name: newName,
    };
    await this.assetsService.updateOne(this.assetsToDisplay[index]._id, updatedAsset);
  }

  async removeItem(assetKey: string, index: number) {
    await this.assetsService.deleteMany([this.assetsToDisplay[index]._id]);
  }

  async saveItemBackgroundTextPosition(item: NotableAssetDisplayed, backgroundTextPosition: BackgroundTextPosition) {
    this.assetsService.updateOne(item._id, { backgroundTextPosition }, { skipTriggerChange: true });
  }
}
