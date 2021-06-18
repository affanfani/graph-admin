import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-date-range-filter',
  templateUrl: './date-range-filter.component.html',
  styleUrls: ['./date-range-filter.component.scss'],
})
export class DateRangeFilterComponent implements OnInit {
  @Input() startField = 'startDate';
  @Input() endField = 'endDate';
  @Input() placeholder = 'Date range'

  start: any;
  end: any;

  constructor(private router: Router, private route: ActivatedRoute) {}

  ngOnInit(): void {}

  dateChanged() {}
}
