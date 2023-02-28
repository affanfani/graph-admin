import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from 'src/app/shared/shared.module';
import { AssetsComponent } from './assets.component';
import { AssetsRoutingModule } from './assets-routing.module';
import { AssetsBackgroundsComponent } from './assets-backgrounds/assets-backgrounds.component';
import { AssetsSoundtracksComponent } from './assets-soundtracks/assets-soundtracks.component';
import { AssetsBrushesComponent } from './assets-brushes/assets-brushes.component';
import { BackgroundUploadDialogComponent } from './assets-backgrounds/background-upload-dialog/background-upload-dialog.component';

@NgModule({
  declarations: [
    AssetsComponent,
    AssetsBackgroundsComponent,
    AssetsSoundtracksComponent,
    AssetsBrushesComponent,
    BackgroundUploadDialogComponent,
  ],
  imports: [CommonModule, AssetsRoutingModule, SharedModule],
})
export class AssetsModule {}
