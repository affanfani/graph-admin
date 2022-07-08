import { Component, OnInit } from '@angular/core';
import { untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { AdminType } from 'src/app/shared/models/admin';
import { PagedResponse } from 'src/app/shared/models/paged-response';
import { TableQueryParams } from 'src/app/shared/models/table-query-params';
import { Report } from 'src/app/shared/models/report';
import { NotableService } from 'src/app/shared/services/notable.service';
import { OverviewService } from 'src/app/shared/services/overview.service';
import { ReportService } from 'src/app/shared/services/report.service';
import { ToastService } from 'src/app/shared/services/toast.service';
import { UserService } from 'src/app/shared/services/user.service';
import { UserStatus } from 'src/app/shared/models/user';

@Component({
  selector: 'app-overview-customers',
  templateUrl: './overview-customers.component.html',
  styleUrls: ['./overview-customers.component.scss'],
})
export class OverviewCustomersComponent extends DataTableComponent<Report> implements OnInit {
  userStatuses = { ...UserStatus };
  error: any;
  displayedColumns = ['select', 'profilePictureUrl', 'email', 'status', 'comingFrom', 'reason', 'comment'];

  constructor(
    public overviewService: OverviewService,
    private toast: ToastService,
    private reportService: ReportService,
    private notableService: NotableService,
    private userService: UserService
  ) {
    super(reportService);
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

    const reports = await this.reportService.getAll(params);
    console.log('reports :>> ', reports);
    console.log('data :>> ', data);

    return data;
  }

  async changeCustomerStatus(customerId: string, status: UserStatus) {
    try {
      this.error = null;
      this.isLoading = true;

      await this.userService.updateOne(customerId, { status });

      this.toast.show('User updated');
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }

  async changeMultipleCustomersStatus(status: UserStatus) {
    try {
      this.error = null;
      this.isLoading = true;

      for (const item of this.selection.selected) {
        await this.userService.updateOne(item, { status });
      }
      this.toast.show('Users updated');
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }
}
