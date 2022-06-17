import { Pipe, PipeTransform } from '@angular/core';
import { TableUtils } from '../utils/table.utils';

@Pipe({
  name: 'arraySum',
})
export class ArraySumPipe implements PipeTransform {
  transform(value: number[][] | number[], ...args: any[]): any {
    let totalSum = 0;
    if (value[0].constructor === Array) {
      value.map((item) => {
        totalSum += TableUtils.arraySum(item);
      });
    } else {
      totalSum += TableUtils.arraySum(value as number[]);
    }

    return totalSum;
  }
}
