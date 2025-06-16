import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ORDER_FORM_INITIAL_DATA, OrderGraphFormData, Request } from '../models/request';
import { ORDER_DATA_STORAGE_KEY } from '../models/request';
import { firstValueFrom } from 'rxjs';
@Injectable({
  providedIn: 'root',
})
export class AddOrEditRequestService {
  orderForm: OrderGraphFormData = ORDER_FORM_INITIAL_DATA;
  protected constructor(protected http: HttpClient) {
    const orderFormData = localStorage.getItem(ORDER_DATA_STORAGE_KEY);
    if (!orderFormData) return;
    this.updateForm(JSON.parse(orderFormData));
  }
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
    localStorage.setItem(ORDER_DATA_STORAGE_KEY, JSON.stringify(this.orderForm));
  }
}