import {UploadScope} from './upload';

export enum UserType {
    admin = 'admin',
    customer = 'customer',
}

export enum UserStatus {
    active = 'active',
    suspended = 'suspended',
    // pending = 'pending'
}

interface BaseUser {
    _id?: string;
    email: string;
    status: UserStatus;
    type: UserType;
    createdAt?: string;
}

export interface User extends BaseUser {
    firstName?: string;
    lastName?: string;
    profilePicture?: string;
    profilePictureUrl?: string;
}

export interface Admin extends BaseUser {
    type: UserType;
}

export interface ImageData {
    name: string;
    scope: UploadScope;
    owner: string;
    file: File;
}
