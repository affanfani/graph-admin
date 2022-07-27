import { Component, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Admin, AdminStatus, AdminType } from 'src/app/shared/models/admin';
import { Constants } from '../../../shared/utils/constants';
import { DataTableComponent } from '../../../shared/components/data-table.component';
import { PagedResponse } from '../../../shared/models/paged-response';
import { TableQueryParams } from '../../../shared/models/table-query-params';
import { AdminUserService } from '../../../shared/services/admin-user.service';
import { OverviewService } from '../../../shared/services/overview.service';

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

  constructor(private adminUserService: AdminUserService, public overviewService: OverviewService) {
    super(adminUserService, Constants.overviewTabs.concierge);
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
}
