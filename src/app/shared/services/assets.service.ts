import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrudService } from './crud.service';
import { Asset } from '../models/asset';
import { firstValueFrom } from 'rxjs';
import { PagedResponse } from '../models/paged-response';

export interface SoundtracksCategoriesResponse {
  categoryName: string;
  count: string;
}

@Injectable({
  providedIn: 'root',
})
export class AssetsService extends CrudService<Asset> {
  constructor(http: HttpClient) {
    super(http, 'assets');
  }

  async getSoundtracksCategories() {
    const paged = await firstValueFrom(
      this.http.get<PagedResponse<SoundtracksCategoriesResponse>>('assets/soundtracks/group')
    );
    return paged.data;
  }
}
