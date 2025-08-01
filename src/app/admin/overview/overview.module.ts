import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { OverviewRoutingModule } from './overview-routing.module';
import { OverviewComponent } from './overview.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { OverviewConciergeComponent } from './overview-concierge/overview-concierge.component';
import { OverviewBrokerComponent } from './overview-broker/overview-broker.component';
import { OverviewNotableComponent } from './overview-notable/overview-notable.component';
import { OverviewUserProfileConciergeComponent } from './overview-concierge/overview-user-profile-concierge/overview-user-profile-concierge.component';
import { OverviewUserProfileBrokerComponent } from './overview-broker/overview-user-profile-broker/overview-user-profile-broker.component';
import { AddOrEditNotableComponent } from './overview-notable/add-or-edit-notable/add-or-edit-notable.component';
import { OverviewUserProfileNotableComponent } from './overview-notable/overview-user-profile-notable/overview-user-profile-notable.component';
import { OverviewCustomersComponent } from './overview-customers/overview-customers.component';
import { NotableDetailsComponent } from './overview-notable/overview-user-profile-notable/notable-details/notable-details.component';
import { NotableStatsComponent } from './overview-notable/overview-user-profile-notable/notable-stats/notable-stats.component';
import { NotableAssetsComponent } from './overview-notable/overview-user-profile-notable/notable-assets/notable-assets.component';
import { NotableBrushesComponent } from './overview-notable/overview-user-profile-notable/notable-brushes/notable-brushes.component';
import { NotableLatestGraphComponent } from './overview-notable/overview-user-profile-notable/notable-latest-graph/notable-latest-graph.component';
import { DeviceVerificationDialogComponent } from './overview-notable/overview-user-profile-notable/notable-details/device-verification-dialog/device-verification-dialog.component';
import { NotableIntroVideoAssetsComponent } from './overview-notable/overview-user-profile-notable/notable-intro-video-assets/notable-intro-video-assets.component';
import { NotableSelectAssetDialogComponent } from './overview-notable/overview-user-profile-notable/notable-select-asset-dialog/notable-select-asset-dialog.component';
import { NotableVerificationPicturesComponent } from './overview-notable/overview-user-profile-notable/notable-verification-pictures/notable-verification-pictures.component';
import { OverviewApplicantsComponent } from './overview-applicants/overview-applicants.component';
import { NotableRequestComponent } from './overview-notable/overview-user-profile-notable/notable-intro-video-assets/notable-request-table/notable-request-table.component';
import { NotableUnassigedScenesComponent } from './overview-notable/overview-user-profile-notable/notable-unassigned-scenes/notable-unassigned-scenes.component';
import { UploadModalComponent } from './overview-notable/overview-user-profile-notable/notable-unassigned-scenes/upload-modal/upload-modal.component';
import { OverviewSuperadminsComponent } from './overview-superadmins/overview-superadmins.component';
@NgModule({
  declarations: [
    OverviewComponent,
    OverviewConciergeComponent,
    OverviewBrokerComponent,
    OverviewNotableComponent,
    OverviewUserProfileConciergeComponent,
    OverviewUserProfileBrokerComponent,
    AddOrEditNotableComponent,
    OverviewUserProfileNotableComponent,
    OverviewCustomersComponent,
    NotableDetailsComponent,
    NotableStatsComponent,
    NotableLatestGraphComponent,
    NotableAssetsComponent,
    NotableBrushesComponent,
    DeviceVerificationDialogComponent,
    NotableIntroVideoAssetsComponent,
    NotableRequestComponent,
    NotableSelectAssetDialogComponent,
    NotableVerificationPicturesComponent,
    OverviewApplicantsComponent,
    NotableUnassigedScenesComponent,
    UploadModalComponent,
    OverviewSuperadminsComponent
  ],
  imports: [CommonModule, OverviewRoutingModule, SharedModule],
})
export class OverviewModule {}
