import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TempRequest, Request } from '../models/request';
import { Asset } from '../models/asset';
import { PagedResponse } from '../models/paged-response';
import { TableQueryParams } from '../models/table-query-params';
import { TableUtils } from '../utils/table.utils';
import { firstValueFrom, Observable, Subject } from 'rxjs';
import { StringUtils } from '../utils/string.utils';
import { CrudService } from './crud.service';

@Injectable({
  providedIn: 'root',
})
export class TempRequestService extends CrudService<TempRequest> {
  constructor(http: HttpClient) {
    super(http, 'temp-requests');
  }

  async getAll(params: TableQueryParams): Promise<PagedResponse<TempRequest>> {
    const queryParams = TableUtils.prepareForApiParams(params);
    const pagedData = await firstValueFrom(
      this.http.get<PagedResponse<TempRequest>>(this.endpoint, { params: queryParams })
    );
    
    pagedData.data.forEach((item: TempRequest) => {
      item.orderDate = StringUtils.parseCreatedAtDate(item.createdAt);
      item.paymentStatus = 'pending' as any; 
      item.price = 'N/A'; 
    });
    
    return pagedData;
  }

  static transformTempRequestForTable(tempRequest: TempRequest): Partial<Request> {
    return {
      _id: tempRequest._id,
      numericId: tempRequest.numericId,
      status: tempRequest.status as any,
      createdAt: tempRequest.createdAt,
      orderDate: StringUtils.parseCreatedAtDate(tempRequest.createdAt),
      isPrivate: tempRequest.isPrivate,
      instructions: tempRequest.instructions,
      graphType: tempRequest.graphType === 'standard' ? 'standard' as any : 'withVoiceOver' as any,
      for: {
        type: tempRequest.for.type as any,
        name: tempRequest.for.name,
        pronoun: tempRequest.for.pronoun as any,
      },
      from: {
        name: tempRequest.from.name,
        pronoun: tempRequest.from.pronoun as any,
      },
      assets: {
        backgroundId: tempRequest.assets.backgroundId,
        soundtrackId: tempRequest.assets.soundtrackId,
        brushType: tempRequest.assets.brushType as any,
      },
      price: 'N/A',
      paymentStatus: 'pending' as any,
      user: {
        _id: tempRequest.user._id,
        fullName: tempRequest.user.email, // Use email as display name
        email: tempRequest.user.email, // Add the required email field
        status: 'unregistered' as any, // Default status for temp requests
      },
      notable: {
        _id: tempRequest.notable._id,
        fullName: tempRequest.notable.fullName, 
        profilePictureKey: tempRequest.notable.profilePictureKey,
        profilePictureUrl: tempRequest.notable.profilePictureUrl,
        handle: tempRequest.notable.handle
      },
      background: {
        _id: tempRequest.background._id,
        name: tempRequest.background.name,
        key: tempRequest.background.backgroundLoopKey,
        url: tempRequest.background.backgroundLoopUrl,
        thumbnailKey: tempRequest.background.backgroundLoopThumbnailKey,
        thumbnailUrl: tempRequest.background.backgroundLoopThumbnailUrl,
        status: 'active' as any,
        notableId: tempRequest.notable._id,
        type: 'backgroundVideo' as any,
      } as Asset,
      soundtrack: {
        _id: tempRequest.soundtrack._id,
        name: tempRequest.soundtrack.name,
        key: tempRequest.soundtrack.key,
        url: tempRequest.soundtrack.url,
        status: 'active' as any,
        notableId: tempRequest.notable._id,
        type: 'audio' as any,
      } as Asset,
    };
  }
}