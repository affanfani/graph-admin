import { AfterViewInit, Component, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { untilDestroyed } from '@ngneat/until-destroy';
import { ToastService } from 'src/app/shared/services/toast.service';
import { DataTableComponent } from '../../../shared/components/data-table.component';
import { PagedResponse } from '../../../shared/models/paged-response';
import { TableQueryParams } from '../../../shared/models/table-query-params';
import { Admin, AdminStatus, AdminType, Concierge } from '../../../shared/models/user';
import { AdminUserService } from '../../../shared/services/admin-user.service';
import { OverviewService } from '../../../shared/services/overview.service';

@Component({
  selector: 'app-overview-concierge',
  templateUrl: './overview-concierge.component.html',
  styleUrls: ['./overview-concierge.component.scss'],
})
export class OverviewConciergeComponent extends DataTableComponent<Admin> implements OnInit, AfterViewInit {
  adminStatuses = { ...AdminStatus };
  error: any;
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

  constructor(
    private adminUserService: AdminUserService,
    public overviewService: OverviewService,
    private toast: ToastService
  ) {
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
    const data = await this.adminUserService.getAll({
      ...params,
      adminTypeFilter: AdminType.CONCIERGE,
    });
    return data;
  }

  async changeAdminStatus(id: string, status: AdminStatus) {
    try {
      this.error = null;
      this.isLoading = true;

      await this.adminUserService.updateOne(id, { status });
      this.toast.show('User updated');
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }

  async changeMultipleAdminStatus(status: AdminStatus) {
    try {
      this.error = null;
      this.isLoading = true;

      for (const item of this.selection.selected) {
        await this.adminUserService.updateOne(item, { status });
      }
      this.toast.show('Users updated');
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }
}
