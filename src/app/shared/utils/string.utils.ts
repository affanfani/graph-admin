export class StringUtils {
  public static textHumanize(value: string) {
    return (value || '').replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase());
  }
}
