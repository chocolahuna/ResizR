import React from 'react';
import { ProcessedImage } from '../types';
import { formatBytes, downloadBlob } from '../utils/imageProcessor';
import { IconDownload } from './Icons';

interface ImageCardProps {
  image: ProcessedImage;
}

const ImageCard: React.FC<ImageCardProps> = ({ image }) => {
  const isDone = image.status === 'done';
  const isError = image.status === 'error';
  
  const compressionRatio = isDone && image.processedSize 
    ? Math.round((1 - image.processedSize / image.originalSize) * 100) 
    : 0;

  const handleDownload = () => {
    if (isDone && image.processedBlob) {
      // Create a filename with _optimized suffix
      const nameParts = image.originalName.split('.');
      const ext = nameParts.pop();
      const newName = `${nameParts.join('.')}_optimized.jpg`;
      downloadBlob(image.processedBlob, newName);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col hover:shadow-md transition-shadow">
      {/* Image Preview Area */}
      <div className="relative h-48 bg-gray-100 flex items-center justify-center overflow-hidden">
        {image.processedUrl ? (
          <img 
            src={image.processedUrl} 
            alt="Preview" 
            className="w-full h-full object-contain p-2"
          />
        ) : (
          <div className="text-gray-400 text-sm">Preview Unavailable</div>
        )}
        
        {!isDone && !isError && (
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center backdrop-blur-[1px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
          </div>
        )}

        {isDone && (
           <div className="absolute top-2 right-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-md shadow-sm">
             -{compressionRatio}%
           </div>
        )}
      </div>

      {/* Info Area */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div className="mb-4">
          <h4 className="font-medium text-gray-900 truncate mb-1" title={image.originalName}>
            {image.originalName}
          </h4>
          
          <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 mt-2 bg-gray-50 p-2 rounded-lg">
            <div>
              <span className="block text-gray-400">Original</span>
              <span className="font-medium">{formatBytes(image.originalSize)}</span>
            </div>
            <div>
              <span className="block text-gray-400">Optimized</span>
              <span className={`font-medium ${isDone ? 'text-green-600' : ''}`}>
                 {isDone ? formatBytes(image.processedSize) : '...'}
              </span>
            </div>
          </div>
          
          {isDone && (
            <div className="mt-2 text-xs text-gray-400 flex justify-between">
               <span>{image.width} x {image.height}px</span>
               <span>Q: {Math.round(image.qualityUsed * 100)}%</span>
            </div>
          )}
          
          {isError && (
            <div className="mt-2 text-xs text-red-500">
              Error: {image.errorMessage || 'Failed to process'}
            </div>
          )}
        </div>

        <button
          onClick={handleDownload}
          disabled={!isDone}
          className={`
            w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-medium transition-colors
            ${isDone 
              ? 'bg-indigo-600 text-white hover:bg-indigo-700 active:bg-indigo-800' 
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }
          `}
        >
          <IconDownload className="w-4 h-4" />
          保存 (Save)
        </button>
      </div>
    </div>
  );
};

export default ImageCard;