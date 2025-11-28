export interface ImageMetadata {
  camera: string;
  lens: string;
  focalLength: string;
  aperture: string;
  shutterSpeed: string;
  iso: string;
  date: string;
}

export interface AppSettings {
  borderWidth: number; // Percentage of image short edge usually
  bottomPadding: number; // Percentage
  showCamera: boolean;
  showLens: boolean;
  showSettings: boolean;
  showDate: boolean;
  showCaption: boolean;
  fontSize: number; // Scale 50-150%
  backgroundColor: string;
  textColor: string;
  caption: string;
}