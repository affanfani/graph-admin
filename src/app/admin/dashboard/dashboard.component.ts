import { Component } from '@angular/core';
import { Admin, AdminType } from 'src/app/shared/models/admin';
import { AuthService } from 'src/app/shared/services/auth.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent {
  user: Admin;
  adminStatuses = { ...AdminType };

  constructor(private authService: AuthService) {
    this.user = this.authService.user;
  }
}
