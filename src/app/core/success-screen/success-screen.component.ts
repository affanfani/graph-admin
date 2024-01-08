import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { SuccessScreenDialog } from 'src/app/admin/overview/overview-notable/add-or-edit-notable/add-or-edit-notable.component';
import { OrderFormMode } from 'src/app/shared/models/request';

@Component({
  selector: 'app-success-screen',
  templateUrl: './success-screen.component.html',
  styleUrls: ['./success-screen.component.scss'],
})
export class SuccessScreenComponent implements OnInit {
  OrderFormMode = OrderFormMode;
  notableId: string;

  constructor(
    private router: Router,
    public dialogRef: MatDialogRef<SuccessScreenComponent>,
    @Inject(MAT_DIALOG_DATA) public data: SuccessScreenDialog
  ) {
    if (data && data.notableId) {
      this.notableId = data.notableId;
    }
  }

  ngOnInit(): void {
    if (this.data?.orderId) {
      setTimeout(() => {
        this.router.navigate(['/admin/orders']);
        this.dialogRef.close();
      }, 3000);
      return;
    }
    if (!this.notableId || this.data?.hasCreatedAdminAccount) {
      setTimeout(() => {
        this.router.navigate(['/login']);
        this.dialogRef.close();
      }, 3000);
      return;
    }
    setTimeout(() => {
      this.router.navigate([`admin/overview/notable/${this.notableId}`]);
      this.dialogRef.close();
    }, 3000);
  }
}
