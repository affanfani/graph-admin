import { Component, OnInit } from '@angular/core';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { SortColumnType } from 'src/app/shared/components/sort-by-column-name/sort-by-column-name.component';
import { StatusEntity } from 'src/app/shared/components/sort-by-status/sort-by-status.component';
import { ToastService } from 'src/app/shared/services/toast.service';
import { CouponsService } from '../../shared/services/coupons.service';
import { Coupon, CouponType } from '../../shared/models/coupon-model';
import { TableQueryParams } from 'src/app/shared/models/table-query-params';
import { PagedResponse } from 'src/app/shared/models/paged-response';
import { untilDestroyed } from '@ngneat/until-destroy';
import { TabService } from 'src/app/shared/services/tab.service';
import { MatDialog } from '@angular/material/dialog';
import {
  AddOrEditCouponDialogComponent,
} from 'src/app/shared/components/add-or-edit-coupon-dialog/add-or-edit-coupon-dialog.component';
import dayjs from 'dayjs';
import { ConfirmationService } from 'src/app/shared/services/confirmation.service';
import { NotableService } from 'src/app/shared/services/notable.service';

@Component({
  selector: 'app-coupons',
  templateUrl: './coupons.component.html',
  styleUrls: ['./coupons.component.scss'],
})
export class CouponsComponent extends DataTableComponent<Coupon> implements OnInit {
  displayedColumns = ['code', 'name', 'startDate', 'endDate', 'value', 'usedCount', 'active', 'actions'];
  sortColumnType = SortColumnType;
  statusEntity = StatusEntity;
  CouponType = CouponType;
  notablesList = [];

  constructor(private notableService: NotableService, private couponsService: CouponsService, private toast: ToastService, public tabService: TabService, public dialog: MatDialog, public confirmationService: ConfirmationService) {
    super(couponsService);
  }

  async fetchData(params: TableQueryParams): Promise<PagedResponse<Coupon>> {
    const data = await this.couponsService.getAll(params);
    this.notablesList = (await this.notableService.getAll({})).data.map(el=>{ return {_id: el._id, fullName:el.fullName}});
    return data;
  }

  async ngOnInit() {
    super.ngOnInit();

    this.couponsService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(() => {
        this.reloadData();
      });
  }

  async deleteCoupon(coupon: Coupon, event: any) {
    event.stopPropagation();
    this.confirmationService.confirm({
      message: `Are you sure you want to delete this coupon?`,
      actionMessage: 'Delete',
      onSuccess: async () => {
        try {
          await this.couponsService.deleteOne(coupon._id);
          this.toast.showSuccess('Coupon successfully deleted.');
        } catch (e) {
          this.toast.showError(e);
        }
      },
    });

  }

  openAddCouponDialog() {
    this.dialog.open(AddOrEditCouponDialogComponent, {
      width: '560px',
      data: {
        mode: 'add',
        notables: this.notablesList
      },
    });
  }

  openEditCouponDialog(coupon: Coupon, mouseEvent?: any) {
    if (mouseEvent) mouseEvent.stopPropagation();
    this.dialog.open(AddOrEditCouponDialogComponent, {
      width: '560px',
      data: {
        mode: 'edit',
        coupon: { ...coupon },
        notables: this.notablesList
      },
    });
  }

  parseDate(date?: Date) {
    if (!date) return '-';
    return dayjs(date).format('MMMM D, YYYY');
  }
}
