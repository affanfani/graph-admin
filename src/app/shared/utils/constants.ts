import { BrushType } from '../models/asset';

export type BrushDefinition = {
  name: BrushType;
  thumbnailUrl: string;
  type: 'brushDefinition';
};

export class Constants {
  static appName = 'Graph';

  static profilePage = 'profile';

  static overviewPage = 'overview';

  static assetsPage = 'assets';

  static overviewTabs = {
    concierges: 'concierges',
    brokers: 'brokers',
    notables: 'notables',
    customers: 'customers',
  };

  static assetsTabs = {
    backgrounds: 'backgrounds',
    soundtracks: 'soundtracks',
    brushes: 'brushes', // not used
  };

  static brushes: BrushDefinition[] = [
    {
      name: BrushType.WHITE,
      thumbnailUrl: 'images/brushes/white.png',
      type: 'brushDefinition',
    },
    {
      name: BrushType.GOLD,
      thumbnailUrl: 'images/brushes/gold.png',
      type: 'brushDefinition',
    },
    {
      name: BrushType.SILVER,
      thumbnailUrl: 'images/brushes/silver.png',
      type: 'brushDefinition',
    },
    {
      name: BrushType.ROYAL_BLUE,
      thumbnailUrl: 'images/brushes/royal_blue.png',
      type: 'brushDefinition',
    },
    {
      name: BrushType.EMERALD,
      thumbnailUrl: 'images/brushes/emerald.png',
      type: 'brushDefinition',
    },
  ];
}
