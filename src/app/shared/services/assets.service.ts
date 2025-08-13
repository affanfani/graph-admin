import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrudService } from './crud.service';
import { Asset, AssetStatus, AssetType, BackgroundType, UpdateAssetsDto } from '../models/asset';
import { firstValueFrom } from 'rxjs';

export type BaseAssetResponseDto = Pick<
  Asset,
  | '_id'
  | 'name'
  | 'key'
  | 'thumbnailKey'
  | 'type'
  | 'soundtrackCategoryId'
  | 'backgroundIntroDurationSeconds'
  | 'backgroundTextPosition'
  | 'backgroundIntroKey'
  | 'backgroundIntroThumbnailKey'
  | 'backgroundLoopKey'
  | 'backgroundLoopThumbnailKey'
  | 'backgroundOutroKey'
  | 'backgroundOutroThumbnailKey'
  | 'backgroundStaticImageKey'
  | 'backgroundStaticImageThumbnailKey'
  | 'backgroundType'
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
  backgroundStaticImageUrl?: string;
  backgroundStaticImageThumbnailUrl?: string;
  title?: string; // only for display on edit dialog from notable page
  status?: AssetStatus;
  width?: number;
  height?: number;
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

  async updateAsset(id: string, updates: UpdateAssetsDto) {
    const res = await firstValueFrom(this.http.put<Asset>(`${this.endpoint}/${id}`, updates));
    this.dataChangedSubject.next(true);
    return res;
  }

  async makeDefault(assetId: string) {
    const res = await firstValueFrom(this.http.put<NotableAssets>(`${this.endpoint}/default`, { id: assetId }));
    this.dataChangedSubject.next(true);
    return res;
  }

  async getDefault(assetType: AssetType) {
    return firstValueFrom(
      this.http.get<AssetResponseDto & { width: number; height: number }>(`${this.endpoint}/default`, {
        params: {
          type: assetType,
        },
      })
    );
  }

  async updateAssetFile(id: string, key: string) {
    const res = await firstValueFrom(this.http.put<Asset>(`${this.endpoint}/${id}/update-file`, { key }));
    this.dataChangedSubject.next(true);
    return res;
  }
}
