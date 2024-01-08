import { Asset, BrushType } from './asset';
import { Graph } from './graph';
import { Notable } from './notable';
import { User } from './user';

export enum Pronoun {
  HE_HIM = 'He/Him',
  SHE_HER = 'She/Her',
  THEY_THEM = 'They/Them',
}

export enum RequestStatus {
  PENDING = 'pending',
  EXPIRED = 'expired',
  STARTED_SIGNING = 'startedSigning',
  DELIVERED = 'delivered',
  REPORTED = 'reported',
  CANCELED = 'canceled',
  DECLINED = 'declined',
}

export enum RequestForType {
  SOMEONE_ELSE = 'Someone else',
  MYSELF = 'Myself',
}

export enum RequestPaymentStatus {
  PENDING = 'pending',
  EXPIRED = 'expired',
  PAID = 'paid',
  REFUNDED = 'refunded',
  PARTIALLY_REFUNDED = 'partially refunded',
  WAITING_FOR_QUEUE = 'waiting for queue',
  ON_HOLD = 'on hold',
  UNNACEPTED = 'unnacepted',
}

export class RequestFor {
  type: RequestForType;
  name: string;
  pronoun: Pronoun;
}

export class RequestFrom {
  name: string;
  pronoun: Pronoun;
}

export class RequestAssets {
  backgroundId: string;
  soundtrackId: string;
  // textureId: string;
  brushType: BrushType;
}

export enum GraphType {
  STANDARD = 'standard',
  WITH_VOICE_OVER = 'withVoiceOver',
}

export interface Request {
  _id?: string;
  createdAt?: string | Date;
  updatedAt?: Date;
  numericId?: string;
  userId: string;
  notableId: string;
  notable: Pick<Notable, '_id' | 'fullName' | 'profilePictureKey' | 'profilePictureUrl'>;
  user: Pick<User, '_id' | 'fullName'>;
  graphId?: string;
  instructions: string;
  isPrivate: boolean;
  for: RequestFor;
  from: RequestFrom;
  assets: RequestAssets;
  paymentStatus: RequestPaymentStatus;
  status: RequestStatus;
  graphType: GraphType;
  price: number | string;
  notableTake: number | string;
  stripeTake: number | string;
  platformTake: number | string;
  brokerTake: number | string;
  graph?: Graph;
  orderDate?: string;
  verificationPictureKeys?: string[];
  verificationPictureUrls?: string[];
  background?: Asset;
  soundtrack?: Asset;
  reportDescription?: string;
  reportDeclineDescription?: string;
  reportedAt?: Date;
  reportDeclinedAt?: Date;
  feedback?: string;
  feedbackAt?: Date;
  userPicture?: {
    _id: string;
    profilePictureKey?: string;
    profilePictureUrl?: string;
  };
}
