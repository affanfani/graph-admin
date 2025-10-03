import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrudService } from './crud.service';
import { Theme } from '../models/theme';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ThemeService extends CrudService<Theme> {
  constructor(http: HttpClient) {
    super(http, 'consumer-homepage');
  }

  async getCurrentTheme(): Promise<{siteTheme: string}> {
    return firstValueFrom(this.http.get<{siteTheme: string}>(`${this.endpoint}/site-theme`));
  }

  async updateTheme(themeId: string, theme: Partial<Theme>): Promise<Theme> {
    return this.updateOne(themeId, theme);
  }

  async setActiveTheme(themeValue: 'sonofanarchy' | 'standard'): Promise<{siteTheme: string}> {
    return firstValueFrom(this.http.put<{siteTheme: string}>(`${this.endpoint}/site-theme/update`, { theme: themeValue }));
  }
}
