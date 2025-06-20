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
import { FileDetails, UploadComponent } from 'src/app/shared/components/upload/upload.component';
import { Asset, AssetType, BackgroundTextPosition } from 'src/app/shared/models/asset';
import {
  ApplicantSceneAsset,
  Notable,
  NotableAssetDisplayed,
  NotableAssetForUpdate,
} from 'src/app/shared/models/notable';
import { AssetsService } from 'src/app/shared/services/assets.service';
import { ConfirmationService } from 'src/app/shared/services/confirmation.service';
import { NotableService } from 'src/app/shared/services/notable.service';
import { ToastService } from 'src/app/shared/services/toast.service';

@Component({
  selector: 'app-notable-unassigned-scenes',
  templateUrl: './notable-unassigned-scenes.component.html',
  styleUrls: ['./notable-unassigned-scenes.component.scss'],
})
export class NotableUnassigedScenesComponent implements OnInit, OnChanges {
  @Input() notable: Notable;
  @Input() assetType: AssetType;

  AssetType = AssetType;
  headerText: string;
  emptyAssetsText: string;
  assetsToDisplay: any[] = [];
  isUploadModalOpen = false;
  uploadedFile: FileDetails | null = null;


  constructor(
    public dialog: MatDialog,
    private assetsService: AssetsService,
    private notableService: NotableService,
    private confirmService: ConfirmationService,
    private toast: ToastService
  ) {}

  ngOnInit() {
    console.log('notable assets', this.notable?.notableSceneAssets);
    switch (this.assetType) {
      case AssetType.audio:
        this.headerText = 'Custom Soundtracks';
        this.emptyAssetsText = 'There are no custom soundtracks.';
        this.assetsToDisplay = this.notable?.soundtracks;
        break;
      case AssetType.backgroundVideo:
        this.headerText = 'Unassigned Assets';
        this.emptyAssetsText = 'There are no unassigned assets';
        this.assetsToDisplay = this.notable?.backgrounds;
        break;
      case AssetType.unassignedScenes:
        this.headerText = 'Unassigned Scenes';
        this.emptyAssetsText = 'There are no unassigned scenes ';
        this.assetsToDisplay = this.notable?.notableSceneAssets;
        break;

      default:
        break;
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    console.log("changes", changes)
    console.log("this.assetType", this.assetType)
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
      case AssetType.unassignedScenes:
        this.assetsToDisplay = changes.notable.currentValue?.notableSceneAssets;
        break;
      default:
        break;
    }
  }

  openUploadDialog() {
    this.isUploadModalOpen = true;
  }

  closeUploadModal() {
    this.isUploadModalOpen = false;
  }

  async onFileUploaded(fileDetails: FileDetails) {
    this.uploadedFile = fileDetails;
    console.log('File uploaded:', fileDetails);
    const updatedNotable = await this.notableService.getOne(this.notable._id);
    this.notable = updatedNotable;
  switch (this.assetType) {
    case AssetType.audio:
      this.assetsToDisplay = updatedNotable.soundtracks;
      break;
    case AssetType.backgroundVideo:
      this.assetsToDisplay = updatedNotable.backgrounds;
      break;
    case AssetType.unassignedScenes:
      this.assetsToDisplay = updatedNotable.notableSceneAssets;
      break;
    case AssetType.brush:
      this.assetsToDisplay = updatedNotable.brushes;
      break;
  }
    
    // Handle the uploaded file here
    // You can save it to a service, send it to an API, etc.
  }

  async removeItem(assetKey: string, index: number) {
    const assetId = this.assetsToDisplay[index]?._id;
    if (assetId) {
      await this.assetsService.deleteMany([assetId]);
      this.assetsToDisplay.splice(index, 1); // Update local UI
      this.toast.show('Scene asset removed');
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

  deleteBackgroundVideo(asset: NotableAssetDisplayed) {
    this.confirmService.confirm({
      onSuccess: async () => {
        await this.notableService.updateOne(this.notable._id, {
          deleteNotableSceneAssetId: asset._id,
        });
        this.toast.show('Asset deleted');
      },
      actionMessage: 'Delete video',
      message: 'This action cannot be undone.',
      title: `Remove ${asset.name} from video files?`,
    });
  }

  async downloadAsset(url: string, filename: string, mimetype: string) {
    if (mimetype.startsWith('video')) {
      try {
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`Failed to fetch asset: ${response.statusText}`);
        }

        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = objectUrl;
        link.download = filename;
        link.click();

        URL.revokeObjectURL(objectUrl); // Cleanup
      } catch (error) {
        console.error('Download failed:', error);
      }
    } else {
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.target = '_blank'; // optional, avoids popup blockers sometimes
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

  async saveRenameChangeAsset(newName: string, index: number) {
    const updatedAsset: NotableAssetForUpdate = {
      name: newName,
    };
    await this.assetsService.updateOne(this.assetsToDisplay[index]._id, updatedAsset);
  }

  async saveItemBackgroundTextPosition(item: NotableAssetDisplayed, backgroundTextPosition: BackgroundTextPosition) {
    this.assetsService.updateOne(item._id, { backgroundTextPosition }, { skipTriggerChange: true });
  }
}
