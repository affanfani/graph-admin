export enum AssetStatus {
  SHOWING = 'showing',
}

export interface Asset {
  name: string;
  previewUrl: string;
  status: AssetStatus;
  notableId: string;
  createdAt: Date;
}
