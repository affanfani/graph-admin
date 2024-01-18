import { AssetType, BrushType } from '../models/asset';

export type BrushDefinition = {
  _id: string;
  name: BrushType;
  thumbnailUrl: string;
  type: AssetType.brushDefinition;
  textureUrl: string;
};

export class Constants {
  static appName = 'Neon Mango Dashboard';

  static profilePage = 'profile';

  static overviewPage = 'overview';

  static assetsPage = 'assets';

  static overviewTabs = {
    concierges: 'concierges',
    brokers: 'brokers',
    notables: 'notables',
    customers: 'customers',
    applicants: 'applicants',
  };

  static assetsTabs = {
    backgrounds: 'backgrounds',
    soundtracks: 'soundtracks',
    brushes: 'brushes', // not used
    introVideos: 'introVideos',
    outroVideos: 'outroVideos',
  };

  static brushes: BrushDefinition[] = [
    // {
    //   _id: BrushType.WHITE,
    //   name: BrushType.WHITE,
    //   thumbnailUrl: 'assets/images/brushes/white.png',
    //   textureUrl: 'assets/images/textures/white.png',
    //   type: AssetType.brushDefinition,
    // },
    {
      _id: BrushType.RUBIN,
      name: BrushType.RUBIN,
      thumbnailUrl: 'assets/images/brushes/rubin.png',
      textureUrl: 'assets/images/textures/rubin.png',
      type: AssetType.brushDefinition,
    },
    {
      _id: BrushType.GOLD,
      name: BrushType.GOLD,
      thumbnailUrl: 'assets/images/brushes/gold.png',
      textureUrl: 'assets/images/textures/gold.png',
      type: AssetType.brushDefinition,
    },
    {
      _id: BrushType.SILVER,
      name: BrushType.SILVER,
      thumbnailUrl: 'assets/images/brushes/silver.png',
      textureUrl: 'assets/images/textures/silver.png',
      type: AssetType.brushDefinition,
    },
    {
      _id: BrushType.ROYAL_BLUE,
      name: BrushType.ROYAL_BLUE,
      thumbnailUrl: 'assets/images/brushes/royal_blue.png',
      textureUrl: 'assets/images/textures/royal_blue.png',
      type: AssetType.brushDefinition,
    },
    {
      _id: BrushType.EMERALD,
      name: BrushType.EMERALD,
      thumbnailUrl: 'assets/images/brushes/emerald.png',
      textureUrl: 'assets/images/textures/emerald.png',
      type: AssetType.brushDefinition,
    },
  ];

  static oneMBInBytes = 1048576;
}
