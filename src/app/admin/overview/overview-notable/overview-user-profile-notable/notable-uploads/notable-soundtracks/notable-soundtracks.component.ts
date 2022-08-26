import { Component, Input, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import {
  UploadSoundtracksDialog,
  UploadSoundtracksDialogComponent,
} from 'src/app/shared/components/upload-soundtracks-dialog/upload-soundtracks-dialog.component';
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
    };

    this.dialog.open(UploadSoundtracksDialogComponent, {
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
