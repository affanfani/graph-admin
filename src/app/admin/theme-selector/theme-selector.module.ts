import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeSelectorRoutingModule } from './theme-selector-routing.module';
import { ThemeSelectorComponent } from './theme-selector.component';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [
    ThemeSelectorComponent
  ],
  imports: [
    CommonModule,
    ThemeSelectorRoutingModule,
    SharedModule
  ]
})
export class ThemeSelectorModule { }
