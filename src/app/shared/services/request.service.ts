import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrudService } from './crud.service';
import { Request } from '../models/request';

@Injectable({
  providedIn: 'root',
})
export class RequestService extends CrudService<Request> {
  constructor(http: HttpClient) {
    super(http, 'requests');
  }
}
