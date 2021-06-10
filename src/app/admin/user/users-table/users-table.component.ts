import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/DataTableComponent';
import { UserStatus } from 'src/app/shared/models/user';
import { ConfirmationService } from 'src/app/shared/services/confirmation.service';
import { ExportService } from 'src/app/shared/services/export.service';
import { UserService } from 'src/app/shared/services/user.service';

@UntilDestroy()
@Component({
  selector: 'app-users-table',
  templateUrl: './users-table.component.html',
  styleUrls: ['./users-table.component.scss'],
})
export class UsersTableComponent extends DataTableComponent implements OnInit {
  displayedColumns = ['select', 'image', 'firstName', 'lastName', 'email', 'joinDate', 'status', 'actions'];

  userStatuses = Object.values(UserStatus).map((item) => ({
    label: item,
    value: item,
  }));

  exportLoading = false;

  constructor(
    protected userService: UserService,
    private confirmationService: ConfirmationService,
    private exportService: ExportService,
    router: Router,
    route: ActivatedRoute
  ) {
    super(router, route, (params) => userService.getAll(params));
  }

  ngOnInit() {
    super.ngOnInit();

    this.userService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(() => {
        this.handleParamsChanged();
      });
  }

  deleteUser(userId) {
    this.confirmationService.confirm({
      onSuccess: async () => {
        try {
          this.isLoading = true;
          await this.userService.deleteOne(userId);
          // await this.toastr.show('User deleted');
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
      const users = await this.userService.getAll({ length: 10000 });
      this.exportService.generateCsv(users.data);
    } catch (error) {
      this.error = error;
    } finally {
      this.exportLoading = false;
    }
  }
}
