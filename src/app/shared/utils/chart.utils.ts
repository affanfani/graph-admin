import colorLib from '@kurkle/color';

export class ChartUtils {
  static _seed = Date.now();

  // Adapted from http://indiegamr.com/generate-repeatable-random-numbers-in-js/
  static valueOrDefault(value: any, defaultValue: any) {
    if (value) return value;
    return defaultValue;
  }

  static srand(seed) {
    this._seed = seed;
  }

  static rand(min = 0, max = 0) {
    this._seed = (this._seed * 9301 + 49297) % 233280;
    return min + (this._seed / 233280) * (max - min);
  }

  static numbers(config) {
    const cfg = config || {};
    const min = this.valueOrDefault(cfg.min, 0);
    const max = this.valueOrDefault(cfg.max, 100);
    const from = this.valueOrDefault(cfg.from, []);
    const count = this.valueOrDefault(cfg.count, 8);
    const decimals = this.valueOrDefault(cfg.decimals, 8);
    const continuity = this.valueOrDefault(cfg.continuity, 1);
    const dfactor = Math.pow(10, decimals) || 0;
    const data = [];
    let i, value;

    for (i = 0; i < count; ++i) {
      value = (from[i] || 0) + this.rand(min, max);
      if (this.rand() <= continuity) {
        data.push(Math.round(dfactor * value) / dfactor);
      } else {
        data.push(null);
      }
    }

    return data;
  }

  static MONTHS = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  static months(config) {
    const cfg = config || {};
    const count = cfg.count || 12;
    const section = cfg.section;
    const values = [];
    let i, value;

    for (i = 0; i < count; ++i) {
      value = this.MONTHS[Math.ceil(i) % 12];
      values.push(value.substring(0, section));
    }

    return values;
  }

  static COLORS = ['#4dc9f6', '#f67019', '#f53794', '#537bc4', '#acc236', '#166a8f', '#00a950', '#58595b', '#8549ba'];

  static color(index) {
    return this.COLORS[index % this.COLORS.length];
  }

  static transparentize(value, opacity?: number) {
    const alpha = opacity === undefined ? 0.5 : 1 - opacity;
    return colorLib(value).alpha(alpha).rgbString();
  }

  static CHART_COLORS = {
    red: 'rgb(255, 99, 132)',
    orange: 'rgb(255, 159, 64)',
    yellow: 'rgb(255, 205, 86)',
    green: 'rgb(75, 192, 192)',
    blue: 'rgb(54, 162, 235)',
    purple: 'rgb(153, 102, 255)',
    grey: 'rgb(201, 203, 207)',
  };

  static NAMED_COLORS = [
    this.CHART_COLORS.red,
    this.CHART_COLORS.orange,
    this.CHART_COLORS.yellow,
    this.CHART_COLORS.green,
    this.CHART_COLORS.blue,
    this.CHART_COLORS.purple,
    this.CHART_COLORS.grey,
  ];

  static namedColor(index) {
    return this.NAMED_COLORS[index % this.NAMED_COLORS.length];
  }
}
