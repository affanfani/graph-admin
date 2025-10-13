// AI Code: Claude Sonnet 4.5 - 2025-01-11 21:30
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Notable } from '../models/notable';

// Temporary interface until we find the correct one
interface PagedResponse<T> {
  data: T[];
  total: number;
}

@Injectable({
  providedIn: 'root',
})
export class GroupAssignmentService {
  constructor(private http: HttpClient) {}

  /**
   * Get notables not assigned to any group
   */
  public async getUnassignedNotables(params: any = {}): Promise<PagedResponse<Notable>> {
    const queryParams = new URLSearchParams(params).toString();
    const url = `franchise-groups/unassigned-notables${queryParams ? `?${queryParams}` : ''}`;
    return firstValueFrom(this.http.get<PagedResponse<Notable>>(url));
  }

  /**
   * Get notables assigned to a specific group
   */
  public async getAssignedNotables(groupId: string, params: any = {}): Promise<PagedResponse<Notable>> {
    const queryParams = new URLSearchParams(params).toString();
    const url = `franchise-groups/${groupId}/members${queryParams ? `?${queryParams}` : ''}`;
    console.log('GroupAssignmentService: Making API call to:', url);
    try {
      const result = await firstValueFrom(this.http.get<PagedResponse<Notable>>(url));
      console.log('GroupAssignmentService: API response:', result);
      return result;
    } catch (error) {
      console.error('GroupAssignmentService: API error:', error);
      throw error;
    }
  }

  /**
   * Assign a single notable to a group
   */
  public async assignNotableToGroup(notableId: string, groupId: string, role?: string, donationPercentage?: number): Promise<any> {
    return firstValueFrom(this.http.post<any>(`franchise-groups/${groupId}/members`, { 
      notableId, 
      role, 
      donationPercentage 
    }));
  }

  /**
   * Remove group assignment from a notable
   */
  public async removeNotableFromGroup(notableId: string, groupId: string): Promise<any> {
    return firstValueFrom(this.http.delete<any>(`franchise-groups/${groupId}/members/${notableId}`));
  }

  /**
   * Bulk assign multiple notables to a group
   */
  public async bulkAssignNotablesToGroup(notableIds: string[], groupId: string): Promise<any> {
    return firstValueFrom(this.http.post<any>(`franchise-groups/${groupId}/members/bulk`, { notableIds }));
  }

  /**
   * Update member status in a group
   */
  public async updateMemberStatus(groupId: string, notableId: string, status: 'active' | 'paused' | 'removed'): Promise<any> {
    return firstValueFrom(this.http.put<any>(`franchise-groups/${groupId}/members/${notableId}/status`, { status }));
  }
}
