import { AfterViewInit, Component, OnInit } from '@angular/core';
import { untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { PagedResponse } from 'src/app/shared/models/paged-response';
import { TableQueryParams } from 'src/app/shared/models/table-query-params';
import { Admin, AdminType } from 'src/app/shared/models/user';
import { AdminUserService } from 'src/app/shared/services/admin-user.service';

@Component({
  selector: 'app-overview-concierge',
  templateUrl: './overview-concierge.component.html',
  styleUrls: ['./overview-concierge.component.scss'],
})
export class OverviewConciergeComponent extends DataTableComponent<Admin> implements OnInit, AfterViewInit {
  displayedColumns = [
    'select',
    'profilePictureUrl',
    'status',
    'lastActivity',
    'clients',
    'averageTake',
    'brokers',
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
        this.reloadData().then((value) => {
          console.log('value :>> ', value);
        });
      });
  }

  async fetchData(params: TableQueryParams): Promise<PagedResponse<Admin>> {
    const allAdmins = await this.adminUserService.getAll(params);
    const conciergeAdmins = allAdmins.data.filter((item) => item.type === AdminType.CONCIERGE);
    return { total: conciergeAdmins.length, data: conciergeAdmins };
  }
}
