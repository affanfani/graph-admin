import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AddAdminDialogComponent } from 'src/app/shared/components/add-admin-dialog/add-admin-dialog.component';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { BackgroundVideo, BackgroundVideoStatus } from 'src/app/shared/models/background-videos';
import { PagedResponse } from 'src/app/shared/models/paged-response';
import { TableQueryParams } from 'src/app/shared/models/table-query-params';
import { BackgroundVideoService } from 'src/app/shared/services/background-video.service';
import { TabService } from 'src/app/shared/services/tab.service';
import { Constants } from 'src/app/shared/utils/constants';

@UntilDestroy()
@Component({
  selector: 'app-assets-backgrounds',
  templateUrl: './assets-backgrounds.component.html',
  styleUrls: ['./assets-backgrounds.component.scss'],
})
export class AssetsBackgroundsComponent extends DataTableComponent<BackgroundVideo> implements OnInit {
  backgroundVideoStatuses = BackgroundVideoStatus;
  error: any;
  displayedColumns = ['select', 'name', 'preview', 'status', 'notableId', 'createdAt'];

  constructor(
    private backgroundVideoService: BackgroundVideoService,
    public tabService: TabService,
    public dialog: MatDialog
  ) {
    super(backgroundVideoService, Constants.assetsTabs.backgrounds);
  }

  async ngOnInit() {
    super.ngOnInit();

    this.backgroundVideoService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(() => {
        this.reloadData();
      });
  }

  async fetchData(params: TableQueryParams): Promise<PagedResponse<BackgroundVideo>> {
    const data = await this.backgroundVideoService.getAll({
      ...params,
    });
    return data;
  }

  openAddAdminDialog() {
    this.dialog.open(AddAdminDialogComponent, {
      width: '560px',
      data: {
        profilePictureUrl: '',
        firstName: '',
        lastName: '',
        email: '',
      },
    });
  }
}
