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
      item.createdAt = StringUtils.parseCreatedAtDate(item.createdAt) as unknown as Date;
    });
    return pagedData;
  }

  async getNotableRequests(notableId: string) {
    return firstValueFrom(this.http.get<PagedResponse<Request>>(`${this.endpoint}/${notableId}`));
  }
}
