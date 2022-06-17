import { Pipe, PipeTransform } from '@angular/core';
import { StringUtils } from '../utils/string.utils';
import { TableUtils } from '../utils/table.utils';

@Pipe({
  name: 'moneyTransform',
})
export class MoneyTransformPipe implements PipeTransform {
  transform(value: number, ...args: any[]): any {
    return TableUtils.moneyFormatter(value);
  }
}
