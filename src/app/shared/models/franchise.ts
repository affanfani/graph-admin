// AI Code: Claude Sonnet 4.5 - 2025-01-11 21:30
export interface Franchise {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  heroImageKey?: string;
  heroImageUrl?: string;
  logoKey?: string;
  logoUrl?: string;
  status: 'active' | 'archived';
  stripeConnectedAccountId?: string;
  groupsSectionTitle?: string;
  groupsSectionTagline?: string;
  groupCardContent?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFranchiseDto {
  name: string;
  slug: string;
  description?: string;
  heroImageKey?: string;
  heroImageUrl?: string;
  logoKey?: string;
  logoUrl?: string;
  status?: 'active' | 'archived';
  groupsSectionTitle?: string;
  groupsSectionTagline?: string;
  groupCardContent?: string;
}

export interface UpdateFranchiseDto {
  name?: string;
  slug?: string;
  description?: string;
  heroImageKey?: string;
  heroImageUrl?: string;
  logoKey?: string;
  logoUrl?: string;
  status?: 'active' | 'archived';
  groupsSectionTitle?: string;
  groupsSectionTagline?: string;
  groupCardContent?: string;
}
