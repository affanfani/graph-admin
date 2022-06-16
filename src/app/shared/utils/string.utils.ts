export class StringUtils {
  public static textHumanize(value: string) {
    return (value || '').replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase());
  }
  public static removePlural(value: string) {
    if (!value) return '';
    if (value.slice(-2) === 'es') {
      return value.slice(0, -1);
    }
    if (value.slice(-1) === 's') {
      return value.slice(0, -1);
    }
    return value;
  }
}
