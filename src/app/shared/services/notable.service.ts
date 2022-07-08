import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Notable } from '../models/notable';
import { CrudService } from './crud.service';

@Injectable({
  providedIn: 'root',
})
export class NotableService extends CrudService<Notable> {
  constructor(http: HttpClient) {
    super(http, 'notables');
  }
}
