import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrudService } from './crud.service';
import { Asset } from '../models/asset';
import { firstValueFrom } from 'rxjs';
import { PagedResponse } from '../models/paged-response';

@Injectable({
  providedIn: 'root',
})
export class AssetsService extends CrudService<Asset> {
  constructor(http: HttpClient) {
    super(http, 'assets');
  }
}
