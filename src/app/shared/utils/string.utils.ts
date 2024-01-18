import * as dayjs from 'dayjs';
import { DatePipe } from '@angular/common';
import 'dayjs/locale/en-gb';
import * as timezone from 'dayjs/plugin/timezone';
import * as updateLocale from 'dayjs/plugin/updateLocale';
import * as utc from 'dayjs/plugin/utc';
import { Notable } from '../models/notable';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(updateLocale);
dayjs.locale('en-gb');

export class StringUtils {
  public static textHumanize(value: string) {
    return (value || '')
      .replace(/([A-Z])/g, ' $1')
      .replace(/[_|]/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/^./, (str) => str.toUpperCase());
  }

  public static removePlural(value: string) {
    if (!value) return '';
    if (value === '') return '';
    if (value.slice(-1) === 's') return value.slice(0, -1);
    return value;
  }

  public static capitalizeFirstLetter(value: string) {
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  public static trimFileNameExtension(value: string) {
    if (!value || value === '') return '';
    return value?.split('.').slice(0, -1).join('.') || value;
  }

  public static convertUTCDateToLocalDate(date: Date) {
    if (!date) return null;

    date = new Date(date);
    return new Date(date.getTime() - date.getTimezoneOffset() * 60 * 1000);
  }

  public static convertLocalDateToUTCDate(date: string | Date) {
    if (!date) return null;

    date = new Date(date);
    return new Date(date.getTime() + date.getTimezoneOffset() * 60 * 1000);
  }

  public static parseCreatedAtDate(value: string | Date) {
    const daysSinceGivenDate = (date: string | Date) => {
      return dayjs().diff(dayjs(date), 'days');
    };

    const hoursSinceGivenDate = (date: string | Date) => {
      return dayjs().diff(dayjs(date), 'hours');
    };

    const uppercaseTimeFormat = (time: string) => {
      // uppercase last 2 characters, meaning am/pm
      return time.slice(0, -2).concat(time.slice(-2).toUpperCase());
    };

    const getTodayHoursSinceMidnight = () => new Date().getHours();
    const isToday = () => getTodayHoursSinceMidnight() > hoursSinceGivenDate(value);
    const isYesterday = () => hoursSinceGivenDate(value) < 48;

    if (!value) {
      return null;
    }

    if (isToday()) {
      return 'Today, '.concat(uppercaseTimeFormat(new DatePipe('en-US').transform(value, 'h:mm a')));
    }
    if (isYesterday()) {
      return 'Yersterday, '.concat(uppercaseTimeFormat(new DatePipe('en-US').transform(value, 'h:mm a')));
    }

    value = StringUtils.convertLocalDateToUTCDate(value);
    if (daysSinceGivenDate(value) >= 365) {
      return uppercaseTimeFormat(new DatePipe('en-US').transform(value, 'MMMM d, y, h:mm a'));
    }
    return uppercaseTimeFormat(new DatePipe('en-US').transform(value, 'MMMM d, h:mm a'));
  }

  public static isEmpty(str: string | null | undefined) {
    if (str === null || str === undefined || str === '') return true;
    return false;
  }

  public static trimFileName(str: string, limit = 12) {
    if (StringUtils.isEmpty(str)) return '';

    if (str.length > limit) return str.slice(0, limit) + '...';
    return str;
  }

  public static formatFullDate(date: Date | string) {
    return dayjs(date).utc().format('YYYY-MM-DD hh:mm:ssA [GMT]Z');
  }

  public static getNotableSoundtrackTabName(notable: Pick<Notable, 'firstName'>): string {
    return `${notable?.firstName}${notable?.firstName?.endsWith('s') ? "'" : "'s"} Picks`;
  }
}
