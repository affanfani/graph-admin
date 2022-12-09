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
import { NotableAssetsComponent } from './overview-notable/overview-user-profile-notable/notable-uploads/notable-assets/notable-assets.component';
import { NotableUploadsComponent } from './overview-notable/overview-user-profile-notable/notable-uploads/notable-uploads.component';
import { NotableLatestGraphComponent } from './overview-notable/overview-user-profile-notable/notable-uploads/notable-latest-graph/notable-latest-graph.component';
import { DeviceVerificationDialogComponent } from './overview-notable/overview-user-profile-notable/notable-details/device-verification-dialog/device-verification-dialog.component';
import { NotableIntroVideoAssetsComponent } from './overview-notable/overview-user-profile-notable/notable-intro-video-assets/notable-intro-video-assets.component';
import { NotableSelectAssetDialogComponent } from './overview-notable/overview-user-profile-notable/notable-select-asset-dialog/notable-select-asset-dialog.component';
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
    NotableUploadsComponent,
    DeviceVerificationDialogComponent,
    NotableIntroVideoAssetsComponent,
    NotableSelectAssetDialogComponent,
  ],
  imports: [CommonModule, OverviewRoutingModule, SharedModule],
})
export class OverviewModule {}
