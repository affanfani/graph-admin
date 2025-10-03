import { Component, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Theme } from 'src/app/shared/models/theme';
import { ThemeService } from 'src/app/shared/services/theme.service';
import { ToastService } from 'src/app/shared/services/toast.service';

@UntilDestroy()
@Component({
  selector: 'app-theme-selector',
  templateUrl: './theme-selector.component.html',
  styleUrls: ['./theme-selector.component.scss']
})
export class ThemeSelectorComponent implements OnInit {
  currentTheme: Theme | null = null;
  isLoading = false;
  isSaving = false;

  availableThemes = [
    { name: 'Son of Anarchy', value: 'sonofanarchy' as const, description: 'Blood theme based on the season Son of Anarchy' },
    { name: 'Standard', value: 'standard' as const, description: 'Classic dark theme' }
  ];

  constructor(
    private themeService: ThemeService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadCurrentTheme();
  }

  async loadCurrentTheme(): Promise<void> {
    try {
      this.isLoading = true;
      const response = await this.themeService.getCurrentTheme();
      // Handle the API response format: {"siteTheme":"standard"}
      this.currentTheme = {
        name: this.availableThemes.find(t => t.value === response.siteTheme)?.name || response.siteTheme,
        value: response.siteTheme as 'sonofanarchy' | 'standard',
        isActive: true
      };
    } catch (error) {
      this.toastService.showError('Failed to load current theme');
      console.error('Error loading current theme:', error);
    } finally {
      this.isLoading = false;
    }
  }

  async switchTheme(themeValue: 'sonofanarchy' | 'standard'): Promise<void> {
    try {
      this.isSaving = true;
      const response = await this.themeService.setActiveTheme(themeValue);
      
      // Update current theme with the response
      this.currentTheme = {
        name: this.availableThemes.find(t => t.value === response.siteTheme)?.name || response.siteTheme,
        value: response.siteTheme as 'sonofanarchy' | 'standard',
        isActive: true
      };
      
      this.toastService.showSuccess(`Theme switched to ${this.currentTheme.name}`);
    } catch (error) {
      this.toastService.showError('Failed to switch theme');
      console.error('Error switching theme:', error);
    } finally {
      this.isSaving = false;
    }
  }


  isThemeActive(themeValue: string): boolean {
    return this.currentTheme?.value === themeValue;
  }

  getThemeDescription(themeValue: string): string {
    return this.availableThemes.find(t => t.value === themeValue)?.description || '';
  }
}
