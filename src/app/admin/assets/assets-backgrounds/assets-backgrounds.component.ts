import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { SortColumnType } from 'src/app/shared/components/sort-by-column-name/sort-by-column-name.component';
import { StatusEntity } from 'src/app/shared/components/sort-by-status/sort-by-status.component';
import { Asset, AssetStatus, AssetType, BackgroundTextPosition, BackgroundType } from 'src/app/shared/models/asset';
import { PagedResponse } from 'src/app/shared/models/paged-response';
import { TableQueryParams } from 'src/app/shared/models/table-query-params';
import { AssetsService } from 'src/app/shared/services/assets.service';
import { TabService } from 'src/app/shared/services/tab.service';
import { Constants } from 'src/app/shared/utils/constants';
import { BackgroundUploadDialogComponent } from '../../../shared/components/background-upload-dialog/background-upload-dialog.component';
import { AuthService } from 'src/app/shared/services/auth.service';
import { AdminType } from 'src/app/shared/models/admin';

@UntilDestroy()
@Component({
  selector: 'app-assets-backgrounds',
  templateUrl: './assets-backgrounds.component.html',
  styleUrls: ['./assets-backgrounds.component.scss'],
})
export class AssetsBackgroundsComponent extends DataTableComponent<Asset> implements OnInit {
  assetStatus = AssetStatus;
  error: any;

  superadminColumns = [
    'select',
    'name',
    'backgroundTextPosition',
    'intro',
    'loop',
    'staticImage',
    'outro',
    'status',
    'backgroundType',
    'notableInfo',
    'createdAt',
  ];
  brokerColumns = [
    'select',
    'name',
    'backgroundTextPosition',
    'intro',
    'staticImage',
    'outro',
    'status',
    'notableInfo',
    'createdAt',
  ];
  displayedColumns: string[] = this.superadminColumns;

  assetType = AssetType;
  constantsAssetTab = Constants.assetsTabs;
  sortColumnType = SortColumnType;
  statusEntity = StatusEntity;
  BackgroundTextPosition = BackgroundTextPosition;
  AdminType = AdminType;
  BackgroundType = BackgroundType;

  adminType: AdminType;

  backgroundTypeColors = {
    [BackgroundType.DYNAMIC_LEGACY]: 'active',
    [BackgroundType.STATIC]: 'inactive',
  };

  constructor(
    private authService: AuthService,
    private assetsService: AssetsService,
    public tabService: TabService,
    public dialog: MatDialog
  ) {
    super(assetsService, Constants.assetsTabs.backgrounds, true);
    this.adminType = this.authService.user.type;
    if (this.adminType !== AdminType.SUPERADMIN) {
      this.displayedColumns = this.brokerColumns;
    }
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
      column: 'createdAt',
      sortOrder: 'desc',
      ...params,
      assetType: AssetType.backgroundVideo,
    });
    return data;
  }

  openUploadDialog() {
    this.dialog.open(BackgroundUploadDialogComponent, {
      maxWidth: '95vw',
      maxHeight: '95vh',
      data: {
        mode: 'add',
      },
      autoFocus: false,
    });
  }

  async saveItemRename(newName: string, id: string) {
    // TODO: find a way to pass variable asset in table with saving and without trigger change
    this.assetsService.updateOne(id, { name: newName });
  }

  async saveItemBackgroundTextPosition(item: Asset) {
    this.assetsService.updateAsset(item._id, { asset: { backgroundTextPosition: item.backgroundTextPosition } });
  }
}
