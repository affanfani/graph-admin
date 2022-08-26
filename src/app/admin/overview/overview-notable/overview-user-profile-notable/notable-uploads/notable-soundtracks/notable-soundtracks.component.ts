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
  selector: 'app-notable-soundtracks',
  templateUrl: './notable-soundtracks.component.html',
  styleUrls: ['./notable-soundtracks.component.scss'],
})
export class NotableSoundtracksComponent implements OnInit {
  @Input() user: Notable;

  constructor(public dialog: MatDialog, private notableService: NotableService) {}

  ngOnInit() {}

  openUploadDialog() {
    const data: UploadSoundtracksDialog = {
      user: this.user,
      uploadAssetType: UploadAssetType.audio,
    };

    this.dialog.open(UploadAssetsDialogComponent, {
      width: '560px',
      data,
      autoFocus: false,
    });
  }

  async saveRenameChangeSoundtrack(newName: string, index: number) {
    const updatedSoundtrack: NotableAssetForUpdate = {
      key: this.user.soundtracksKeys[index].key,
      name: newName,
      action: 'update',
    };
    await this.notableService.updateOne(this.user._id, { soundtrack: updatedSoundtrack });
  }

  async removeItem(soundtrackKey: string, index: number) {
    const updatedSoundtrack: NotableAssetForUpdate = {
      key: this.user.soundtracksKeys[index].key,
      name: this.user.soundtracksKeys[index].name,
      action: 'delete',
    };
    await this.notableService.updateOne(this.user._id, { soundtrack: updatedSoundtrack });
  }
}
