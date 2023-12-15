import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from 'src/app/shared/shared.module';
import { AssetsComponent } from './assets.component';
import { AssetsRoutingModule } from './assets-routing.module';
import { AssetsBackgroundsComponent } from './assets-backgrounds/assets-backgrounds.component';
import { AssetsSoundtracksComponent } from './assets-soundtracks/assets-soundtracks.component';
import { BackgroundUploadDialogComponent } from '../../shared/components/background-upload-dialog/background-upload-dialog.component';
import { AssetsIntroOutroVideosComponent } from './assets-intro-outro-videos/assets-intro-outro-videos.component';
import { VideoUploadDialogComponent } from './video-upload-dialog/video-upload-dialog.component';

@NgModule({
  declarations: [
    AssetsComponent,
    AssetsBackgroundsComponent,
    AssetsSoundtracksComponent,
    AssetsIntroOutroVideosComponent,
    BackgroundUploadDialogComponent,
    VideoUploadDialogComponent,
  ],
  imports: [CommonModule, AssetsRoutingModule, SharedModule],
})
export class AssetsModule {}
