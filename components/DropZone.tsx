import React, { useCallback, useRef, useState } from 'react';
import { IconUpload } from './Icons';

interface DropZoneProps {
  onFilesDropped: (files: File[]) => void;
  isProcessing: boolean;
}

const DropZone: React.FC<DropZoneProps> = ({ onFilesDropped, isProcessing }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!isProcessing) setIsDragOver(true);
  }, [isProcessing]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (isProcessing) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const validFiles = (Array.from(e.dataTransfer.files) as File[]).filter(
        file => file.type.startsWith('image/')
      );
      if (validFiles.length > 0) {
        onFilesDropped(validFiles);
      }
    }
  }, [isProcessing, onFilesDropped]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const validFiles = (Array.from(e.target.files) as File[]).filter(
        file => file.type.startsWith('image/')
      );
      onFilesDropped(validFiles);
    }
  };

  const triggerFileInput = () => {
    if (!isProcessing && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={triggerFileInput}
      className={`
        relative overflow-hidden rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer mb-8 group
        ${isDragOver 
          ? 'border-indigo-500 bg-indigo-50 scale-[1.01]' 
          : 'border-gray-300 bg-white hover:border-indigo-400 hover:bg-gray-50'
        }
        ${isProcessing ? 'opacity-50 pointer-events-none' : ''}
      `}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileInput}
        multiple
        accept="image/*"
        className="hidden"
      />
      
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
        <div className={`p-4 rounded-full bg-indigo-50 text-indigo-600 mb-4 transition-transform duration-300 group-hover:scale-110 ${isDragOver ? 'scale-110' : ''}`}>
          <IconUpload className="w-10 h-10" />
        </div>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">
          {isDragOver ? 'ドロップして開始' : '画像をここにドラッグ＆ドロップ'}
        </h3>
        <p className="text-gray-500 max-w-sm">
          またはクリックして画像を選択。複数枚の画像を一括で処理できます。
        </p>
      </div>
    </div>
  );
};

export default DropZone;