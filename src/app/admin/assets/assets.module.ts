import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from 'src/app/shared/shared.module';
import { AssetsComponent } from './assets.component';
import { AssetsRoutingModule } from './assets-routing.module';
import { AssetsBackgroundsComponent } from './assets-backgrounds/assets-backgrounds.component';
import { AssetsSoundtracksComponent } from './assets-soundtracks/assets-soundtracks.component';
import { AssetsBrushesComponent } from './assets-brushes/assets-brushes.component';

@NgModule({
  declarations: [AssetsComponent, AssetsBackgroundsComponent, AssetsSoundtracksComponent, AssetsBrushesComponent],
  imports: [CommonModule, AssetsRoutingModule, SharedModule],
})
export class AssetsModule {}
