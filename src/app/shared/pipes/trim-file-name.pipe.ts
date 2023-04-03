import { Pipe, PipeTransform } from '@angular/core';
import { StringUtils } from '../utils/string.utils';

@Pipe({
  name: 'trimFileName',
})
export class TrimFileNamePipe implements PipeTransform {
  transform(value: any, ...args: any[]): any {
    return StringUtils.trimFileName(value, ...args);
  }
}
