export enum GraphStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  CANCELED = 'canceled',
}

export interface Graph {
  _id?: string;
  createdAt?: Date;
  updatedAt?: Date;
  verificationId: string;
  userId: string;
  notableId: string;
  requestId: string;
  status: GraphStatus;
  signingTimeSeconds?: number;
  videoKey?: string;
  videoUrl?: string;
  thumbnailKey?: string;
  thumbnailUrl?: string;
  videoSHA256?: string;
}
