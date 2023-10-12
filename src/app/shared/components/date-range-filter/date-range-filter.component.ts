import { Component, Input, OnInit } from '@angular/core';
import { MatCalendarCellClassFunction } from '@angular/material/datepicker';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as dayjs from 'dayjs';
import { Subject } from 'rxjs';
import { debounceTime, take, throttleTime } from 'rxjs/operators';

@UntilDestroy()
@Component({
  selector: 'app-date-range-filter',
  templateUrl: './date-range-filter.component.html',
  styleUrls: ['./date-range-filter.component.scss'],
})
export class DateRangeFilterComponent implements OnInit {
  @Input() startField = 'startDate';
  @Input() endField = 'endDate';
  @Input() placeholder = 'Filter by date range';

  @Input() min: Date;
  @Input() max: Date;
  @Input() dateClass: MatCalendarCellClassFunction<Date>;

  dateChange = new Subject<void>();

  // prevStart: Date;
  start: Date;
  end: Date;

  constructor(private router: Router, private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.route.queryParamMap.pipe(take(1)).subscribe((params) => {
      const startStr = params.get(this.startField);
      const endStr = params.get(this.endField);

      const dayjsStart = dayjs(startStr);
      const dayjsEnd = dayjs(endStr);

      if (dayjsStart.isValid()) {
        this.start = dayjsStart.toDate();
        // assigning value to prevStart here prevents request when only start date is selected after page load
        // this.prevStart = this.start;
      }
      if (dayjsEnd.isValid()) {
        this.end = dayjsEnd.toDate();
        // const dateEnd = new Date(this.end.toISOString());
        // this.end = new Date(dateEnd.getTime() + dateEnd.getTimezoneOffset() * 60 * 1000);
      }
    });

    this.dateChange
      .asObservable()
      .pipe(debounceTime(100), untilDestroyed(this))
      .subscribe(() => {
        this.dateChanged();
      });
  }

  dateChanged() {
    if (this.start && !this.end) {
      const isoDateStart = new Date(this.start.toISOString());
      // if (this.prevStart && this.start.getDate() === this.prevStart.getDate()) {
      this.start = isoDateStart;
      // } else {
      // this.start = StringUtils.convertUTCDateToLocalDate(isoDateStart);
      // }
      // this.prevStart = this.start;
    }
    if (
      !this.start ||
      !this.end ||
      this.start > this.end
      // (this.prevStart && this.prevStart.getDate() > this.start.getDate())
    ) {
      return;
    }
    if (this.end) {
      // const dateEnd = new Date(this.end.toISOString());
      // this.end = StringUtils.convertUTCDateToLocalDate(dateEnd);
      let dayjsEnd = dayjs(this.end);
      dayjsEnd = dayjsEnd.add(23, 'hours');
      dayjsEnd = dayjsEnd.add(59, 'minutes');
      dayjsEnd = dayjsEnd.add(59, 'seconds');
      this.end = dayjsEnd.toDate();
    }
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        start: 0,
        [this.startField]: this.start.toISOString(),
        [this.endField]: this.end.toISOString(),
      },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
    // for correct display of date picker
    // const dateEnd = new Date(this.end.toISOString());
    // this.end = StringUtils.convertLocalDateToUTCDate(dateEnd);
  }

  clear() {
    this.start = null;
    this.end = null;
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        start: 0,
        [this.startField]: null,
        [this.endField]: null,
      },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
