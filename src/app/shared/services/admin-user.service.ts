import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrudService } from './crud.service';
import { Admin, AdminType } from '../../shared/models/user';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AdminUserService extends CrudService<Admin> {
  constructor(http: HttpClient) {
    super(http, 'admins');
  }

  public async getTotalNumberOfClients(user: Admin) {
    const userType = user.type;
    const resp$ = this.http.get<number>('admins/total-number-of-clients', {
      params: {
        adminType: userType,
        id: user._id,
      },
    });
    return firstValueFrom(resp$);
  }

  public async getTotalNumberOfBrokers() {
    const resp$ = this.http.get<number>('admins/total-number-of-brokers');
    return firstValueFrom(resp$);
  }

  public async getTotalNumberOfConcierges() {
    const resp$ = this.http.get<number>('admins/total-number-of-concierges');
    return firstValueFrom(resp$);
  }
}
