import { Pipe, PipeTransform } from '@angular/core';
import { TableUtils } from '../utils/table.utils';

@Pipe({
  name: 'arraySum',
})
export class ArraySumPipe implements PipeTransform {
  transform(value: number[][] | number[], ...args: any[]): number | null {
    if (!value) return null;

    let totalSum = 0;
    if (value[0]?.constructor === Array) {
      value.map((item) => {
        totalSum += TableUtils.arraySum(item);
      });
    } else {
      if (Array.isArray(value)) {
        totalSum += TableUtils.arraySum(value as number[]);
      } else {
        totalSum += value;
      }
    }
    return totalSum;
  }
}
