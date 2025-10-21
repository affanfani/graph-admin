import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrudService } from './crud.service';
import { Graph } from '../models/graph';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class GraphService extends CrudService<Graph> {
  constructor(http: HttpClient) {
    super(http, 'graphs');
  }

  async getGraphById(graphId: string): Promise<Graph> {
    return firstValueFrom(this.http.get<Graph>(`${this.endpoint}/${graphId}`));
  }
}
