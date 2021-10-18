export class FileUtils {
  static isImage(type: string): boolean {
    if (type?.startsWith('image')) {
      return true;
    }
    return false;
  }
  static isAudio(type: string): boolean {
    if (type?.startsWith('audio')) {
      return true;
    }
    return false;
  }
  static isVideo(type: string): boolean {
    if (type?.startsWith('video')) {
      return true;
    }
    return false;
  }
}
