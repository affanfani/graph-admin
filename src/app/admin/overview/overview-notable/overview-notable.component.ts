import { AfterViewInit, Component, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';

import { ToastService } from '../../../shared/services/toast.service';
import { DataTableComponent } from '../../../shared/components/data-table.component';
import { User, UserStatus } from '../../../shared/models/user';
import { UserService } from '../../../shared/services/user.service';
import { ConfirmationService } from '../../../shared/services/confirmation.service';
import { OverviewService } from '../../../shared/services/overview.service';

@UntilDestroy()
@Component({
  selector: 'app-overview-notable',
  templateUrl: './overview-notable.component.html',
  styleUrls: ['./overview-notable.component.scss'],
})
export class OverviewNotableComponent extends DataTableComponent<User> implements OnInit, AfterViewInit {
  displayedColumns = [
    'select',
    'profilePictureUrl',
    'status',
    'lastActivity',
    'graphPrice',
    'brokerTake',
    'potentialEarnings',
    'earnings',
  ];

  userStatuses = Object.values(UserStatus).map((item) => ({
    label: item,
    value: item,
  }));

  exportLoading = false;

  constructor(
    private userService: UserService,
    private confirmationService: ConfirmationService,
    private toast: ToastService,
    public overviewService: OverviewService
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
}
