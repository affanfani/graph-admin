import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrudService } from './crud.service';
import { BackgroundVideo } from '../models/background-videos';

@Injectable({
  providedIn: 'root',
})
export class BackgroundVideoService extends CrudService<BackgroundVideo> {
  constructor(http: HttpClient) {
    super(http, 'background-videos');
  }
}
