import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';

@Component({
  selector: 'app-update-summary-dialog',
  templateUrl: './update-summary-dialog.component.html',
  styleUrls: ['./update-summary-dialog.component.scss']
})
export class UpdateSummaryDialogComponent implements OnInit {
  message: string;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { updatedFields?: any; message?: string },
    private router: Router,
    private dialogRef: MatDialogRef<UpdateSummaryDialogComponent>
  ) {}

  ngOnInit(): void {
    this.message = this.data?.message || 'Your changes were saved successfully.';
    console.log('Update dialog opened. Data:', this.data);

    // Auto-close and navigate after 1.5 seconds
    setTimeout(() => this.closeDialog(), 1500);
  }

  async closeDialog(): Promise<void> {
    this.dialogRef.close();
    await this.router.navigate(['/admin/orders']);
  }
}
