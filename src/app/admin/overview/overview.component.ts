import { Component, ViewEncapsulation } from '@angular/core';
import { Admin, AdminType } from 'src/app/shared/models/admin';
import { AuthService } from 'src/app/shared/services/auth.service';
import { OverviewService } from '../../../app/shared/services/overview.service';

export const LINKS_OVERVIEW = ['concierge', 'brokers', 'notables', 'customers'];

@Component({
  selector: 'app-overview',
  templateUrl: './overview.component.html',
  styleUrls: ['./overview.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class OverviewComponent {
  displayedColumns = ['email', 'type', 'status', 'joinDate', 'actions'];
  links = [...LINKS_OVERVIEW];
  linksConcierge = [LINKS_OVERVIEW[2], LINKS_OVERVIEW[1]];

  user: Admin;
  adminType = AdminType;

  constructor(public overviewService: OverviewService, private authService: AuthService) {
    this.user = this.authService.user;
  }
}
