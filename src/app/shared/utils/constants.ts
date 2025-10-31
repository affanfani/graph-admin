import { AssetType, BrushType } from '../models/asset';

export type BrushDefinition = {
  _id: string;
  name: BrushType;
  thumbnailUrl: string;
  textureUrl?: string;
  type: AssetType.brushDefinition;
};

export class Constants {
  static appName = 'Neon Mango Dashboard';

  static profilePage = 'profile';

  static overviewPage = 'overview';

  static assetsPage = 'assets';

  static franchisePage = 'franchise';

  static overviewTabs = {
    concierges: 'concierges',
    brokers: 'brokers',
    notables: 'notables',
    customers: 'customers',
    applicants: 'applicants',
    superadmins: 'superadmins',
  };

  static requestTabs = {
    finished: 'finished',
    unfinished: 'unfinished',
  };

  static assetsTabs = {
    backgrounds: 'backgrounds',
    soundtracks: 'soundtracks',
    brushes: 'brushes', // not used
    introVideos: 'introVideos',
    outroVideos: 'outroVideos',
  };

  static franchiseTabs = {
    franchises: 'franchises',
    groups: 'groups',
  };

  static brushes: BrushDefinition[] = [
    // {
    //   _id: BrushType.WHITE,
    //   name: BrushType.WHITE,
    //   thumbnailUrl: 'images/brushes/white.png',
    //   type: AssetType.brushDefinition,
    // },
    {
      _id: BrushType.RUBIN,
      name: BrushType.RUBIN,
      thumbnailUrl: 'images/brushes/rubin.png',
      type: AssetType.brushDefinition,
    },
    {
      _id: BrushType.GOLD,
      name: BrushType.GOLD,
      thumbnailUrl: 'images/brushes/gold.png',
      type: AssetType.brushDefinition,
    },
    {
      _id: BrushType.SILVER,
      name: BrushType.SILVER,
      thumbnailUrl: 'images/brushes/silver.png',
      type: AssetType.brushDefinition,
    },
    {
      _id: BrushType.ROYAL_BLUE,
      name: BrushType.ROYAL_BLUE,
      thumbnailUrl: 'images/brushes/royal_blue.png',
      type: AssetType.brushDefinition,
    },
    {
      _id: BrushType.EMERALD,
      name: BrushType.EMERALD,
      thumbnailUrl: 'images/brushes/emerald.png',
      type: AssetType.brushDefinition,
    },
    {
      _id: BrushType.WHITE_SILVER,
      name: BrushType.WHITE_SILVER,
      thumbnailUrl: 'images/brushes/white_silver.png',
      textureUrl: 'images/textures/white_silver.png',
      type: AssetType.brushDefinition,
    },
    {
      _id: BrushType.BLACK_SILVER,
      name: BrushType.BLACK_SILVER,
      thumbnailUrl: 'images/brushes/black_silver.png',
      textureUrl: 'images/textures/black_silver.png',
      type: AssetType.brushDefinition,
    },
  ];
}
