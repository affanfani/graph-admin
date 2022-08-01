import { Location } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AcceptedMimeTypes } from 'src/app/shared/components/upload/upload.component';
import { Notable, notableProfessions, NotableStatus } from 'src/app/shared/models/notable';
import { NotableService } from 'src/app/shared/services/notable.service';
import { ToastService } from 'src/app/shared/services/toast.service';
import { StringUtils } from 'src/app/shared/utils/string.utils';

@UntilDestroy()
@Component({
  selector: 'app-overview-user-notable',
  templateUrl: './overview-user-notable.component.html',
  styleUrls: ['./overview-user-notable.component.scss'],
})
export class OverviewUserNotableComponent implements OnInit {
  error: any;
  notableStatuses = Object.values(NotableStatus).map((item) => ({ label: item, value: item }));
  notableProfessions = Object.values(notableProfessions).map((item) => ({
    label: item,
    value: StringUtils.capitalizeFirstLetter(item),
  }));
  acceptedMimeTypes = { ...AcceptedMimeTypes };

  mode: 'add' | 'edit' = 'edit';
  @Input() isLoading = false;

  @Input() user: Notable = {
    firstName: '',
    lastName: '',
    profession: undefined,
    phone: '',
    email: '',
    status: NotableStatus.active,
    graphPrice: undefined,
    brokerTake: undefined,
    graphAssetUrl: '',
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

  closeAddNotable() {
    this.router.navigate(['/admin/overview'], { fragment: 'notables' });
  }
}
