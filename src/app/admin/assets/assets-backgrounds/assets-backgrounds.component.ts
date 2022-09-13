import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import {
  AssetType,
  UploadAssetsDialogComponent,
} from 'src/app/shared/components/upload-assets-dialog/upload-assets-dialog.component';
import { Asset, AssetStatus } from 'src/app/shared/models/asset';
import { Notable } from 'src/app/shared/models/notable';
import { PagedResponse } from 'src/app/shared/models/paged-response';
import { TableQueryParams } from 'src/app/shared/models/table-query-params';
import { AssetsService } from 'src/app/shared/services/assets.service';
import { TabService } from 'src/app/shared/services/tab.service';
import { Constants } from 'src/app/shared/utils/constants';

export interface UploadBackgroundVideosFromManagerDialog {
  assetType: AssetType;
  user?: Notable;
}

@UntilDestroy()
@Component({
  selector: 'app-assets-backgrounds',
  templateUrl: './assets-backgrounds.component.html',
  styleUrls: ['./assets-backgrounds.component.scss'],
})
export class AssetsBackgroundsComponent extends DataTableComponent<Asset> implements OnInit {
  assetStatus = AssetStatus;
  error: any;
  displayedColumns = ['select', 'name', 'preview', 'status', 'notableInfo', 'createdAt'];
  assetType = AssetType;

  constructor(private assetsService: AssetsService, public tabService: TabService, public dialog: MatDialog) {
    super(assetsService, Constants.assetsTabs.backgrounds);
  }

  async ngOnInit() {
    super.ngOnInit();

    this.assetsService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(() => {
        this.reloadData();
      });
  }

  async fetchData(params: TableQueryParams): Promise<PagedResponse<Asset>> {
    const data = await this.assetsService.getAll({
      ...params,
      assetType: AssetType.video,
    });
    return data;
  }

  openUploadDialog() {
    const data: UploadBackgroundVideosFromManagerDialog = {
      assetType: AssetType.video,
    };

    this.dialog.open(UploadAssetsDialogComponent, {
      width: '560px',
      data,
      autoFocus: false,
    });
  }
}
