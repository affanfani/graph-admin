import { Pronoun } from './request';

export interface DateOfBirth {
  year: string;
  month: string;
  day: string;
}

export enum BrokerRole {
  AGENT = 'Agent',
  MANAGER = 'Manager',
  PUBLICIST = 'Publicist',
  OTHER = 'Other',
}

export enum EnrollType {
  NOTABLE = 'Notable',
  BROKER = 'Broker',
  TALENT_PORTAL = 'Talent Portal',
}

export enum ApplicantStatus {
  APPROVED = 'approved',
  PENDING = 'pending',
  REJECTED = 'rejected',
}

export interface ApplicantUpdate {
  id: string;
  status: ApplicantStatus;
}

export interface BulkUpdateApplicantsDto {
  applicants: ApplicantUpdate[];
}

export enum FollowersPlatform {
  FACEBOOK = 'Facebook',
  INSTAGRAM = 'Instagram',
  TIKTOK = 'TikTok',
  TWITTER = 'Twitter',
  YOUTUBE = 'YouTube',
}

export class Applicant {
  _id?: string;
  updatedAt?: Date;
  createdAt?: Date;
  fullName: string;
  pronoun: Pronoun;
  bio:string;
  profession:string;
  applicantProfilePictureKey:string;
  applicantProfilePictureUrl:string;
  preferredUrlHandle:string;
  applicantAssets:ApplicantSceneAsset[];
  email: string;
  dateOfBirth: DateOfBirth;
  phone: string;
  country: string;
  followersPlatform: FollowersPlatform;
  followersNumber: string;
  handle: string;
  instructions?: string;
  status: ApplicantStatus;
  type: EnrollType;
  managerFullName?: string;
  managerEmail?: string;
  managerPhoneNumber?: string;
  referrerName?: string;
  notableId?: string;
}

export interface ApplicantSceneAsset {
  _id: string;
  applicantSceneAssetKey: string;
  applicantSceneAssetUrl: string;
  mimetype:string;
}