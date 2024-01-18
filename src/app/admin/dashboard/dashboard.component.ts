import { Component } from '@angular/core';
import { Admin, AdminType } from 'src/app/shared/models/admin';
import { AuthService } from 'src/app/shared/services/auth.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent {
  admin: Admin;
  adminStatuses = { ...AdminType };

  constructor(private authService: AuthService) {
    this.admin = this.authService.user;
  }
}
