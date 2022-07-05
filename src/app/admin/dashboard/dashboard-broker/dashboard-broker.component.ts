import { Component, Input, OnInit } from '@angular/core';
import { Admin } from 'src/app/shared/models/user';
import { AdminUserService } from 'src/app/shared/services/admin-user.service';

@Component({
  selector: 'app-dashboard-broker',
  templateUrl: './dashboard-broker.component.html',
  styleUrls: ['./dashboard-broker.component.scss'],
})
export class DashboardBrokerComponent implements OnInit {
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
