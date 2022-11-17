import { Pipe, PipeTransform } from '@angular/core';
import * as dayjs from 'dayjs';

@Pipe({
  name: 'intervalDisplay',
})
export class IntervalDisplayPipe implements PipeTransform {
  transform(value: string | null): string {
    if (!value) {
      return '';
    }
    let date = dayjs(value);
    date = date.subtract(1, 'day');

    const isoDate = new Date(date.toISOString());
    const month = isoDate.toLocaleString('default', { month: 'short' });
    return date.date() + ' ' + month + ' ' + date.year();
  }
}
