import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrudService } from './crud.service';
import { Asset, UpdateAssets } from '../models/asset';
import { firstValueFrom } from 'rxjs';

export type BaseAssetResponseDto = Pick<
  Asset,
  | '_id'
  | 'name'
  | 'key'
  | 'thumbnailKey'
  | 'type'
  | 'soundtrackCategoryId'
  | 'backgroundTextPosition'
  | 'backgroundIntroKey'
  | 'backgroundIntroThumbnailKey'
  | 'backgroundLoopKey'
  | 'backgroundLoopThumbnailKey'
  | 'backgroundOutroKey'
  | 'backgroundOutroThumbnailKey'
>;

export interface AssetResponseDto extends Partial<BaseAssetResponseDto> {
  url?: string;
  thumbnailUrl?: string;
  soundtrackCategoryName?: string;
  backgroundIntroUrl?: string;
  backgroundIntroThumbnailUrl?: string;
  backgroundLoopUrl?: string;
  backgroundLoopThumbnailUrl?: string;
  backgroundOutroUrl?: string;
  backgroundOutroThumbnailUrl?: string;
}

export type NotableAssets = { backgrounds: AssetResponseDto[]; soundtracks: AssetResponseDto[] };

@Injectable({
  providedIn: 'root',
})
export class AssetsService extends CrudService<Asset> {
  constructor(http: HttpClient) {
    super(http, 'assets');
  }

  getByNotableId(notableId: string) {
    return firstValueFrom(this.http.get<NotableAssets>(`${this.endpoint}/notable/${notableId}`));
  }

  updateByNotableId(notableId: string, body: UpdateAssets) {
    this.dataChangedSubject.next(true);
    return firstValueFrom(this.http.put(`${this.endpoint}/notable/${notableId}`, body));
  }
}
