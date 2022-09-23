import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import {
  UploadAssetDialogData,
  UploadAssetsDialogComponent,
} from 'src/app/shared/components/upload-assets-dialog/upload-assets-dialog.component';
import { Asset, AssetStatus, AssetTab, AssetType } from 'src/app/shared/models/asset';
import { PagedResponse } from 'src/app/shared/models/paged-response';
import { TableQueryParams } from 'src/app/shared/models/table-query-params';
import { AssetsService } from 'src/app/shared/services/assets.service';
import { TabService } from 'src/app/shared/services/tab.service';
import { Constants } from 'src/app/shared/utils/constants';

@UntilDestroy()
@Component({
  selector: 'app-assets-brushes',
  templateUrl: './assets-brushes.component.html',
  styleUrls: ['./assets-brushes.component.scss'],
})
export class AssetsBrushesComponent extends DataTableComponent<Asset> implements OnInit {
  assetStatus = AssetStatus;
  error: any;
  displayedColumns = ['select', 'name', 'preview', 'status', 'notableInfo', 'createdAt'];
  assetType = AssetType;
  assetTabs = AssetTab;
  currentTab: AssetTab;

  constructor(private assetsService: AssetsService, public tabService: TabService, public dialog: MatDialog) {
    super(assetsService, Constants.assetsTabs.brushes);
    this.currentTab = AssetTab.GENERAL;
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
      assetType: AssetType.brush,
      assetTab: this.currentTab,
    });
    return data;
  }

  async changeTab(tab: AssetTab) {
    this.currentTab = tab;
    await this.reloadData();
  }

  openUploadDialog() {
    const data: UploadAssetDialogData = {
      assetType: AssetType.brush,
      isGeneral: this.currentTab === AssetTab.GENERAL ? true : false,
    };

    this.dialog.open(UploadAssetsDialogComponent, {
      width: '560px',
      data,
      autoFocus: false,
    });
  }

  async saveItemRename(newName: string, id: string) {
    this.assetsService.updateOne(id, { name: newName });
  }
}
