export interface ProcessedImage {
  id: string;
  originalName: string;
  originalSize: number;
  processedBlob: Blob | null;
  processedUrl: string | null;
  processedSize: number;
  width: number;
  height: number;
  status: 'pending' | 'processing' | 'done' | 'error';
  errorMessage?: string;
  scaleUsed: number;
  qualityUsed: number;
}

export type ScaleOption = 0.125 | 0.25 | 0.5 | 0.75;

export interface AppSettings {
  scale: ScaleOption;
  quality: number; // 0.1 to 1.0
}

// Augment window to include global libraries loaded via CDN
declare global {
  interface Window {
    JSZip: any;
    saveAs: any;
  }
}