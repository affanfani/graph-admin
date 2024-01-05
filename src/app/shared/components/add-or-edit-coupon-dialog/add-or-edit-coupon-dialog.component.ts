import { Component, Inject, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AuthService } from '../../services/auth.service';
import { TabService } from '../../services/tab.service';
import { ToastService } from '../../services/toast.service';
import { Coupon, CouponType, CouponTypeAll } from 'src/app/shared/models/coupon-model';
import { CouponsService } from 'src/app/shared/services/coupons.service';
import dayjs from 'dayjs';

export interface AddOrEditCouponDialogData extends Partial<Coupon> {
  mode: 'add' | 'edit';
  coupon?: Coupon;
  notables: { _id: string; fullName: string }[];
}

@Component({
  selector: 'app-add-or-edit-coupon-dialog',
  templateUrl: './add-or-edit-coupon-dialog.component.html',
  styleUrls: ['./add-or-edit-coupon-dialog.component.scss'],
})
export class AddOrEditCouponDialogComponent {
  error: any;
  couponTypes = CouponTypeAll.map((item) => ({ label: item, value: item }));
  isLoading: boolean;
  CouponType = CouponType;
  minDate = new Date();
  coupon: Coupon;
  isEditMode: boolean;
  notables: { _id: string; fullName: string }[];
  @ViewChild('couponForm') couponForm: HTMLFormElement;

  constructor(
    public dialogRef: MatDialogRef<AddOrEditCouponDialogComponent>,
    private toastService: ToastService,
    private authService: AuthService,
    private couponService: CouponsService,
    public tabService: TabService,
    @Inject(MAT_DIALOG_DATA) public data: AddOrEditCouponDialogData
  ) {
    this.notables = data.notables;
    this.isEditMode = data.mode === 'edit';
    if (this.isEditMode && data.coupon) {
      this.coupon = data.coupon;
    } else {
      this.coupon = {
        name: '',
        code: '',
        active: true,
        startDate: undefined,
        usage: undefined,
        value: undefined,
        type: CouponType.PERCENTAGE,
      };
    }
  }

  async onSaveChanges(): Promise<void> {
    this.isLoading = true;
    try {
      if (this.coupon.type === CouponType.PERCENTAGE && this.coupon.value > 100) {
        this.couponForm.form.controls['value'].setErrors({ incorrect: true });
        this.couponForm.form.controls['value'].markAsTouched();
        this.error = 'The value cannot exceed 100%.';
        return;
      }
      this.coupon.name = this.coupon.name.trim();
      this.coupon.code = this.coupon.code.trim();
      let newCoupon: Coupon;
      if (this.isEditMode) {
        newCoupon = await this.couponService.updateOne(this.coupon._id, this.coupon);
        this.dialogRef.close({ hasChanged: true, couponId: newCoupon._id });
      } else {
        newCoupon = await this.couponService.addOne(this.coupon);
        this.dialogRef.close({ hasAdded: true, couponId: newCoupon._id });
      }
      this.toastService.showSuccess(`Coupon ${this.isEditMode ? 'updated' : 'added'}`);
    } catch (error) {
      this.toastService.showError(error);
    } finally {
      this.isLoading = false;
    }
  }

  getMinEndDate = () => {
    const fromDate = this.coupon.startDate ?? new Date();
    return dayjs(fromDate).add(1, 'day').toDate();
  };
}
