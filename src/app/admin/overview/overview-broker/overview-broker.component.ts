import { AfterViewInit, Component, OnInit } from '@angular/core';
import { untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { PagedResponse } from 'src/app/shared/models/paged-response';
import { TableQueryParams } from 'src/app/shared/models/table-query-params';
import { Admin, AdminType } from 'src/app/shared/models/user';
import { AdminUserService } from 'src/app/shared/services/admin-user.service';

@Component({
  selector: 'app-overview-broker',
  templateUrl: './overview-broker.component.html',
  styleUrls: ['./overview-broker.component.scss'],
})
export class OverviewBrokerComponent extends DataTableComponent<Admin> implements OnInit, AfterViewInit {
  displayedColumns = [
    'select',
    'profilePictureUrl',
    'status',
    'lastActivity',
    'clients',
    'averageTake',
    'ourTake',
    'earnings',
  ];

  constructor(private adminUserService: AdminUserService) {
    super(adminUserService);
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
    const allAdmins = await this.adminUserService.getAll(params);
    const conciergeAdmins = allAdmins.data.filter((item) => item.type === AdminType.BROKER);
    return { total: conciergeAdmins.length, data: conciergeAdmins };
  }
}
