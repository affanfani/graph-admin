import { Injectable } from '@angular/core';
import { CrudService } from './crud.service';
import { Coupon } from '../models/coupon-model';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})

export class CouponsService extends CrudService<Coupon> {
  constructor(http: HttpClient) {
    super(http, 'coupons');
  }
}
