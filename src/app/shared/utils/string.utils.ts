export class StringUtils {
  public static textHumanize(value: string) {
    return (value || '').replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase());
  }

  public static removePlural(value: string) {
    if (!value) return '';
    if (value === '') return '';
    if (value.slice(-1) === 's') return value.slice(0, -1);
    return value;
  }

  public static capitalizeFirstLetter(value: string) {
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  public static trimFileNameExtension(value: string) {
    if (!value || value === '') return '';
    return value?.split('.').slice(0, -1).join('.') || value;
  }
}
