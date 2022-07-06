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

  public async getDashboardStats() {
    return firstValueFrom(this.http.get<any>('admins/dashboard/stats'));
  }

  public async getMe() {
    return firstValueFrom(this.http.get<any>('admins/me'));
  }
}
