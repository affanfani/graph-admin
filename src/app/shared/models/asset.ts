export enum AssetStatus {
  SHOWING = 'showing',
}

export enum SoundtrackCategory {
  ENERGETIC = 'energetic',
}

export interface Asset {
  createdAt: Date;
  name: string;
  url: string;
  status: AssetStatus;
  soundtrackCategory?: SoundtrackCategory;
  notableId: string;
  notableFullName: string;
  notableProfilePictureUrl: string;
}
