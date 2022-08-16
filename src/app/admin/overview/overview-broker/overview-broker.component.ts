import { AfterViewInit, Component, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MatDialog } from '@angular/material/dialog';

import { OverviewService } from '../../../shared/services/overview.service';
import { DataTableComponent } from '../../../shared/components/data-table.component';
import { PagedResponse } from '../../../shared/models/paged-response';
import { TableQueryParams } from '../../../shared/models/table-query-params';
import { AdminUserService } from '../../../shared/services/admin-user.service';
import { AddAdminDialogComponent } from '../../../shared/components/add-admin-dialog/add-admin-dialog.component';
import { AdminStatus, AdminType, Broker } from '../../../shared/models/admin';
import { Constants } from 'src/app/shared/utils/constants';
import { ViewAsService } from 'src/app/shared/services/view-as.service';

@UntilDestroy()
@Component({
  selector: 'app-overview-broker',
  templateUrl: './overview-broker.component.html',
  styleUrls: ['./overview-broker.component.scss'],
})
export class OverviewBrokerComponent extends DataTableComponent<Broker> implements OnInit, AfterViewInit {
  adminStatuses = { ...AdminStatus };
  error: any;
  displayedColumns = ['select', 'firstName', 'status', 'lastActivity', 'clients', 'averageTake', 'ourTake', 'earnings'];

  constructor(
    private adminUserService: AdminUserService,
    public overviewService: OverviewService,
    public dialog: MatDialog,
    private viewAsService: ViewAsService
  ) {
    super(adminUserService, Constants.overviewTabs.brokers);
  }

  async ngOnInit() {
    super.ngOnInit();

    this.adminUserService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(() => {
        this.reloadData();
      });
  }

  async fetchData(params: TableQueryParams): Promise<PagedResponse<Broker>> {
    const data = await this.adminUserService.getAll({
      ...params,
      adminType: AdminType.BROKER,
      isImpersonate: this.viewAsService.shouldShowBanner || false,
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
        type: AdminType.BROKER,
        email: '',
      },
    });
  }
}
