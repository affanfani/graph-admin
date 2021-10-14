import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { PagedResponse } from 'src/app/shared/models/paged-response';
import { TableQueryParams } from 'src/app/shared/models/table-query-params';
import { User, UserStatus, UserType } from 'src/app/shared/models/user';
import { ConfirmationService } from 'src/app/shared/services/confirmation.service';
import { ExportService } from 'src/app/shared/services/export.service';
import { ToastService } from 'src/app/shared/services/toast.service';
import { UserService } from 'src/app/shared/services/user.service';
import { StringUtils } from 'src/app/shared/utils/string.utils';
import { TableUtils } from 'src/app/shared/utils/table.utils';

@UntilDestroy()
@Component({
  selector: 'app-users-table',
  templateUrl: './users-table.component.html',
  styleUrls: ['./users-table.component.scss'],
})
export class UsersTableComponent extends DataTableComponent<User> implements OnInit {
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
    super(userService);
  }
  // Data is fetched from DataTableComponent in the fetchData() method from the base service.
  // Overwrite fetchData() method if you need to show custom data.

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

      const batchSize = 1000;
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

      // Export only data visible in the page based on displayedColumns
      const columns = this.displayedColumns.filter((c) => !['actions'].includes(c));
      const headers: string[] = columns.map((c) => StringUtils.textHumanize(c));
      const data = await this.exportService.exportCsv<User, UserService>(
        this.userService,
        { ...queryParams, start: 0 },
        'users.csv',
        {
          headers,
          columns,
        }
      );
    } catch (error) {
      this.error = error;
    } finally {
      this.exportLoading = false;
    }
  }
}
