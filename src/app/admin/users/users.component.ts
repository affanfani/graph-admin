import { Component, OnInit } from '@angular/core';
import { untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { SortColumnType } from 'src/app/shared/components/sort-by-column-name/sort-by-column-name.component';
import { StatusEntity } from 'src/app/shared/components/sort-by-status/sort-by-status.component';
import { User, UserStatus } from 'src/app/shared/models/user';
import { ExportService } from 'src/app/shared/services/export.service';
import { ToastService } from 'src/app/shared/services/toast.service';
import { UserService } from 'src/app/shared/services/user.service';
import { TableUtils } from 'src/app/shared/utils/table.utils';

@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss'],
})
export class UsersComponent extends DataTableComponent<User> implements OnInit {
  displayedColumns = ['select', 'fullName', 'email', 'phone', 'status', 'ordersCount', 'createdAt'];
  sortColumnType = SortColumnType;
  statusEntity = StatusEntity;
  UserStatus = UserStatus;

  exportLoading = false;

  constructor(private userService: UserService, private toast: ToastService, private exportService: ExportService) {
    super(userService);
  }

  ngOnInit() {
    super.ngOnInit();

    this.userService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(async () => {
        this.reloadData();
      });

    this.userService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(() => {
        this.reloadData();
      });
  }

  async bulkChangeStatus(status: UserStatus) {
    try {
      this.error = null;
      this.isLoading = true;
      await this.userService.updateMany(this.selection.selected, { status });
      this.clearSelection();
      this.toast.show('Users updated');
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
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

      const columns = ['fullName', 'email', 'phone', 'status', 'ordersCount', 'createdAt'];
      const headers = ['Name', 'Email', 'Phone', 'Status', 'Number of orders', 'Join date'];
      await this.exportService.exportCsv<User, UserService>(
        this.userService,
        { ...queryParams, start: 0 },
        'users.csv',
        {
          headers,
          columns,
          ids: this.selection?.selected || [],
        }
      );
    } catch (error) {
      this.error = error;
    } finally {
      this.exportLoading = false;
    }
  }
}
