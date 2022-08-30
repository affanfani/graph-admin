import { Component, Input, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import {
  UploadAssetsDialogComponent,
  UploadAssetType,
  UploadSoundtracksDialog,
} from 'src/app/shared/components/upload-assets-dialog/upload-assets-dialog.component';
import { Notable, NotableAsset, NotableAssetForUpdate } from 'src/app/shared/models/notable';
import { NotableService } from 'src/app/shared/services/notable.service';

@Component({
  selector: 'app-notable-assets',
  templateUrl: './notable-assets.component.html',
  styleUrls: ['./notable-assets.component.scss'],
})
export class NotableAssetsComponent implements OnInit {
  @Input() user: Notable;
  @Input() uploadAssetType: UploadAssetType;

  allUploadAssetType = UploadAssetType;
  headerText: string;
  emptyAssetsText: string;
  assetsToDisplay: NotableAsset[];

  constructor(public dialog: MatDialog, private notableService: NotableService) {}

  ngOnInit() {
    switch (this.uploadAssetType) {
      case UploadAssetType.audio:
        this.headerText = 'Custom Soundtracks';
        this.emptyAssetsText = 'There are no custom soundtracks.';
        this.assetsToDisplay = this.user?.soundtracks;
        break;
      case UploadAssetType.video:
        this.headerText = 'Background videos';
        this.emptyAssetsText = 'There are no background videos';
        this.assetsToDisplay = this.user?.backgroundVideos;
        break;

      default:
        break;
    }
  }

  openUploadDialog() {
    const data: UploadSoundtracksDialog = {
      user: this.user,
      uploadAssetType: this.uploadAssetType,
    };

    this.dialog.open(UploadAssetsDialogComponent, {
      width: '560px',
      data,
      autoFocus: false,
    });
  }

  async saveRenameChangeAsset(newName: string, index: number) {
    const updatedAsset: NotableAssetForUpdate = {
      key:
        this.uploadAssetType === UploadAssetType.audio
          ? this.user.soundtracksKeys[index].key
          : this.user.backgroundVideosKeys[index].key,
      name: newName,
      action: 'update',
    };
    const keyToUpdate =
      this.uploadAssetType === UploadAssetType.audio ? { soundtrack: updatedAsset } : { backgroundVideo: updatedAsset };
    await this.notableService.updateOne(this.user._id, keyToUpdate);
  }

  async removeItem(assetKey: string, index: number) {
    const updatedAsset: NotableAssetForUpdate = {
      key:
        this.uploadAssetType === UploadAssetType.audio
          ? this.user.soundtracksKeys[index].key
          : this.user.backgroundVideosKeys[index].key,
      name:
        this.uploadAssetType === UploadAssetType.audio
          ? this.user.soundtracksKeys[index].name
          : this.user.backgroundVideosKeys[index].name,
      action: 'delete',
    };
    const keyToUpdate =
      this.uploadAssetType === UploadAssetType.audio ? { soundtrack: updatedAsset } : { backgroundVideo: updatedAsset };
    await this.notableService.updateOne(this.user._id, keyToUpdate);
  }
}
