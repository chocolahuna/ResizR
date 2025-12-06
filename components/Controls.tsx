import React from 'react';
import { AppSettings, ScaleOption } from '../types';
import { IconSettings } from './Icons';

interface ControlsProps {
  settings: AppSettings;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  disabled: boolean;
}

const Controls: React.FC<ControlsProps> = ({ settings, updateSettings, disabled }) => {
  const scaleOptions: { label: string; value: ScaleOption }[] = [
    { label: '12.5%', value: 0.125 },
    { label: '25%', value: 0.25 },
    { label: '50%', value: 0.5 },
    { label: '75%', value: 0.75 },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8 transition-all duration-300">
      <div className="flex items-center gap-2 mb-4 border-b border-gray-100 pb-2">
        <IconSettings className="w-5 h-5 text-indigo-600" />
        <h2 className="text-lg font-semibold text-gray-800">処理設定</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Resize Settings */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            縮小倍率 (Resize Scale)
          </label>
          <div className="flex flex-wrap gap-2">
            {scaleOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => updateSettings({ scale: opt.value })}
                disabled={disabled}
                className={`
                  flex-1 min-w-[80px] py-2 px-4 rounded-lg text-sm font-medium transition-colors border
                  ${
                    settings.scale === opt.value
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                      : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                  }
                  ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
                `}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-gray-400">
            元の解像度に対する縮小率を選択してください。
          </p>
        </div>

        {/* Quality Settings */}
        <div>
          <div className="flex justify-between items-center mb-3">
            <label className="block text-sm font-medium text-gray-700">
              JPEG圧縮品質 (Quality)
            </label>
            <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-sm font-bold bg-indigo-100 text-indigo-800">
              {Math.round(settings.quality * 100)}%
            </span>
          </div>
          
          <input
            type="range"
            min="0.1"
            max="1.0"
            step="0.1"
            value={settings.quality}
            onChange={(e) => updateSettings({ quality: parseFloat(e.target.value) })}
            disabled={disabled}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          />
          
          <div className="flex justify-between text-xs text-gray-400 mt-2">
            <span>低品質 (サイズ小)</span>
            <span>高品質 (サイズ大)</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Controls;