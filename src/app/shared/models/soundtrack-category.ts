export interface SoundtrackCategory {
  _id?: string;
  updatedAt?: Date;
  createdAt?: Date;
  name: string;
  order: number;
  categories?: string[]; // only for upload
}
