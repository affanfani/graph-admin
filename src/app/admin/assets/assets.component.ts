import { Component, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Admin, AdminType } from 'src/app/shared/models/admin';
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
  tabs = [Constants.assetsTabs.backgrounds, Constants.assetsTabs.soundtracks, Constants.assetsTabs.brushes];
  user: Admin;
  adminType = AdminType;

  constructor(public tabService: TabService, private authService: AuthService, private viewAsService: ViewAsService) {
    this.user = this.authService.user;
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
