import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrudService } from './crud.service';
import { SoundtrackCategory } from '../models/soundtrack-category';
import { firstValueFrom } from 'rxjs/internal/firstValueFrom';
import { PagedResponse } from '../models/paged-response';

export interface SoundtrackAssetsCategory {
  _id: string;
  name: string;
  count: string;
}

@Injectable({
  providedIn: 'root',
})
export class SoundtrackCategoryService extends CrudService<SoundtrackCategory> {
  constructor(http: HttpClient) {
    super(http, 'soundtracks-categories');
  }

  public async addCategories(categories: string[]) {
    return firstValueFrom(this.http.post<any>('soundtracks-categories', { categories }));
  }

  async getSoundtracksCategories() {
    const paged = await firstValueFrom(
      this.http.get<PagedResponse<SoundtrackAssetsCategory>>('soundtracks-categories/group')
    );
    return paged.data;
  }
}
