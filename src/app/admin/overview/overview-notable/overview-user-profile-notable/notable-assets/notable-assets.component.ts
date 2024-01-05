import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { take } from 'rxjs';
import {
  BackgroundUploadDialogComponent,
  BackgroundUploadDialogData,
} from 'src/app/shared/components/background-upload-dialog/background-upload-dialog.component';
import { ConfirmationDialogComponent } from 'src/app/shared/components/confirmation-dialog/confirmation-dialog.component';
import {
  UploadAssetDialogData,
  UploadAssetsDialogComponent,
} from 'src/app/shared/components/upload-assets-dialog/upload-assets-dialog.component';
import { Asset, AssetStatus, AssetType, BackgroundTextPosition } from 'src/app/shared/models/asset';
import { Notable, NotableAssetDisplayed, NotableAssetForUpdate } from 'src/app/shared/models/notable';
import { AssetsService } from 'src/app/shared/services/assets.service';
import { ConfirmationService } from 'src/app/shared/services/confirmation.service';
import { ToastService } from 'src/app/shared/services/toast.service';

@Component({
  selector: 'app-notable-assets',
  templateUrl: './notable-assets.component.html',
  styleUrls: ['./notable-assets.component.scss'],
})
export class NotableAssetsComponent implements OnInit, OnChanges {
  @Input() notable: Notable;
  @Input() assetType: AssetType;

  AssetStatus = AssetStatus;
  AssetType = AssetType;
  headerText: string;
  emptyAssetsText: string;
  assetsToDisplay: NotableAssetDisplayed[] = [];

  constructor(
    public dialog: MatDialog,
    private assetsService: AssetsService,
    private confirmService: ConfirmationService,
    private toast: ToastService
  ) {}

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
        this.assetsToDisplay = this.notable?.backgrounds;
        console.log('this.assetsToDisplay', this.assetsToDisplay);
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
        this.assetsToDisplay = changes.notable.currentValue?.backgrounds;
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

  editBackgroundVideo(asset: NotableAssetDisplayed) {
    this.dialog
      .open(BackgroundUploadDialogComponent, {
        maxWidth: '95vw',
        maxHeight: '95vh',
        data: {
          asset,
          notableId: this.notable._id,
          mode: 'edit',
        } as BackgroundUploadDialogData,
        autoFocus: false,
      })
      .afterClosed();
  }

  disableBackgroundVideo(asset: NotableAssetDisplayed) {
    this.confirmService.confirm({
      title: `${asset.status === AssetStatus.SHOWING ? 'Disable' : 'Enable'} ${asset.name} from video files`,
      message: `Are you sure you want to ${asset.status === AssetStatus.SHOWING ? 'disable' : 'enable'} ${
        asset.name
      } from video files? This will ${asset.status === AssetStatus.SHOWING ? 'hide' : 'unhide'} the asset.`,
      actionMessage: `${asset.status === AssetStatus.SHOWING ? 'Disable' : 'Enable'}`,
      onSuccess: async () => {
        try {
          await this.assetsService.updateOne(asset._id, {
            status: asset.status === AssetStatus.SHOWING ? AssetStatus.DISABLED : AssetStatus.SHOWING,
          });
          this.toast.showSuccess(
            `Video ${asset.name} ${asset.status === AssetStatus.SHOWING ? 'disableb' : 'enabled'}.`
          );
        } catch (e) {
          this.toast.showError(e);
        } finally {
        }
      },
    });
  }

  deleteBackgroundVideo(asset: NotableAssetDisplayed) {
    this.confirmService.confirm({
      onSuccess: async () => {
        await this.assetsService.deleteMany([asset._id]);
        this.toast.show('Asset deleted');
      },
      actionMessage: 'Delete video',
      message: 'This action cannot be undone.',
      title: `Remove ${asset.name} from video files?`,
    });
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
