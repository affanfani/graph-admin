import { Component, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { SortColumnType } from 'src/app/shared/components/sort-by-column-name/sort-by-column-name.component';
import { StatusEntity } from 'src/app/shared/components/sort-by-status/sort-by-status.component';
import {
  UploadAssetDialogData,
  UploadAssetsDialogComponent,
} from 'src/app/shared/components/upload-assets-dialog/upload-assets-dialog.component';
import { Asset, AssetStatus, AssetTab, AssetType } from 'src/app/shared/models/asset';
import { NotableAsset } from 'src/app/shared/models/notable';
import { PagedResponse } from 'src/app/shared/models/paged-response';
import { TableQueryParams } from 'src/app/shared/models/table-query-params';
import { AssetResponseDto, AssetsService } from 'src/app/shared/services/assets.service';
import {
  SoundtrackAssetsCategory,
  SoundtrackCategoryService,
} from 'src/app/shared/services/soundtrack-category.service';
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
  displayedColumns = ['select', 'name', 'category', 'notableInfo', 'status', 'createdAt'];
  assetType = AssetType;
  assetTabs = AssetTab;
  currentTab: AssetTab;
  dialogRef: MatDialogRef<UploadAssetsDialogComponent, UploadAssetsDialogComponent>;
  partialAssets: AssetResponseDto[] = [];
  constantsAssetTab = Constants.assetsTabs;
  sortColumnType = SortColumnType;
  soundtrackCategoriesGroupAll: SoundtrackAssetsCategory[] = [];
  statusEntity = StatusEntity;

  constructor(
    private assetsService: AssetsService,
    private soundtrackCategoryService: SoundtrackCategoryService,
    public tabService: TabService,
    public dialog: MatDialog
  ) {
    super(assetsService, Constants.assetsTabs.soundtracks);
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

    this.soundtrackCategoryService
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
      assetTab: this.currentTab,
    });
    this.soundtrackCategoriesGroupAll = await this.soundtrackCategoryService.getSoundtracksCategories(1000);
    this.partialAssets = data.data.map((item) => {
      const asset: AssetResponseDto = {
        _id: item._id,
        name: item.name,
        type: item.type,
        ...(item?.key && { key: item.url }),
      };
      return asset;
    });
    return data;
  }

  async changeTab(tab: AssetTab) {
    this.currentTab = tab;
    this.clearSelection();
    await this.reloadData();
  }

  isGeneralTab() {
    return this.currentTab === AssetTab.GENERAL;
  }

  openUploadDialog() {
    const data: UploadAssetDialogData = {
      assetType: AssetType.audio,
      isGeneral: this.isGeneralTab(),
      showCloseIcon: false,
      isReassign: false,
    };

    this.dialogRef = this.dialog.open(UploadAssetsDialogComponent, {
      width: '560px',
      data,
      autoFocus: false,
    });
  }

  async saveItemRename(newName: string, id: string) {
    this.assetsService.updateOne(id, { name: newName });
  }
}
