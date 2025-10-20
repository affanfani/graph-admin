// AI Code: Claude Sonnet 4.5 - 2025-01-11 21:30
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { PagedResponse } from '../../shared/models/paged-response';
import { CrudService } from '../../shared/services/crud.service';
import { TableQueryParams } from '../../shared/models/table-query-params';

export interface FranchiseGroup {
  _id: string;
  franchiseId: string;
  name: string;
  slug: string;
  description?: string;
  status: 'active' | 'upcoming' | 'completed';
  startDate?: string;
  endDate?: string;
  members: FranchiseGroupMember[];
  groupTitle?: string;
  groupTagline?: string;
  heroImageKey?: string;
  heroImageUrl?: string;
  logoKey?: string;
  logoUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FranchiseGroupMember {
  notableId: string;
  role?: string;
  donationPercentage?: number;
  status: 'active' | 'paused' | 'removed';
}

export interface CreateFranchiseGroupDto {
  franchiseId: string;
  name: string;
  slug: string;
  description?: string;
  status?: 'active' | 'upcoming' | 'completed';
  groupTitle?: string;
  groupTagline?: string;
  heroImageKey?: string;
  heroImageUrl?: string;
  logoKey?: string;
  logoUrl?: string;
}

export interface UpdateFranchiseGroupDto {
  name?: string;
  slug?: string;
  description?: string;
  status?: 'active' | 'upcoming' | 'completed';
  groupTitle?: string;
  groupTagline?: string;
  heroImageKey?: string;
  heroImageUrl?: string;
  logoKey?: string;
  logoUrl?: string;
}

export interface AddMemberToGroupDto {
  notableId: string;
  role?: string;
  donationPercentage?: number;
}

@Injectable({
  providedIn: 'root',
})
export class FranchiseGroupsService extends CrudService<FranchiseGroup> {
  constructor(http: HttpClient) {
    super(http, 'franchise-groups');
  }

  /**
   * Get all franchise groups with pagination and filtering
   */
  public async getAll(params: TableQueryParams): Promise<PagedResponse<FranchiseGroup>> {
    return super.getAll(params);
  }

  /**
   * Get franchise group with members
   */
  public async getGroupWithMembers(id: string): Promise<FranchiseGroup> {
    return firstValueFrom(this.http.get<FranchiseGroup>(`${this.endpoint}/${id}/with-members`));
  }

  /**
   * Get franchise group statistics
   */
  public async getGroupStats(id: string): Promise<any> {
    return firstValueFrom(this.http.get<any>(`${this.endpoint}/${id}/stats`));
  }

  /**
   * Create a new franchise group
   */
  public async createFranchiseGroup(group: CreateFranchiseGroupDto): Promise<FranchiseGroup> {
    return firstValueFrom(this.http.post<FranchiseGroup>(this.endpoint, group));
  }

  /**
   * Update an existing franchise group
   */
  public async updateFranchiseGroup(id: string, group: UpdateFranchiseGroupDto): Promise<FranchiseGroup> {
    return firstValueFrom(this.http.put<FranchiseGroup>(`${this.endpoint}/${id}`, group));
  }

  /**
   * Delete a franchise group
   */
  public async deleteFranchiseGroup(id: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.endpoint}/${id}`));
  }

  /**
   * Add a member to a franchise group
   */
  public async addMemberToGroup(groupId: string, member: AddMemberToGroupDto): Promise<FranchiseGroup> {
    return firstValueFrom(this.http.post<FranchiseGroup>(`${this.endpoint}/${groupId}/members`, member));
  }

  /**
   * Remove a member from a franchise group
   */
  public async removeMemberFromGroup(groupId: string, notableId: string): Promise<FranchiseGroup> {
    return firstValueFrom(this.http.delete<FranchiseGroup>(`${this.endpoint}/${groupId}/members/${notableId}`));
  }

  /**
   * Update member status in a franchise group
   */
  public async updateMemberStatus(groupId: string, notableId: string, status: 'active' | 'paused' | 'removed'): Promise<FranchiseGroup> {
    return firstValueFrom(this.http.put<FranchiseGroup>(`${this.endpoint}/${groupId}/members/${notableId}/status`, { status }));
  }
}
