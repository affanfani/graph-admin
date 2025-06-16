import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';

@Component({
  selector: 'app-update-summary-dialog',
  templateUrl: './update-summary-dialog.component.html',
  styleUrls: ['./update-summary-dialog.component.scss']
})
export class UpdateSummaryDialogComponent implements OnInit {
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private router: Router,
    private dialogRef: MatDialogRef<UpdateSummaryDialogComponent>
  ) {}

  ngOnInit(): void {
    console.log('Update dialog opened. Data:', this.data);

    // Auto-close and navigate after 1.5 seconds
    setTimeout(() => this.closeDialog(), 1500);
  }

  async closeDialog(): Promise<void> {
    this.dialogRef.close();
    await this.router.navigate(['/admin/orders']);
  }
}
