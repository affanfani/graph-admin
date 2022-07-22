import { AfterViewInit, Component, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';

import { ToastService } from '../../../shared/services/toast.service';
import { DataTableComponent } from '../../../shared/components/data-table.component';
import { Notable, NotableStatus } from '../../../shared/models/notable';
import { NotableService } from '../../../shared/services/notable.service';
import { ConfirmationService } from '../../../shared/services/confirmation.service';
import { OverviewService } from '../../../shared/services/overview.service';

@UntilDestroy()
@Component({
  selector: 'app-overview-notable',
  templateUrl: './overview-notable.component.html',
  styleUrls: ['./overview-notable.component.scss'],
})
export class OverviewNotableComponent extends DataTableComponent<Notable> implements OnInit, AfterViewInit {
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

  userStatuses = Object.values(NotableStatus).map((item) => ({
    label: item,
    value: item,
  }));

  exportLoading = false;

  constructor(
    private notableService: NotableService,
    private confirmationService: ConfirmationService,
    private toast: ToastService,
    public overviewService: OverviewService
  ) {
    super(notableService, overviewService);
  }
  // Data is fetched from DataTableComponent in the fetchData() method from the base service.
  // Overwrite fetchData() method if you need to show custom data.

  ngOnInit() {
    super.ngOnInit();

    this.notableService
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
          await this.notableService.deleteOne(userId);
          await this.toast.show('Notable deleted');
        } catch (error) {
          this.error = error;
        } finally {
          this.isLoading = false;
        }
      },
    });
  }
}
