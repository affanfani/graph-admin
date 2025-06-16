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
    console.log('Dialog data:', this.data);
  }
  
  getUpdatedKeys(): string[] {
    return this.data?.updatedFields ? Object.keys(this.data.updatedFields) : [];
  }
  
  formatFieldName(key: string): string {
    return key
      .replace(/([A-Z])/g, ' $1')
      .replace(/_/g, ' ')
      .replace(/^\w/, c => c.toUpperCase())
      .trim();
  }
  
  formatFieldValue(value: any): string {
    if (value === null || value === undefined) return 'N/A';
    if (typeof value === 'object') return Array.isArray(value) ? value.join(', ') : JSON.stringify(value, null, 2);
    return String(value);
  }
  
  async closeDialog(): Promise<any> {
    await this.router.navigate(["/admin/orders"])
    this.dialogRef.close();
  }
}