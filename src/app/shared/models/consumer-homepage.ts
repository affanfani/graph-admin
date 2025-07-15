export interface HeroVideoItem {
  heroVideoKey?: string;
  heroVideoUrl?: string;
  heroVideoThumbnailKey?: string;
  heroVideoThumbnailUrl?: string;
}

export interface ConsumerHomepage {
  heroPictureKey?: string;
  heroPictureUrl?: string;
  // Legacy single video properties (keeping for backward compatibility)
  heroVideoKey?: string;
  heroVideoUrl?: string;
  heroVideoThumbnailKey?: string;
  heroVideoThumbnailUrl?: string;
  heroVideoMobileKey?: string;
  heroVideoMobileUrl?: string;
  heroVideoMobileThumbnailKey?: string;
  heroVideoMobileThumbnailUrl?: string;
  // NEW: Carousel arrays for multiple hero videos
  heroVideosDesktop: HeroVideoItem[];
  heroVideosMobile: HeroVideoItem[];
  authenticKey?: string;
  authenticUrl?: string;
  featuredNotableIds: string[];
  heroNotableId: string;
}
