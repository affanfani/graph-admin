import { Component, Input, OnInit } from '@angular/core';
import { Admin } from 'src/app/shared/models/user';
import { AdminUserService } from 'src/app/shared/services/admin-user.service';

@Component({
  selector: 'app-dashboard-concierge',
  templateUrl: './dashboard-concierge.component.html',
  styleUrls: ['./dashboard-concierge.component.scss'],
})
export class DashboardConciergeComponent implements OnInit {
  clientsNr: number;
  @Input()
  user: Admin;

  constructor(private adminUserService: AdminUserService) {}

  ngOnInit() {
    const getStats = async () => {
      this.clientsNr = await this.adminUserService.getTotalNumberOfClients(this.user);
    };
    getStats();
  }
}
