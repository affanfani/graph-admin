import { Component, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Admin, AdminStatus } from '../../../shared/models/admin';
import { AdminService } from '../../../shared/services/admin-user.service';
import { TabService } from '../../../shared/services/tab.service';
import { DataTableComponent } from '../../../shared/components/data-table.component';
import { PagedResponse } from '../../../shared/models/paged-response';
import { TableQueryParams } from '../../../shared/models/table-query-params';
import { Constants } from '../../../shared/utils/constants';

@UntilDestroy()
@Component({
  selector: 'app-overview-superadmins',
  templateUrl: './overview-superadmins.component.html',
  styleUrls: ['./overview-superadmins.component.scss'],
})
export class OverviewSuperadminsComponent extends DataTableComponent<Admin> implements OnInit {
  adminStatuses = { ...AdminStatus };
  error: any;
  displayedColumns = ['firstName', 'status', 'lastActivity', 'email', 'createdAt'];

  constructor(private adminUserService: AdminService, public tabService: TabService) {
    super(adminUserService, Constants.overviewTabs.superadmins, false);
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
    const response = await this.adminUserService.getSuperadmins();
    
    // Since we're getting all superadmins at once, we need to handle search/filtering locally
    let filteredData = response.data || [];
    
    // Apply search filter if present
    if (params.search) {
      const searchLower = params.search.toLowerCase();
      filteredData = filteredData.filter(admin => 
        admin.firstName?.toLowerCase().includes(searchLower) ||
        admin.lastName?.toLowerCase().includes(searchLower) ||
        admin.email?.toLowerCase().includes(searchLower) ||
        admin.status?.toLowerCase().includes(searchLower)
      );
    }

    return {
      data: filteredData,
      total: filteredData.length
    };
  }
}