import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { User } from '../models/user';
import { CrudService } from './crud.service';
import { firstValueFrom } from 'rxjs';
import { PagedResponse } from '../models/paged-response';

@Injectable({
  providedIn: 'root',
})
export class UserService extends CrudService<User> {
  constructor(http: HttpClient) {
    super(http, 'users');
  }

  async search(query: string): Promise<User[]> {
    const response = await firstValueFrom(this.http.get<PagedResponse<User>>(`${this.endpoint}`, {
      params: { search: query, start: 0, length: 10 }
    }));
    return response.data;
  }
}
