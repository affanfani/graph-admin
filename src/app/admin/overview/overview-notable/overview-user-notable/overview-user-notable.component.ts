import { Location } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Notable, NotableStatus } from 'src/app/shared/models/notable';
import { User, UserStatus, UserType, UserTypeAll } from 'src/app/shared/models/user';
import { NotableService } from 'src/app/shared/services/notable.service';
import { ToastService } from 'src/app/shared/services/toast.service';

@UntilDestroy()
@Component({
  selector: 'app-overview-user-notable',
  templateUrl: './overview-user-notable.component.html',
  styleUrls: ['./overview-user-notable.component.scss'],
})
export class OverviewUserNotableComponent implements OnInit {
  error: any;
  userStatuses = Object.values(UserStatus).map((item) => ({ label: item, value: item }));
  userTypes = UserTypeAll.map((item) => ({ label: item, value: item }));

  mode: 'add' | 'edit' = 'edit';
  @Input() isLoading = false;

  @Input() user: Notable = {
    email: '',
    status: NotableStatus.active,
  };

  constructor(
    private route: ActivatedRoute,
    private notableService: NotableService,
    private router: Router,
    private toast: ToastService,
    private location: Location
  ) {}

  ngOnInit() {
    this.route.params.pipe(untilDestroyed(this)).subscribe(async (params) => {
      if (params.id === 'add') {
        this.mode = 'add';
      } else {
        this.mode = 'edit';
        this.user = await this.notableService.getOne(params.id);
      }
    });
  }

  async onSubmit() {
    try {
      this.error = null;
      this.isLoading = true;

      switch (this.mode) {
        case 'edit':
          await this.notableService.updateOne(this.user._id, this.user);
          await this.toast.show('Notable updated');
          break;
        case 'add':
          await this.notableService.addOne(this.user);
          await this.toast.show('Notable created');
          break;
      }

      this.location.back();
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }
}
