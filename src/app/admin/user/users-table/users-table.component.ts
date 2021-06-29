import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { PagedResponse } from 'src/app/shared/models/paged-response';
import { TableQueryParams } from 'src/app/shared/models/table-query-params';
import { UserStatus } from 'src/app/shared/models/user';
import { ConfirmationService } from 'src/app/shared/services/confirmation.service';
import { ExportService } from 'src/app/shared/services/export.service';
import { ToastService } from 'src/app/shared/services/toast.service';
import { UserService } from 'src/app/shared/services/user.service';
import { TableUtils } from 'src/app/shared/utils/table.utils';

@UntilDestroy()
@Component({
  selector: 'app-users-table',
  templateUrl: './users-table.component.html',
  styleUrls: ['./users-table.component.scss'],
})
export class UsersTableComponent extends DataTableComponent implements OnInit {
  // displayedColumns = ['select', 'profilePictureUrl', 'firstName', 'lastName', 'email', 'createdAt', 'status', 'actions'];
  displayedColumns = ['profilePictureUrl', 'firstName', 'lastName', 'email', 'createdAt', 'status', 'actions'];

  userStatuses = Object.values(UserStatus).map((item) => ({
    label: item,
    value: item,
  }));

  exportLoading = false;

  constructor(
    private userService: UserService,
    private confirmationService: ConfirmationService,
    private exportService: ExportService,
    private toast: ToastService
  ) {
    super();
  }

  async fetchData(params: TableQueryParams): Promise<PagedResponse<any>> {
    return this.userService.getAll(params);
  }

  ngOnInit() {
    super.ngOnInit();

    this.userService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(() => {
        this.reloadData();
      });
  }

  deleteUser(userId) {
    this.confirmationService.confirm({
      onSuccess: async () => {
        try {
          this.isLoading = true;
          await this.userService.deleteOne(userId);
          await this.toast.show('User deleted');
        } catch (error) {
          this.error = error;
        } finally {
          this.isLoading = false;
        }
      },
    });
  }

  async exportCsv() {
    try {
      this.exportLoading = true;

      const batchSize = 10;
      const queryParams = {
        ...TableUtils.parseParams(
          this.queryParams,
          this.activePage,
          this.activeLength,
          this.activeSort,
          this.activeSortDirection
        ),
        length: batchSize,
      };

      let allData = [];
      let users = await this.userService.getAll({ ...queryParams, start: 0 }); // First page
      const { total } = users;
      allData = allData.concat(users?.data ?? []);

      let page = 1;
      while (allData.length < total) {
        users = await this.userService.getAll({ ...queryParams, start: page }); // Next pages
        allData = allData.concat(users?.data ?? []);
        page++;

        if (users?.data?.length === 0) break;
      }

      this.exportService.generateCsv(allData, {
        columns: this.displayedColumns.filter((c) => !['select', 'actions'].includes(c)),
        filename: 'users.csv',
      });
    } catch (error) {
      this.error = error;
    } finally {
      this.exportLoading = false;
    }
  }
}
