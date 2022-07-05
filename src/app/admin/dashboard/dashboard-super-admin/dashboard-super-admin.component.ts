import { Component, Input, OnInit } from '@angular/core';
import { Admin, AdminType } from 'src/app/shared/models/user';
import { AdminUserService } from 'src/app/shared/services/admin-user.service';

@Component({
  selector: 'app-dashboard-super-admin',
  templateUrl: './dashboard-super-admin.component.html',
  styleUrls: ['./dashboard-super-admin.component.scss'],
})
export class DashboardSuperAdminComponent implements OnInit {
  clientsNr: number;
  brokersNr: number;
  conciergesNr: number;

  @Input()
  user: Admin;

  constructor(private adminUserService: AdminUserService) {}

  ngOnInit() {
    const getStats = async () => {
      this.clientsNr = await this.adminUserService.getTotalNumberOfClients(this.user);
      this.brokersNr = await this.adminUserService.getTotalNumberOfBrokers();
      this.conciergesNr = await this.adminUserService.getTotalNumberOfConcierges();
    };
    getStats();
  }
}
