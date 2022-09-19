export interface SoundtrackCategory {
  _id?: string;
  updatedAt?: Date;
  createdAt?: Date;
  name: string;
  categories?: string[]; // only for upload
}
