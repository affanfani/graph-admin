import { Component, OnInit } from '@angular/core';
import { Admin, UserStatus } from '../../../shared/models/user';
import { ConfirmationService } from '../../../shared/services/confirmation.service';
import { ExportService } from '../../../shared/services/export.service';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from '../../../shared/components/data-table.component';
import { AdminUserService } from '../../../shared/services/admin-user.service';
import { PagedResponse } from 'src/app/shared/models/paged-response';
import { TableQueryParams } from 'src/app/shared/models/table-query-params';
import { ToastService } from 'src/app/shared/services/toast.service';

@UntilDestroy()
@Component({
  selector: 'app-admin-user-table',
  templateUrl: './admin-user-table.component.html',
  styleUrls: ['./admin-user-table.component.scss'],
})
export class AdminUserTableComponent extends DataTableComponent<Admin> implements OnInit {
  fetchData(params: TableQueryParams): Promise<PagedResponse<any>> {
    return this.adminUserService.getAll(params);
  }

  displayedColumns = ['email', 'type', 'status', 'joinDate', 'actions'];

  userStatuses = Object.values(UserStatus).map((item) => ({
    label: item,
    value: item,
  }));

  constructor(
    protected adminUserService: AdminUserService,
    private confirmationService: ConfirmationService,
    private toast: ToastService
  ) {
    super(adminUserService);
  }

  ngOnInit() {
    super.ngOnInit();

    this.adminUserService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(() => {
        void this.reloadData();
      });
  }

  deleteUser(userId) {
    this.confirmationService.confirm({
      onSuccess: async () => {
        this.isLoading = true;
        try {
          await this.adminUserService.deleteOne(userId);
          await this.toast.show('Admin user deleted');
        } catch (error) {
          this.error = error;
        }
        this.isLoading = false;
      },
    });
  }
}
