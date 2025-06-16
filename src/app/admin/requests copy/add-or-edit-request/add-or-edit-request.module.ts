import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';
import { AddOrEditRequestComponent } from './add-or-edit-request.component';
import { AddOrEditRequestRoutingModule } from './add-or-edit-request-routing.module';
<<<<<<< Updated upstream
import { DesignGraphComponent } from '../../requests/add-or-edit-request/design-graph/design-graph.component';
import { MusicGraphComponent } from '../../requests/add-or-edit-request/music-graph/music-graph.component';
import { RecipientGraphComponent } from '../../requests/add-or-edit-request/recipient-graph/recipient-graph.component';
import { PreviewGraphComponent } from '../../requests/add-or-edit-request/preview-graph/preview-graph.component';
import { InstructionsGraphComponent } from '../../requests/add-or-edit-request/instructions-graph/instructions-graph.component';
import { ReviewGraphComponent } from '../../requests/add-or-edit-request/review-graph/review-graph.component';
=======
import { DesignGraphComponent } from './design-graph/design-graph.component';
import { MusicGraphComponent } from './music-graph/music-graph.component';
import { RecipientGraphComponent } from './recipient-graph/recipient-graph.component';
import { PreviewGraphComponent } from './preview-graph/preview-graph.component';
import { InstructionsGraphComponent } from './instructions-graph/instructions-graph.component';
import { ReviewGraphComponent } from './review-graph/review-graph.component';
>>>>>>> Stashed changes

@NgModule({
  declarations: [
    AddOrEditRequestComponent,
    DesignGraphComponent,
    MusicGraphComponent,
    RecipientGraphComponent,
    PreviewGraphComponent,
    InstructionsGraphComponent,
    ReviewGraphComponent,
  ],
  imports: [CommonModule, AddOrEditRequestRoutingModule, SharedModule],
})
export class AddOrEditRequestModule {}
