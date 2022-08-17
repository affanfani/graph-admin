import { AfterViewInit, Component, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from '../../../shared/components/data-table.component';
import { Notable } from '../../../shared/models/notable';
import { NotableService } from '../../../shared/services/notable.service';
import { OverviewService } from '../../../shared/services/overview.service';
import { Constants } from 'src/app/shared/utils/constants';
import { AuthService } from 'src/app/shared/services/auth.service';
import { AdminUserService } from 'src/app/shared/services/admin-user.service';

@UntilDestroy()
@Component({
  selector: 'app-overview-notable',
  templateUrl: './overview-notable.component.html',
  styleUrls: ['./overview-notable.component.scss'],
})
export class OverviewNotableComponent extends DataTableComponent<Notable> implements OnInit, AfterViewInit {
  constructor(
    private notableService: NotableService,
    public overviewService: OverviewService,
    protected adminUserService: AdminUserService
  ) {
    super(notableService, Constants.overviewTabs.notables);
  }

  ngOnInit() {
    super.ngOnInit();

    this.adminUserService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(async () => {
        this.reloadData();
      });

    this.notableService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(() => {
        this.reloadData();
      });
  }
}
