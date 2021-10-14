import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrudService } from './crud.service';
import { Admin } from '../../shared/models/user';

@Injectable({
  providedIn: 'root',
})
export class AdminUserService extends CrudService<Admin> {
  constructor(http: HttpClient) {
    super(http, 'admins');
  }
}
