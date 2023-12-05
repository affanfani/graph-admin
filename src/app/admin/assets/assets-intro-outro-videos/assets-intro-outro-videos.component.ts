import { Component, Input, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { SortColumnType } from 'src/app/shared/components/sort-by-column-name/sort-by-column-name.component';
import { StatusEntity } from 'src/app/shared/components/sort-by-status/sort-by-status.component';
import { Asset, AssetStatus, AssetTab, AssetType } from 'src/app/shared/models/asset';
import { PagedResponse } from 'src/app/shared/models/paged-response';
import { TableQueryParams } from 'src/app/shared/models/table-query-params';
import { AssetsService } from 'src/app/shared/services/assets.service';
import { TabService } from 'src/app/shared/services/tab.service';
import { Constants } from 'src/app/shared/utils/constants';
import { VideoUploadDialogComponent } from '../video-upload-dialog/video-upload-dialog.component';

@UntilDestroy()
@Component({
  selector: 'app-intro-outro-videos',
  templateUrl: './assets-intro-outro-videos.component.html',
  styleUrls: ['./assets-intro-outro-videos.component.scss'],
})
export class AssetsIntroOutroVideosComponent extends DataTableComponent<Asset> implements OnInit {
  @Input() assetType: AssetType;

  displayedColumns = ['select', 'name', 'video', 'status', 'isDefault', 'createdAt'];

  error: any;

  AssetStatus = AssetStatus;
  AssetType = AssetType;
  SortColumnType = SortColumnType;
  StatusEntity = StatusEntity;

  tab: string;

  constructor(private assetsService: AssetsService, public tabService: TabService, public dialog: MatDialog) {
    super(assetsService, Constants.assetsTabs.introVideos, true);
  }

  async ngOnInit() {
    super.ngOnInit();

    this.tab = Constants.assetsTabs[this.assetType === AssetType.backgroundIntroVideo ? 'introVideos' : 'outroVideos'];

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
      assetType: this.assetType,
      assetTab: AssetTab.GENERAL,
    });
    return data;
  }

  openUploadDialog() {
    this.dialog.open(VideoUploadDialogComponent, {
      width: '600px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data: { assetType: this.assetType },
      autoFocus: false,
    });
  }

  async saveItemRename(newName: string, id: string) {
    this.assetsService.updateOne(id, { name: newName });
  }
}
