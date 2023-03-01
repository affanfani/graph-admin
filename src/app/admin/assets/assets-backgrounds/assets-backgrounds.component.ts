import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { SortColumnType } from 'src/app/shared/components/sort-by-column-name/sort-by-column-name.component';
import { StatusEntity } from 'src/app/shared/components/sort-by-status/sort-by-status.component';
import {
  UploadAssetDialogData,
  UploadAssetsDialogComponent,
} from 'src/app/shared/components/upload-assets-dialog/upload-assets-dialog.component';
import { Asset, AssetStatus, AssetType, BackgroundTextPosition } from 'src/app/shared/models/asset';
import { PagedResponse } from 'src/app/shared/models/paged-response';
import { TableQueryParams } from 'src/app/shared/models/table-query-params';
import { AssetsService } from 'src/app/shared/services/assets.service';
import { TabService } from 'src/app/shared/services/tab.service';
import { Constants } from 'src/app/shared/utils/constants';
import { BackgroundUploadDialogComponent } from './background-upload-dialog/background-upload-dialog.component';

@UntilDestroy()
@Component({
  selector: 'app-assets-backgrounds',
  templateUrl: './assets-backgrounds.component.html',
  styleUrls: ['./assets-backgrounds.component.scss'],
})
export class AssetsBackgroundsComponent extends DataTableComponent<Asset> implements OnInit {
  assetStatus = AssetStatus;
  error: any;
  displayedColumns = [
    'select',
    'name',
    'backgroundTextPosition',
    'intro',
    'loop',
    'outro',
    'status',
    'notableInfo',
    'createdAt',
  ];
  assetType = AssetType;
  constantsAssetTab = Constants.assetsTabs;
  sortColumnType = SortColumnType;
  statusEntity = StatusEntity;
  BackgroundTextPosition = BackgroundTextPosition;

  constructor(private assetsService: AssetsService, public tabService: TabService, public dialog: MatDialog) {
    super(assetsService, Constants.assetsTabs.backgrounds, true);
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
      assetType: AssetType.backgroundVideo,
    });
    return data;
  }

  openUploadDialog() {
    this.dialog.open(BackgroundUploadDialogComponent, {
      width: '600px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data: {
        isReassign: false,
      },
      autoFocus: false,
    });
  }

  async saveItemRename(newName: string, id: string) {
    // TODO: find a way to pass variable asset in table with saving and without trigger change
    this.assetsService.updateOne(id, { name: newName });
  }

  async saveItemBackgroundTextPosition(item: Asset) {
    this.assetsService.updateOne(
      item._id,
      { backgroundTextPosition: item.backgroundTextPosition },
      { skipTriggerChange: true }
    );
  }
}
