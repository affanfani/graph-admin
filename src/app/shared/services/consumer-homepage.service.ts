import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ConsumerHomepage } from '../models/consumer-homepage';

@Injectable({
  providedIn: 'root',
})
export class ConsumerHomepageService {
  constructor(private http: HttpClient) {}

  getHomepage() {
    return firstValueFrom(this.http.get<ConsumerHomepage>('consumer-homepage'));
  }

  updateHomepage(updates: Partial<ConsumerHomepage>) {
    return firstValueFrom(this.http.post<ConsumerHomepage>('consumer-homepage', updates));
  }
}
