import React, { useState, useCallback } from 'react';
import { AppSettings, ProcessedImage } from './types';
import { processImageFile, generateId, downloadAllAsZip } from './utils/imageProcessor';
import Controls from './components/Controls';
import DropZone from './components/DropZone';
import ImageCard from './components/ImageCard';
import { IconArchive, IconTrash } from './components/Icons';

const App: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>({
    scale: 0.5,
    quality: 0.8,
  });

  const [images, setImages] = useState<ProcessedImage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  const handleFilesDropped = async (droppedFiles: File[]) => {
    setIsProcessing(true);
    
    // Initialize placeholders
    const newImages: ProcessedImage[] = droppedFiles.map((file) => ({
      id: generateId(),
      originalName: file.name,
      originalSize: file.size,
      processedBlob: null,
      processedUrl: null,
      processedSize: 0,
      width: 0,
      height: 0,
      status: 'pending',
      scaleUsed: settings.scale,
      qualityUsed: settings.quality,
    }));

    setImages((prev) => [...newImages, ...prev]);

    // Process sequentially (could be parallel, but sequential is safer for UI jank on heavy images)
    // We update state as each one finishes to show progress
    for (let i = 0; i < droppedFiles.length; i++) {
      const file = droppedFiles[i];
      const imageId = newImages[i].id;
      
      // Update status to processing
      setImages((prev) => prev.map(img => img.id === imageId ? { ...img, status: 'processing' } : img));

      try {
        const result = await processImageFile(file, settings.scale, settings.quality);
        
        setImages((prev) => prev.map(img => 
          img.id === imageId 
            ? { ...img, ...result, status: 'done' as const } 
            : img
        ));
      } catch (error) {
        setImages((prev) => prev.map(img => 
          img.id === imageId 
            ? { ...img, status: 'error' as const, errorMessage: (error as Error).message } 
            : img
        ));
      }
    }

    setIsProcessing(false);
  };

  const handleClearAll = () => {
    // Revoke object URLs to prevent memory leaks
    images.forEach(img => {
      if (img.processedUrl) URL.revokeObjectURL(img.processedUrl);
    });
    setImages([]);
  };

  const handleDownloadAll = () => {
    downloadAllAsZip(images);
  };

  const hasProcessedImages = images.some(img => img.status === 'done');

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-between">
      <div className="py-8 px-4 sm:px-6 lg:px-8 w-full max-w-5xl mx-auto flex-grow">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
            <span className="text-indigo-600">ResizR</span> - Image Optimizer
          </h1>
          <p className="mt-3 max-w-2xl mx-auto text-lg text-gray-500">
            設定を選んで画像をドロップ。リサイズとJPEG圧縮を一瞬で。
          </p>
        </div>

        {/* Workflow Container */}
        <div className="space-y-6">
          
          {/* 1. Settings */}
          <Controls 
            settings={settings} 
            updateSettings={updateSettings} 
            disabled={isProcessing}
          />

          {/* 2. Upload Area */}
          <DropZone 
            onFilesDropped={handleFilesDropped} 
            isProcessing={isProcessing} 
          />

          {/* 3. Results & Actions */}
          {images.length > 0 && (
            <div className="animate-fade-in-up">
              <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4 border-b border-gray-200 pb-4">
                <h2 className="text-xl font-bold text-gray-800">
                  処理結果 ({images.length})
                </h2>
                
                <div className="flex gap-3 w-full sm:w-auto">
                  <button
                    onClick={handleClearAll}
                    disabled={isProcessing}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                  >
                    <IconTrash className="w-4 h-4" />
                    クリア
                  </button>
                  <button
                    onClick={handleDownloadAll}
                    disabled={!hasProcessedImages || isProcessing}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 shadow-sm"
                  >
                    <IconArchive className="w-4 h-4" />
                    一括保存 (ZIP)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {images.map((image) => (
                  <ImageCard key={image.id} image={image} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="w-full bg-gray-100 border-t border-gray-200 mt-12 py-8 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <p className="text-sm text-gray-500 max-w-2xl mx-auto leading-relaxed">
            このツールは、画像のリサイズ・圧縮処理をすべてお使いのブラウザ（端末内）で行います。<br className="hidden sm:inline" />
            画像が外部のサーバーにアップロードされることは一切ありません。<br className="hidden sm:inline" />
          </p>
          <p className="text-xs text-gray-400 mt-6 font-mono">
            © {new Date().getFullYear()} ResizR - Client-side Image Optimizer
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;