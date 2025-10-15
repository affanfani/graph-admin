import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Notable } from '../models/notable';
import { CrudService } from './crud.service';
import { firstValueFrom } from 'rxjs';
import { Constants } from '../utils/constants';
import { PagedResponse } from '../models/paged-response';

@Injectable({
  providedIn: 'root',
})
export class NotableService extends CrudService<Notable> {
  constructor(http: HttpClient) {
    super(http, 'notables');
  }

  async getOne(id: string): Promise<Notable> {
    const response = await firstValueFrom(this.http.get<Notable>(`${this.endpoint}/${id}`));
    if (response?.introVideoAssets?.brushType) {
      response.introVideoAssets.brush = Constants.brushes.find((b) => b.name === response.introVideoAssets.brushType);
    }
    return response;
  }

  updateDeviceVerification(notableId: string, data: { deviceSerialNumber?: string }) {
    return firstValueFrom(
      this.http.put<Notable['deviceVerification']>(`${this.endpoint}/${notableId}/device-verification`, data)
    );
  }

  deleteDeviceVerification(notableId: string) {
    return firstValueFrom(
      this.http.delete<Notable['deviceVerification']>(`${this.endpoint}/${notableId}/device-verification`)
    );
  }

  updateTrendingStatus(notableId: string, isTrending: boolean) {
    console.log('Making API call to update trending status:', `/admin/notables/${notableId}/trending`, { isTrending });
    return firstValueFrom(
      this.http.put<Notable>(`notables/${notableId}/trending`, { isTrending })
    );
  }

    updateQuickPurchase(notableId: string, quickPurchase: boolean) {
    return firstValueFrom(
      this.http.put<Notable>(`notables/quick-purchase/${notableId}`, { quickPurchase })
    );}

  updateConferenceMode(notableId: string, conferenceMode: boolean) {
    return firstValueFrom(
      this.http.put<Notable>(`${this.endpoint}/${notableId}/conference-mode`, { conferenceMode })
    );
  }

  async search(query: string): Promise<Notable[]> {
    const response = await firstValueFrom(this.http.get<PagedResponse<Notable>>(`${this.endpoint}`, {
      params: { search: query, start: 0, length: 10 }
    }));
    return response.data;
  }
  
}

