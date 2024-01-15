import { BaseModel } from './base-model';

export enum CouponType {
  PERCENTAGE = 'percentage',
  FIXED = 'fixed',
}

export const CouponTypeAll = Object.values(CouponType);

export interface Coupon extends BaseModel {
  name: string;
  code: string;
  startDate: Date;
  endDate?: Date;
  usage: number;
  type?: CouponType
  value: number;
  active: boolean;
  usedCount?: { count: number};
  notableId?: string;
}
