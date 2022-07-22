import { Component, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { AdminType } from 'src/app/shared/models/admin';
import { PagedResponse } from 'src/app/shared/models/paged-response';
import { TableQueryParams } from 'src/app/shared/models/table-query-params';
import { Report } from 'src/app/shared/models/report';
import { OverviewService } from 'src/app/shared/services/overview.service';
import { ReportService } from 'src/app/shared/services/report.service';
import { ToastService } from 'src/app/shared/services/toast.service';
import { UserService } from 'src/app/shared/services/user.service';
import { UserStatus } from 'src/app/shared/models/user';

@UntilDestroy()
@Component({
  selector: 'app-overview-customers',
  templateUrl: './overview-customers.component.html',
  styleUrls: ['./overview-customers.component.scss'],
})
export class OverviewCustomersComponent extends DataTableComponent<Report> implements OnInit {
  userStatuses = { ...UserStatus };
  error: any;
  displayedColumns = ['select', 'firstName', 'email', 'status', 'comingFrom', 'reason', 'comment'];

  constructor(
    public overviewService: OverviewService,
    private toast: ToastService,
    private reportService: ReportService,
    private userService: UserService
  ) {
    super(reportService, overviewService);
  }

  async ngOnInit() {
    super.ngOnInit();

    this.reportService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(() => {
        this.reloadData();
      });
  }

  async fetchData(params: TableQueryParams): Promise<PagedResponse<Report>> {
    const data = await this.reportService.getAll({
      ...params,
      adminType: AdminType.CONCIERGE,
    });

    await this.reportService.getAll(params);
    return data;
  }

  async changeCustomerStatus(customerId: string, status: UserStatus) {
    try {
      this.error = null;
      this.isLoading = true;

      await this.reportService.updateOne(customerId, { status });

      this.toast.show('User updated');
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }

  async changeManyCustomersStatus(status: UserStatus) {
    try {
      this.error = null;
      this.isLoading = true;

      await this.reportService.updateManyStatus(this.selection.selected, status);
      this.toast.show('Users updated');
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }
}
