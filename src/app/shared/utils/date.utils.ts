import * as dayjs from 'dayjs';
import 'dayjs/locale/en-gb';

dayjs.locale('en-gb');

type Unit = 'millis' | 'seconds' | 'minutes' | 'hours' | 'days';

export class DateUtils {
  private static inMillis(unit: Unit = 'millis'): number {
    let toMillis = 1;
    switch (unit) {
      case 'days':
        toMillis *= 24;
      case 'hours':
        toMillis *= 60;
      case 'minutes':
        toMillis *= 60;
      case 'seconds':
        toMillis *= 1000;
    }
    return toMillis;
  }

  static diff(start: Date, end: Date, unit: Unit = 'millis'): number {
    const millis = this.inMillis(unit);
    const diffTime = end.getTime() - start.getTime();
    return Math.ceil(diffTime / millis);
  }

  static add(date: Date, value: number, unit: Unit = 'millis'): Date {
    const millis = this.inMillis(unit) * value;
    return new Date(date.getTime() + millis);
  }
}
