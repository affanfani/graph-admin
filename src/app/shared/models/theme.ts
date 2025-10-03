export interface Theme {
  _id?: string;
  name: string;
  value: 'sonofanarchy' | 'standard';
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ThemeResponse {
  success: boolean;
  data: Theme;
  message?: string;
}
