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
      thumbnailUrl: 'images/brushes/rubin.png',
      textureUrl: 'images/textures/rubin.png',
      type: AssetType.brushDefinition,
    },
    {
      _id: BrushType.GOLD,
      name: BrushType.GOLD,
      thumbnailUrl: 'images/brushes/gold.png',
      textureUrl: 'images/textures/gold.png',
      type: AssetType.brushDefinition,
    },
    {
      _id: BrushType.SILVER,
      name: BrushType.SILVER,
      thumbnailUrl: 'images/brushes/silver.png',
      textureUrl: 'images/textures/silver.png',
      type: AssetType.brushDefinition,
    },
    {
      _id: BrushType.ROYAL_BLUE,
      name: BrushType.ROYAL_BLUE,
      thumbnailUrl: 'images/brushes/royal_blue.png',
      textureUrl: 'images/textures/royal_blue.png',
      type: AssetType.brushDefinition,
    },
    {
      _id: BrushType.EMERALD,
      name: BrushType.EMERALD,
      thumbnailUrl: 'images/brushes/emerald.png',
      textureUrl: 'images/textures/emerald.png',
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

  static oneMBInBytes = 1048576;
}
