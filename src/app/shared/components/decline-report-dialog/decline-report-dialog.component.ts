import { Component, Inject, Input, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-decline-report-dialog',
  templateUrl: './decline-report-dialog.component.html',
  styleUrls: ['./decline-report-dialog.component.scss'],
})
export class DeclineReportDialogComponent implements OnInit {
  title: string;
  message: string;
  actionMessage: string;
  cancelMessage: string;
  color: 'warn' | 'info';
  declineDescription: string;

  constructor(public dialogRef: MatDialogRef<DeclineReportDialogComponent>, @Inject(MAT_DIALOG_DATA) public data: any) {
    this.title = (data || {}).title || 'Attention';
    this.message = (data || {}).message || 'Are you sure you want to perform this action?';
    this.actionMessage = (data || {}).actionMessage || 'Yes';
    this.cancelMessage = (data || {}).cancelMessage || 'Cancel';
    this.color = (data || {}).color || 'info';
  }

  ngOnInit() {}
}
