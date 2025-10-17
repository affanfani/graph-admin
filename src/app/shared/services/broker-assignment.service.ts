import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Notable } from '../models/notable';
// import { PagedResponse } from '../interfaces/paged-response';

// Temporary interface until we find the correct one
interface PagedResponse<T> {
  data: T[];
  total: number;
}

@Injectable({
  providedIn: 'root',
})
export class BrokerAssignmentService {
  constructor(private http: HttpClient) {}

  /**
   * Get notables not assigned to any broker
   */
  public async getUnassignedNotables(params: any = {}): Promise<PagedResponse<Notable>> {
    const queryParams = new URLSearchParams(params).toString();
    const url = `admins/unassigned-notables${queryParams ? `?${queryParams}` : ''}`;
    return firstValueFrom(this.http.get<PagedResponse<Notable>>(url));
  }

  /**
   * Get notables assigned to a specific broker
   */
  public async getAssignedNotables(brokerId: string, params: any = {}): Promise<PagedResponse<Notable>> {
    const queryParams = new URLSearchParams(params).toString();
    const url = `admins/${brokerId}/assigned-notables${queryParams ? `?${queryParams}` : ''}`;
    console.log('BrokerAssignmentService: Making API call to:', url);
    try {
      const result = await firstValueFrom(this.http.get<PagedResponse<Notable>>(url));
      console.log('BrokerAssignmentService: API response:', result);
      return result;
    } catch (error) {
      console.error('BrokerAssignmentService: API error:', error);
      throw error;
    }
  }

  /**
   * Assign a single notable to a broker
   */
  public async assignNotableToBroker(notableId: string, brokerId: string): Promise<any> {
    return firstValueFrom(this.http.put<any>(`notables/${notableId}/assign-broker`, { brokerId }));
  }

  /**
   * Remove broker assignment from a notable
   */
  public async removeBrokerFromNotable(notableId: string): Promise<any> {
    return firstValueFrom(this.http.put<any>(`notables/${notableId}/remove-broker`, {}));
  }

  /**
   * Bulk assign multiple notables to a broker
   */
  public async bulkAssignNotablesToBroker(notableIds: string[], brokerId: string): Promise<any> {
    return firstValueFrom(this.http.put<any>('notables/bulk-assign-broker', { notableIds, brokerId }));
  }
}
