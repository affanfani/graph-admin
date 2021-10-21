import * as dayjs from 'dayjs';
import 'dayjs/locale/en-gb';

dayjs.locale('en-gb');

type Unit = 'millis' | 'seconds' | 'minutes' | 'hours' | 'days';

export class DateUtils {
  private static inMillis(unit: Unit = 'millis'): number {
    switch (unit) {
      case 'days':
        return 1000 * 60 * 60 * 24;
      case 'hours':
        return 1000 * 60 * 60;
      case 'minutes':
        return 1000 * 60;
      case 'seconds':
        return 1000;
      default:
        return 1;
    }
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
