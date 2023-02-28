import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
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
  @Input() user: Notable;
  @Input() assetType: AssetType;

  headerText: string;
  emptyAssetsText: string;
  assetsToDisplay: NotableAssetDisplayed[];

  constructor(public dialog: MatDialog, private assetsService: AssetsService) {}

  ngOnInit() {
    switch (this.assetType) {
      case AssetType.audio:
        this.headerText = 'Custom Soundtracks';
        this.emptyAssetsText = 'There are no custom soundtracks.';
        this.assetsToDisplay = this.user?.soundtracks;
        break;
      case AssetType.backgroundVideo:
        this.headerText = 'Background videos';
        this.emptyAssetsText = 'There are no background videos';
        this.assetsToDisplay = this.user?.backgroundVideos;
        break;
      case AssetType.brush:
        this.headerText = 'Custom brushes';
        this.emptyAssetsText = 'There are no custom brushes ';
        this.assetsToDisplay = this.user?.brushes;
        break;

      default:
        break;
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    switch (this.assetType) {
      case AssetType.audio:
        this.assetsToDisplay = changes.user.currentValue?.soundtracks;
        break;
      case AssetType.backgroundVideo:
        this.assetsToDisplay = changes.user.currentValue?.backgroundVideos;
        break;
      case AssetType.brush:
        this.assetsToDisplay = changes.user.currentValue?.brushes;
        break;

      default:
        break;
    }
  }

  openUploadDialog() {
    const data: UploadAssetDialogData = {
      user: this.user,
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

  async saveRenameChangeAsset(newName: string, index: number) {
    const updatedAsset: NotableAssetForUpdate = {
      name: newName,
    };
    await this.assetsService.updateOne(this.assetsToDisplay[index]._id, updatedAsset);
  }

  async removeItem(assetKey: string, index: number) {
    await this.assetsService.deleteOne(this.assetsToDisplay[index]._id);
  }

  async saveItemBackgroundTextPosition(item: NotableAssetDisplayed, backgroundTextPosition: BackgroundTextPosition) {
    this.assetsService.updateOne(item._id, { backgroundTextPosition }, { skipTriggerChange: true });
  }
}
