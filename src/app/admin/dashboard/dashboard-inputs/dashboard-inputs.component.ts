import { Component, ViewEncapsulation } from '@angular/core';
import { DateFilterFn, MatCalendarCellClassFunction } from '@angular/material/datepicker';
import * as dayjs from 'dayjs';

@Component({
  selector: 'app-dashboard-inputs',
  templateUrl: './dashboard-inputs.component.html',
  styleUrls: ['./dashboard-inputs.component.scss'],
})
export class DashboardInputsComponent {
  // Upload input component
  file?: File;

  // Select component
  types = [
    { label: 'Normal', value: 'normal' },
    { label: 'Pro', value: 'pro' },
    { label: 'Admin', value: 'admin' },
  ];
  type: string;

  // Select HTTP input component
  userId: string;

  // Emoji input component
  emojiMessage: string;

  // Date input component
  date: Date;
  minDate: Date = dayjs().startOf('month').toDate();
  maxDate: Date = dayjs().endOf('month').startOf('day').toDate();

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
