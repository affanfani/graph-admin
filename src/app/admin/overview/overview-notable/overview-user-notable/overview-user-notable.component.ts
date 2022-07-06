import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { User, UserStatus, UserType, UserTypeAll } from 'src/app/shared/models/user';
import { ToastService } from 'src/app/shared/services/toast.service';
import { UserService } from 'src/app/shared/services/user.service';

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

  @Input() user: User = {
    email: '',
    status: UserStatus.active,
    type: UserType.customer,
  };

  constructor(
    private route: ActivatedRoute,
    private userService: UserService,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit() {
    this.route.params.pipe(untilDestroyed(this)).subscribe(async (params) => {
      if (params.id === 'add') {
        this.mode = 'add';
      } else {
        this.mode = 'edit';
        this.user = await this.userService.getOne(params.id);
      }
    });
  }

  async onSubmit() {
    try {
      this.error = null;
      this.isLoading = true;

      switch (this.mode) {
        case 'edit':
          await this.userService.updateOne(this.user._id, this.user);
          await this.toast.show('Notable updated');
          break;
        case 'add':
          await this.userService.addOne(this.user);
          await this.toast.show('Notable created');
          break;
      }

      await this.router.navigate(['/admin/overview'], { fragment: 'notables' });
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }
}
