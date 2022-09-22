import { Component, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Constants } from '../../../shared/utils/constants';
import { MatDialog } from '@angular/material/dialog';
import { AddAdminDialogComponent } from '../../../shared/components/add-admin-dialog/add-admin-dialog.component';
import { Admin, AdminStatus, AdminType } from '../../../shared/models/admin';
import { DataTableComponent } from '../../../shared/components/data-table.component';
import { PagedResponse } from '../../../shared/models/paged-response';
import { TableQueryParams } from '../../../shared/models/table-query-params';
import { AdminUserService } from '../../../shared/services/admin-user.service';
import { TabService } from '../../../shared/services/tab.service';

@UntilDestroy()
@Component({
  selector: 'app-overview-concierge',
  templateUrl: './overview-concierge.component.html',
  styleUrls: ['./overview-concierge.component.scss'],
})
export class OverviewConciergeComponent extends DataTableComponent<Admin> implements OnInit {
  adminStatuses = { ...AdminStatus };
  error: any;
  displayedColumns = ['select', 'firstName', 'status', 'lastActivity', 'clients', 'averageTake', 'brokers', 'earnings'];

  constructor(private adminUserService: AdminUserService, public tabService: TabService, public dialog: MatDialog) {
    super(adminUserService, Constants.overviewTabs.concierges);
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

  async fetchData(params: TableQueryParams): Promise<PagedResponse<Admin>> {
    const data = await this.adminUserService.getAll({
      ...params,
      adminType: AdminType.CONCIERGE,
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
        type: AdminType.CONCIERGE,
        email: '',
      },
    });
  }
}
