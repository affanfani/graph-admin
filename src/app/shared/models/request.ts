import { BrushDefinition } from '../utils/constants';
import { Asset, AudioAsset, BackgroundAsset, BrushType } from './asset';
import { Coupon } from './coupon-model';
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

export enum RequestGraphForPerson {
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
  type: RequestGraphForPerson;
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

export enum OrderFlowTab {
  DESIGN = 'Design',
  MUSIC = 'Music',
  RECIPIENT = 'Recipient',
  INSTRUCTIONS = 'Instructions',
  REVIEW = 'Review',
  PAY = 'Pay',
  SUCCESS = 'Success',
  NOTIFY = 'Notify',
}

export const ORDER_TABS = [OrderFlowTab.DESIGN, OrderFlowTab.MUSIC, OrderFlowTab.RECIPIENT, OrderFlowTab.INSTRUCTIONS, OrderFlowTab.REVIEW, OrderFlowTab.PAY, OrderFlowTab.SUCCESS, OrderFlowTab.NOTIFY];
export const ORDER_DATA_STORAGE_KEY = 'order-data';

export interface OrderGraphFormData {
  currentStep: OrderFlowTab;

  isDesignStepComplete: boolean;
  isMusicStepComplete: boolean;
  isRecipientStepComplete: boolean;
  isInstructionsStepComplete: boolean;
  isReviewStepComplete: boolean;

  requestGraphForPerson: RequestGraphForPerson | undefined;
  requestGraphForFirstName: string | undefined;
  requestGraphForToPronoun: Pronoun | undefined;

  requestGraphFromFirstName: string | undefined;
  requestGraphFromToPronoun: Pronoun | undefined;

  requestGraphInstructions: string | undefined;

  requestGraphFormErrors?: {
    requestGraphForPerson?: string;
    requestGraphForFirstName?: string;
    requestGraphForToPronoun?: string;
    requestGraphFromFirstName?: string;
    requestGraphFromToPronoun?: string;
  };

  requestGraphIsPublicGraph: boolean;

  setupGraphFormBackground: Partial<BackgroundAsset> | undefined;
  setupGraphFormBrushTexture: BrushDefinition | undefined;
  setupGraphFormSoundtrack: Partial<AudioAsset> | undefined;
  setupGraphFormSoundtrackTab: string | undefined;

  setupGraphFormDataErrors?: {
    setupGraphFormBackgroundError?: string;
    setupGraphFormBrushTextureError?: string;
    setupGraphFormSoundtrackError?: string;
  };

  hasUnsavedChanges: boolean;
  setupIntentId: string | undefined;
  setupIntentClientSecret: string | undefined;
  paymentGraphIsSavingCard: boolean;
  orderId: string | undefined;

  graphType: GraphType;

  hasAcceptedTerms: boolean;
  isGift: boolean | undefined;
  giftEmail: string | undefined;

  createdAt?: Date;
  coupon?: Coupon;

  notable: Notable | undefined;
}

export const ORDER_FORM_INITIAL_DATA: OrderGraphFormData = {
  isDesignStepComplete: false,
  isMusicStepComplete: false,
  isRecipientStepComplete: false,
  isInstructionsStepComplete: false,
  isReviewStepComplete: false,
  currentStep: OrderFlowTab.DESIGN,
  requestGraphForPerson: RequestGraphForPerson.SOMEONE_ELSE,
  requestGraphForFirstName: '',
  requestGraphForToPronoun: undefined,
  requestGraphFromFirstName: '',
  requestGraphFromToPronoun: undefined,
  requestGraphInstructions: '',
  requestGraphIsPublicGraph: true,
  requestGraphFormErrors: undefined,
  setupGraphFormBackground: undefined,
  setupGraphFormBrushTexture: undefined,
  setupGraphFormSoundtrack: undefined,
  setupGraphFormSoundtrackTab: undefined,
  setupGraphFormDataErrors: undefined,
  paymentGraphIsSavingCard: false,
  graphType: GraphType.STANDARD,

  hasUnsavedChanges: true,
  setupIntentId: undefined,
  setupIntentClientSecret: undefined,
  orderId: undefined,
  hasAcceptedTerms: false,

  isGift: undefined,
  giftEmail: '',

  createdAt: undefined,

  coupon: undefined,

  notable: undefined,
};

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
