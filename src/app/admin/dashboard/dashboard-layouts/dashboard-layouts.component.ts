import { Component, OnInit, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'app-dashboard-layouts',
  templateUrl: './dashboard-layouts.component.html',
  styleUrls: ['./dashboard-layouts.component.scss'],
})
export class DashboardLayoutsComponent implements OnInit {
  imageRange = new Array(8);

  constructor() {}

  ngOnInit(): void {}

  random() {
    return Math.random();
  }
}
