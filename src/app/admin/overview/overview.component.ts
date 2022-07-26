import { Component, ViewEncapsulation } from '@angular/core';
import { Admin, AdminType } from 'src/app/shared/models/admin';
import { AuthService } from 'src/app/shared/services/auth.service';
import { Constants } from 'src/app/shared/utils/constants';
import { OverviewService } from '../../../app/shared/services/overview.service';

@Component({
  selector: 'app-overview',
  templateUrl: './overview.component.html',
  styleUrls: ['./overview.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class OverviewComponent {
  displayedColumns = ['email', 'type', 'status', 'joinDate', 'actions'];
  tabs = [...Constants.overviewTabs];
  tabsConcierge = [Constants.overviewTabs[2], Constants.overviewTabs[1]];

  user: Admin;
  adminType = AdminType;

  constructor(public overviewService: OverviewService, private authService: AuthService) {
    this.user = this.authService.user;
  }
}
