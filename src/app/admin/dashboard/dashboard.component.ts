import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  file?: File;

  types = [
    { label: 'Normal', value: 'normal' },
    { label: 'Pro', value: 'pro' },
    { label: 'Admin', value: 'admin' },
  ];
  type: string;

  userId: string;

  constructor() {}

  ngOnInit(): void {}
}
