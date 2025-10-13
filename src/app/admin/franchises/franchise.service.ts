// AI Code: Claude Sonnet 4.5 - 2025-01-11 21:30
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Franchise, CreateFranchiseDto, UpdateFranchiseDto } from '../../shared/models/franchise';
import { PagedResponse } from '../../shared/models/paged-response';
import { CrudService } from '../../shared/services/crud.service';
import { TableQueryParams } from '../../shared/models/table-query-params';

@Injectable({
  providedIn: 'root',
})
export class FranchiseService extends CrudService<Franchise> {
  constructor(http: HttpClient) {
    super(http, 'franchises');
  }

  /**
   * Get all franchises with pagination and filtering
   */
  public async getAll(params: TableQueryParams): Promise<PagedResponse<Franchise>> {
    return super.getAll(params);
  }

  /**
   * Get franchise with groups
   */
  public async getFranchiseWithGroups(id: string): Promise<any> {
    return firstValueFrom(this.http.get<any>(`franchises/${id}/groups`));
  }

  /**
   * Get franchise statistics
   */
  public async getFranchiseStats(id: string): Promise<any> {
    return firstValueFrom(this.http.get<any>(`franchises/${id}/stats`));
  }

  /**
   * Create a new franchise
   */
  public async createFranchise(franchise: CreateFranchiseDto): Promise<Franchise> {
    return firstValueFrom(this.http.post<Franchise>(this.endpoint, franchise));
  }

  /**
   * Update an existing franchise
   */
  public async updateFranchise(id: string, franchise: UpdateFranchiseDto): Promise<Franchise> {
    return firstValueFrom(this.http.put<Franchise>(`${this.endpoint}/${id}`, franchise));
  }

  /**
   * Delete a franchise
   */
  public async deleteFranchise(id: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.endpoint}/${id}`));
  }
}
