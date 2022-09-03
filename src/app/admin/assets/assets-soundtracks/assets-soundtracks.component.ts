import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { AssetType } from 'src/app/shared/components/upload-assets-dialog/upload-assets-dialog.component';
import { Asset } from 'src/app/shared/models/asset';
import { AssetStatus } from 'src/app/shared/models/notable';
import { PagedResponse } from 'src/app/shared/models/paged-response';
import { TableQueryParams } from 'src/app/shared/models/table-query-params';
import { AssetsService } from 'src/app/shared/services/asset.service';
import { TabService } from 'src/app/shared/services/tab.service';
import { Constants } from 'src/app/shared/utils/constants';

@UntilDestroy()
@Component({
  selector: 'app-assets-soundtracks',
  templateUrl: './assets-soundtracks.component.html',
  styleUrls: ['./assets-soundtracks.component.scss'],
})
export class AssetsSoundtracksComponent extends DataTableComponent<Asset> implements OnInit {
  assetStatus = AssetStatus;
  error: any;
  displayedColumns = ['select', 'name', 'preview', 'status', 'notableInfo', 'createdAt'];
  assetType = AssetType;

  constructor(private assetsService: AssetsService, public tabService: TabService, public dialog: MatDialog) {
    super(assetsService, Constants.assetsTabs.soundtracks);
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
      assetType: AssetType.audio,
    });
    return data;
  }

  openAddAdminDialog() {
    // this.dialog.open(AddAdminDialogComponent, {
    //   width: '560px',
    //   data: {
    //     profilePictureUrl: '',
    //     firstName: '',
    //     lastName: '',
    //     email: '',
    //   },
    // });
  }
}
