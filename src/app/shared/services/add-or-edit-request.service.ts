import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ORDER_FORM_INITIAL_DATA, OrderGraphFormData, Request } from '../models/request';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AddOrEditRequestService {
  orderForm: OrderGraphFormData = ORDER_FORM_INITIAL_DATA;

  protected constructor(protected http: HttpClient) {}

  async updateOne(id: string, data: Partial<Request>) {
    const result = await firstValueFrom(this.http.put<Request>(`requests/${id}`, data));
    return result;
  }

  async addOne(data: Partial<Request>) {
    const result = await firstValueFrom(this.http.post<Request>('requests', data));
    return result;
  }

  resetForm() {
    this.orderForm = {
      ...ORDER_FORM_INITIAL_DATA,
    };
  }

  updateForm(partialData: Partial<OrderGraphFormData>) {
    const currentCreatedAt = this.orderForm.createdAt;
    this.orderForm = {
      ...this.orderForm,
      ...partialData,
      createdAt: partialData.createdAt && !currentCreatedAt ? partialData.createdAt : currentCreatedAt,
    };
  }
}
