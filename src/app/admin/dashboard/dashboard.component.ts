import { Component, OnInit } from '@angular/core';
import { DateFilterFn, MatCalendarCellClassFunction } from '@angular/material/datepicker';
import * as dayjs from 'dayjs';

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

  date: Date;
  minDate: Date = dayjs().startOf('month').toDate();
  maxDate: Date = dayjs().endOf('month').startOf('day').toDate();

  constructor() {}

  ngOnInit(): void {}

  dateFilter: DateFilterFn<Date> = (d: Date | null): boolean => {
    const day = (d || new Date()).getDay();
    // Prevent Saturday and Sunday from being selected.
    return day !== 0 && day !== 6;
  };

  dateClass: MatCalendarCellClassFunction<Date> = (cellDate, view) => {
    // Only highligh dates inside the month view.
    if (view === 'month') {
      const date = cellDate.getDate();
      // Highlight the 1st and 20th day of each month.
      return date % 4 === 0 ? 'custom-date-class' : '';
    }
    return '';
  };
}
