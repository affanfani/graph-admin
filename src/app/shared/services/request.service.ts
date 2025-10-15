import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrudService } from './crud.service';
import { Request } from '../models/request';
import { PagedResponse } from '../models/paged-response';
import { TableQueryParams } from '../models/table-query-params';
import { TableUtils } from '../utils/table.utils';
import { firstValueFrom } from 'rxjs';
import { StringUtils } from '../utils/string.utils';

@Injectable({
  providedIn: 'root',
})
export class RequestService extends CrudService<Request> {
  constructor(http: HttpClient) {
    super(http, 'requests');
  }

  async getAll(params: TableQueryParams): Promise<PagedResponse<Request>> {
    const queryParams = TableUtils.prepareForApiParams(params);
    const pagedData = await firstValueFrom(
      this.http.get<PagedResponse<Request>>(this.endpoint, { params: queryParams })
    );
    pagedData.data.forEach((item: Request) => {
      item.price = TableUtils.moneyFormatter(TableUtils.convertCentsToDollars(item.price as number));
      item.brokerTake = TableUtils.moneyFormatter(TableUtils.convertCentsToDollars(item.brokerTake as number));
      item.notableTake = TableUtils.moneyFormatter(TableUtils.convertCentsToDollars(item.notableTake as number));
      item.stripeTake = TableUtils.moneyFormatter(TableUtils.convertCentsToDollars(item.stripeTake as number));
      item.platformTake = TableUtils.moneyFormatter(TableUtils.convertCentsToDollars(item.platformTake as number));
      item.orderDate = StringUtils.parseCreatedAtDate(item.createdAt);
    });
    return pagedData;
  }

  async getNotableRequests(notableId: string, params?: TableQueryParams) {
    return firstValueFrom(
      this.http.get<PagedResponse<Request>>(`${this.endpoint}/notable/${notableId}`, {
        params: params || {} 
      })
    );
  }

  async refund(requestId: string) {
    return firstValueFrom(this.http.put<PagedResponse<Request>>(`${this.endpoint}/${requestId}/refund`, {}));
  }

  async search(query: string): Promise<Request[]> {
    const response = await firstValueFrom(this.http.get<PagedResponse<Request>>(`${this.endpoint}`, {
      params: { search: query, start: 0, length: 50 }
    }));
    console.log('RequestService.search response:', response);
    console.log('RequestService.search data length:', response.data.length);
    console.log('RequestService.search returning:', response.data);
    
    // Debug the first request to see if graphShortId is present
    if (response.data.length > 0) {
      console.log('First request from API:', response.data[0]);
      console.log('First request graphShortId from API:', response.data[0].graphShortId);
      console.log('First request notable from API:', response.data[0].notable);
    }
    
    return response.data;
  }

  async getByUserId(userId: string): Promise<Request[]> {
    const response = await firstValueFrom(this.http.get<PagedResponse<Request>>(`${this.endpoint}`, {
      params: { search: userId, start: 0, length: 50 }
    }));
    return response.data;
  }

  async getByNotableId(notableId: string): Promise<Request[]> {
    const response = await firstValueFrom(this.http.get<PagedResponse<Request>>(`${this.endpoint}/notable/${notableId}`, {
      params: { start: 0, length: 50 }
    }));
    return response.data;
  }
}
