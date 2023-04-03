import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AdminStatus } from 'src/app/shared/models/admin';
import { AssetType } from 'src/app/shared/models/asset';
import { Notable } from 'src/app/shared/models/notable';
import { UserType, UserTypeAll } from 'src/app/shared/models/user';
import { AssetsService } from 'src/app/shared/services/assets.service';
import { NotableService } from 'src/app/shared/services/notable.service';

@UntilDestroy()
@Component({
  selector: 'app-overview-user-profile-notable',
  templateUrl: './overview-user-profile-notable.component.html',
  styleUrls: ['./overview-user-profile-notable.component.scss'],
})
export class OverviewUserProfileNotableComponent implements OnInit {
  adminStatuses = { ...AdminStatus };
  userTypes = UserTypeAll.map((item) => ({ label: item, value: item }));

  notable: Notable;
  userType = UserType;
  assetType = AssetType;

  constructor(
    public route: ActivatedRoute,
    public router: Router,
    private notableService: NotableService,
    private assetsService: AssetsService
  ) {}

  ngOnInit() {
    this.route.params.pipe(untilDestroyed(this)).subscribe(async (params) => {
      this.notable = await this.notableService.getOne(params.id);
    });

    this.notableService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(async () => {
        await this.refreshNotable();
      });

    this.assetsService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(async () => {
        await this.refreshNotable();
      });
  }

  async refreshNotable() {
    this.notable = await this.notableService.getOne(this.notable._id);
  }
}
