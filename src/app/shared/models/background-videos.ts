export enum BackgroundVideoStatus {
  SHOWING = 'showing',
}

export interface BackgroundVideo {
  name: string;
  previewUrl: string;
  status: BackgroundVideoStatus;
  notableId: string;
  createdAt: Date;
}
