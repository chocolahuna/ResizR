import { ScaleOption, ProcessedImage } from '../types';

export const generateId = (): string => Math.random().toString(36).substr(2, 9);

export const formatBytes = (bytes: number, decimals = 2): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

export const processImageFile = async (
  file: File,
  scale: ScaleOption,
  quality: number
): Promise<Partial<ProcessedImage>> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }

        const targetWidth = Math.floor(img.width * scale);
        const targetHeight = Math.floor(img.height * scale);

        canvas.width = targetWidth;
        canvas.height = targetHeight;

        // Use better interpolation for downscaling if possible (browser dependent)
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve({
                processedBlob: blob,
                processedUrl: URL.createObjectURL(blob),
                processedSize: blob.size,
                width: targetWidth,
                height: targetHeight,
                status: 'done',
              });
            } else {
              reject(new Error('Compression failed'));
            }
          },
          'image/jpeg',
          quality
        );
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = event.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
};

export const downloadBlob = (blob: Blob, filename: string) => {
  if (window.saveAs) {
    window.saveAs(blob, filename);
  } else {
    // Fallback if FileSaver is not loaded
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
};

export const downloadAllAsZip = async (images: ProcessedImage[]) => {
  if (!window.JSZip || !window.saveAs) {
    alert("ZIP library not loaded. Please refresh the page.");
    return;
  }

  const zip = new window.JSZip();
  const folder = zip.folder("resized_images");

  images.forEach((img) => {
    if (img.processedBlob && img.status === 'done') {
      // Ensure filename ends in .jpg
      const nameParts = img.originalName.split('.');
      nameParts.pop(); // remove extension
      const fileName = `${nameParts.join('.')}_optimized.jpg`;
      folder.file(fileName, img.processedBlob);
    }
  });

  const content = await zip.generateAsync({ type: "blob" });
  window.saveAs(content, "images_optimized.zip");
};