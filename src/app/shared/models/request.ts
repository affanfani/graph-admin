import { BrushDefinition } from '../utils/constants';
import { Asset, BrushType } from './asset';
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

export enum OrderFormMode {
  ADD = 'add',
  EDIT = 'edit',
  REGENERATE = 'regenerate',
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


export enum OrderFlowTab {
  DESIGN = 'Design',
  MUSIC = 'Music',
  RECIPIENT = 'Recipient',
  INSTRUCTIONS = 'Instructions',
  REVIEW = 'Review',
}

export const ORDER_TABS = [OrderFlowTab.DESIGN, OrderFlowTab.MUSIC, OrderFlowTab.RECIPIENT, OrderFlowTab.INSTRUCTIONS, OrderFlowTab.REVIEW];

export const ORDER_DATA_STORAGE_KEY = 'order-data';

export interface OrderGraphFormData {
  currentStep: OrderFlowTab;
  isDesignStepComplete: boolean;
  isMusicStepComplete: boolean;
  isRecipientStepComplete: boolean;
  isInstructionsStepComplete: boolean;
  isReviewStepComplete: boolean;
  requestGraphForPerson: RequestForType | undefined;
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
  setupGraphFormBackground: Partial<Asset> | undefined;
  setupGraphFormBrushTexture: BrushDefinition | undefined;
  setupGraphFormSoundtrack: Partial<Asset> | undefined;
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
  isGift: boolean;
  giftEmail: string | undefined;
  createdAt?: Date | string;
  coupon?: Coupon;
  notable: Notable | undefined;
  notableId: string | undefined;
  userEmail: string | undefined;
  mode: OrderFormMode;
  numericId: string | undefined;
}


export const ORDER_FORM_INITIAL_DATA: OrderGraphFormData = {
  isDesignStepComplete: false,
  isMusicStepComplete: false,
  isRecipientStepComplete: false,
  isInstructionsStepComplete: false,
  isReviewStepComplete: false,
  currentStep: OrderFlowTab.DESIGN,
  requestGraphForPerson: RequestForType.SOMEONE_ELSE,
  paymentGraphIsSavingCard:undefined,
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
  graphType: GraphType.STANDARD,
  hasUnsavedChanges: true,
  setupIntentId: undefined,
  setupIntentClientSecret: undefined,
  orderId: undefined,
  hasAcceptedTerms: true,
  isGift: false,
  giftEmail: '',
  createdAt: undefined,
  coupon: undefined,
  notable: undefined,
  notableId: undefined,
  userEmail: undefined,
  mode: OrderFormMode.ADD,
  numericId: undefined,
};

export interface TempRequest {
  _id: string;
  userId: string;
  numericId: string;
  currentStep: string;
  completedSteps: string[];
  assets: {
    backgroundId: string;
    soundtrackId: string;
    brushType: string;
  };
  for: {
    type: string;
    name: string;
    pronoun: string;
  };
  from: {
    name: string;
    pronoun: string;
  };
  instructions: string;
  isPrivate: boolean;
  graphType: string;
  isGift: boolean;
  giftEmail?: string;
  stepCompletion: {
    isDesignStepComplete: boolean;
    isMusicStepComplete: boolean;
    isRecipientStepComplete: boolean;
    isInstructionsStepComplete: boolean;
    isReviewStepComplete: boolean;
  };
  rawFormData: any;
  sessionId: string;
  lastActivityAt: string;
  isAbandoned: boolean;
  status: string;
  createdAt: string;
  updatedAt: string;
  user: {
    _id: string;
    email: string;
    fullName?: string;
  };
  notable: {
    _id: string;
    firstName: string;
    fullName: string;
    profession: string;
    bio: string;
    graphPrice: number;
    graphWithVoiceOverPrice: number;
    status: string;
    availableForSigning: string;
    handle: string;
    profilePictureKey: string;
    profilePicturePlaceholderBase64: string;
    profilePictureUrl: string;
  };
  background: {
    _id: string;
    name: string;
    backgroundLoopKey: string;
    backgroundLoopThumbnailKey: string;
    backgroundLoopUrl: string;
    backgroundLoopThumbnailUrl: string;
  };
  soundtrack: {
    _id: string;
    name: string;
    key: string;
    url: string;
  };
  price?: number | string;
  paymentStatus?: RequestPaymentStatus;
  orderDate?: string;
  graph?: Graph;
}

export interface Request {
  _id?: string;
  createdAt?: string | Date;
  updatedAt?: Date;
  numericId?: string;
  userId: string;
  notableId: string;
  notable: Pick<Notable, '_id' | 'fullName' | 'profilePictureKey' | 'profilePictureUrl' | 'handle'>;
  user: Pick<User, '_id' | 'fullName' | 'email' | 'status'>;
  graphId?: string;
  graphShortId?: string;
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
  isGift?: boolean;
  giftEmail?: string;
  coupon?: Coupon;
  userPicture?: {
    _id: string;
    profilePictureKey?: string;
    profilePictureUrl?: string;
  };
}
export interface CreateGraphRequest {
  _id?: string;
  notableId: string;
  instructions?: string;
  isPrivate: boolean;
  for: {
    type: RequestForType;
    name: string;
    pronoun: Pronoun;
  };
  from?: {
    name: string;
    pronoun: Pronoun;
  };
  assets: {
    backgroundId: string;
    soundtrackId: string;
    brushType: BrushType;
  };
  graphType: GraphType;
  paymentIntentId?: string;
  setupIntentId?: string;
  isGift?: boolean;
  giftEmail?: string;
  userEmail: string;
}
