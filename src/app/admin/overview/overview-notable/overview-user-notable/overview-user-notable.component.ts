import { Location } from '@angular/common';
import { Component, Input, OnInit, ViewEncapsulation } from '@angular/core';
import { FormControl } from '@angular/forms';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AcceptedMimeTypes } from 'src/app/shared/components/upload/upload.component';
import { Notable, notableProfessions, NotableStatus } from 'src/app/shared/models/notable';
import { NotableService } from 'src/app/shared/services/notable.service';
import { ToastService } from 'src/app/shared/services/toast.service';
import { StringUtils } from 'src/app/shared/utils/string.utils';
import { MatChipInputEvent } from '@angular/material/chips';

@UntilDestroy()
@Component({
  selector: 'app-overview-user-notable',
  templateUrl: './overview-user-notable.component.html',
  styleUrls: ['./overview-user-notable.component.scss'],
  encapsulation: ViewEncapsulation.None,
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
  emails: string[] = [];
  emailCtrl = new FormControl('');
  separatorKeysCodes: number[] = [ENTER, COMMA];

  @Input() isLoading = false;

  @Input() user: Notable = {
    firstName: '',
    lastName: '',
    profession: undefined,
    phone: '',
    email: '',
    status: NotableStatus.active,
    graphPrice: 0,
    brokerTake: 0,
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

  addEmail(event: MatChipInputEvent): void {
    const value = (event.value || '').trim();

    // Add email
    if (value) {
      this.emails.push(value);
    }

    // Clear the input value
    event.chipInput!.clear();

    this.emailCtrl.setValue(null);
  }

  removeEmail(email: string): void {
    const index = this.emails.indexOf(email);

    if (index >= 0) {
      this.emails.splice(index, 1);
    }
  }

  closeAddNotable() {
    this.router.navigate(['/admin/overview'], { fragment: 'notables' });
  }
}
