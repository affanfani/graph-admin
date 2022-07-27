import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AdminStatus, AdminTypeAll, Concierge } from 'src/app/shared/models/admin';
import { NotableService } from 'src/app/shared/services/notable.service';
import { AdminUserService } from '../../../../shared/services/admin-user.service';
import { Chart, registerables } from 'chart.js';
import { ChartUtils } from 'src/app/shared/utils/chart.utils';

@UntilDestroy()
@Component({
  selector: 'app-overview-user-profile-concierge',
  templateUrl: './overview-user-profile-concierge.component.html',
  styleUrls: ['./overview-user-profile-concierge.component.scss'],
})
export class OverviewUserProfileConciergeComponent implements OnInit {
  error: any;
  adminStatuses = { ...AdminStatus };
  admineTypes = AdminTypeAll.map((item) => ({ label: item, value: item }));
  @Input() isLoading = false;

  user: Concierge;
  chart: any;

  constructor(
    public route: ActivatedRoute,
    private adminUserService: AdminUserService,
    public router: Router,
    private notableService: NotableService
  ) {
    Chart.register(...registerables);
  }

  ngOnInit() {
    this.route.params.pipe(untilDestroyed(this)).subscribe(async (params) => {
      this.user = await this.adminUserService.getOne(params.id);
    });

    this.adminUserService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(async () => {
        await this.refreshUser();
      });
    this.notableService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(async () => {
        await this.refreshUser();
      });

    this.displayTrackRecord();
  }

  displayTrackRecord() {
    const inputs = {
      min: -100,
      max: 100,
      count: 8,
      decimals: 2,
      continuity: 1,
    };

    const generateLabels = () => {
      return ChartUtils.months({ count: inputs.count });
    };

    const generateData = () => ChartUtils.numbers(inputs);

    // const data = {
    //   labels: generateLabels(),
    //   datasets: [
    //     {
    //       label: 'Dataset',
    //       data: generateData(),
    //       borderColor: ChartUtils.CHART_COLORS.red,
    //       backgroundColor: ChartUtils.transparentize(ChartUtils.CHART_COLORS.red),
    //       fill: false,
    //     },
    //   ],
    // };

    const data = {
      labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July'],
      datasets: [
        {
          label: 'My First dataset',
          data: [65, 59, 80, 81, 56, 55, 40],
          borderColor: 'rgba(75,192,192,1)',
          backgroundColor: 'rgba(75,192,192,0.4)',
          fill: false,
        },
      ],
    };

    this.chart = new Chart('track-record-canvas', {
      type: 'line',
      data: data,
      options: {
        plugins: {
          filler: {
            propagate: false,
          },
          title: {
            display: true,
            text: 'Track record test',
          },
        },
        interaction: {
          intersect: false,
        },
      },
    });
  }

  async refreshUser() {
    this.user = await this.adminUserService.getOne(this.user._id);
  }
}
