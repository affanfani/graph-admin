// AI Code: Claude Sonnet 4.5 - 2025-01-11 21:30
import { Component, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Admin, AdminType } from 'src/app/shared/models/admin';
import { AuthService } from 'src/app/shared/services/auth.service';
import { TabService } from 'src/app/shared/services/tab.service';
import { ViewAsService } from 'src/app/shared/services/view-as.service';
import { Constants } from 'src/app/shared/utils/constants';
import { StringUtils } from 'src/app/shared/utils/string.utils';

@UntilDestroy()
@Component({
  selector: 'app-franchise',
  templateUrl: './franchise.component.html',
  styleUrls: ['./franchise.component.scss'],
})
export class FranchiseComponent implements OnInit {
  adminType = AdminType;
  user: Admin;

  tabs: string[] = [
    Constants.franchiseTabs.franchises,
    Constants.franchiseTabs.groups,
  ];

  constructor(
    public tabService: TabService,
    private authService: AuthService,
    private viewAsService: ViewAsService
  ) {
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
