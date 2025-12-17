import React, { useState, useEffect } from 'react';
import { generatePassword } from '../services/utils';
import { RefreshCw, Copy } from 'lucide-react';

interface PasswordGeneratorProps {
  onGenerate: (password: string) => void;
}

export const PasswordGenerator: React.FC<PasswordGeneratorProps> = ({ onGenerate }) => {
  const [length, setLength] = useState(8);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [preview, setPreview] = useState('');

  const handleGenerate = () => {
    const pwd = generatePassword(length, useUpper, useLower, useNumbers, useSymbols);
    setPreview(pwd);
    if (pwd !== '啊！别都关掉啊！Ծ‸Ծ') {
      onGenerate(pwd);
    }
  };

  // Generate initial on mount
  useEffect(() => {
    handleGenerate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="bg-primary-50 dark:bg-gray-800 p-4 rounded-xl space-y-3 border border-primary-100 dark:border-gray-700">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Generator</span>
        <button
          type="button"
          onClick={handleGenerate}
          className="p-2 bg-white dark:bg-gray-700 rounded-full shadow-sm active:scale-95 transition-transform"
        >
          <RefreshCw size={16} className="text-primary-600 dark:text-primary-400" />
        </button>
      </div>

      <div className="flex items-center gap-2">
         <input
          type="range"
          min="4"
          max="32"
          value={length}
          onChange={(e) => setLength(parseInt(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 accent-primary-600"
        />
        <span className="text-sm font-mono w-8 text-center">{length}</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { label: 'ABC', val: useUpper, set: setUseUpper },
          { label: 'abc', val: useLower, set: setUseLower },
          { label: '123', val: useNumbers, set: setUseNumbers },
          { label: '#$@', val: useSymbols, set: setUseSymbols },
        ].map((opt, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => opt.set(!opt.val)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              opt.val
                ? 'bg-primary-600 text-white shadow-md'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
       <div className="text-center mt-2">
          <p className={`font-mono text-sm break-all p-2 rounded ${preview === '啊！别都关掉啊！Ծ‸Ծ' ? 'text-red-500' : 'text-gray-800 dark:text-gray-200'}`}>
              {preview}
          </p>
      </div>
    </div>
  );
};