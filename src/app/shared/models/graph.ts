export enum GraphStatus {
  PENDING = 'Pending',
  COMPLETED = 'Completed',
  CANCELED = 'Canceled',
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
  shortId?: string;
  faceVerificationPassed?: boolean;
  faceVerificationSimilarity?: number;
  feedback?: string;
  rating?: number;
}
