import { Component, ViewEncapsulation } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Admin, AdminType } from 'src/app/shared/models/admin';
import { AuthService } from 'src/app/shared/services/auth.service';
import { ViewAsService } from 'src/app/shared/services/view-as.service';
import { Constants } from 'src/app/shared/utils/constants';
import { StringUtils } from 'src/app/shared/utils/string.utils';
import { TabService } from '../../../app/shared/services/tab.service';

@UntilDestroy()
@Component({
  selector: 'app-overview',
  templateUrl: './overview.component.html',
  styleUrls: ['./overview.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class OverviewComponent {
  displayedColumns = ['email', 'type', 'status', 'joinDate', 'actions'];
  tabs = [
    Constants.overviewTabs.concierges,
    Constants.overviewTabs.brokers,
    Constants.overviewTabs.notables,
    Constants.overviewTabs.customers,
    Constants.overviewTabs.applicants,
    Constants.overviewTabs.superadmins,
  ];
  tabsConcierge = [Constants.overviewTabs.notables, Constants.overviewTabs.brokers];

  user: Admin;
  adminType = AdminType;

  constructor(public tabService: TabService, private authService: AuthService, private viewAsService: ViewAsService) {
    this.user = this.authService.user;
  }

  ngOnInit(): void {
    this.viewAsService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(() => {
        this.user = this.authService.user;
      });
  }

  changeTab(tab: string) {
    this.tabService.tabEntity = StringUtils.removePlural(tab);
  }
}
