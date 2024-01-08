import { Component, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Admin, AdminType } from 'src/app/shared/models/admin';
import { AssetType } from 'src/app/shared/models/asset';
import { AuthService } from 'src/app/shared/services/auth.service';
import { TabService } from 'src/app/shared/services/tab.service';
import { ViewAsService } from 'src/app/shared/services/view-as.service';
import { Constants } from 'src/app/shared/utils/constants';
import { StringUtils } from 'src/app/shared/utils/string.utils';

@UntilDestroy()
@Component({
  selector: 'app-assets',
  templateUrl: './assets.component.html',
  styleUrls: ['./assets.component.scss'],
})
export class AssetsComponent implements OnInit {
  superadminTabs = [
    Constants.assetsTabs.backgrounds,
    Constants.assetsTabs.soundtracks,
    Constants.assetsTabs.introVideos,
    Constants.assetsTabs.outroVideos,
  ];
  brokerTabs = [Constants.assetsTabs.backgrounds, Constants.assetsTabs.soundtracks];
  tabs: string[] = this.superadminTabs;
  user: Admin;

  AdminType = AdminType;
  AssetType = AssetType;

  constructor(public tabService: TabService, private authService: AuthService, private viewAsService: ViewAsService) {
    this.user = this.authService.user;

    if (this.user.type === AdminType.SUPERADMIN) {
      this.tabs = this.superadminTabs;
    } else {
      this.tabs = this.brokerTabs;
    }
  }

  ngOnInit(): void {
    this.viewAsService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(() => {
        this.user = this.authService.user;
      });
  }

  changeTab(tab: string) {
    this.tabService.tabEntity = StringUtils.removePlural(tab);
  }
}
