'use client';

import { useState, useEffect, useCallback } from 'react';
import { Search, X } from 'lucide-react';
import { Stock } from '@/types';
import { getIndices } from '@/lib/api';

interface StockSearchProps {
  onSelect: (code: string, name: string) => void;
  placeholder?: string;
}

export default function StockSearch({ onSelect, placeholder = '输入股票代码或名称...' }: StockSearchProps) {
  const [query, setQuery] = useState('');
  const [indices, setIndices] = useState<Stock[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadIndices = async () => {
      try {
        const data = await getIndices();
        setIndices(data);
      } catch (error) {
        console.error('加载指数列表失败:', error);
      }
    };
    loadIndices();
  }, []);

  const filteredStocks = indices.filter(
    (stock) =>
      stock.code.toLowerCase().includes(query.toLowerCase()) ||
      stock.name.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = useCallback((stock: Stock) => {
    setQuery(stock.name);
    setShowDropdown(false);
    onSelect(stock.code, stock.name);
  }, [onSelect]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    setShowDropdown(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      // 如果输入的是纯数字，自动添加前缀
      let code = query.trim();
      if (/^\d{6}$/.test(code)) {
        code = code.startsWith('6') ? 'sh' + code : 'sz' + code;
      }
      onSelect(code, query);
      setShowDropdown(false);
    }
  };

  const clearInput = () => {
    setQuery('');
    setShowDropdown(false);
  };

  return (
    <div className="relative w-full max-w-md">
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={handleInputChange}
            onFocus={() => setShowDropdown(true)}
            placeholder={placeholder}
            className="w-full pl-10 pr-10 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
          />
          {query && (
            <button
              type="button"
              onClick={clearInput}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </form>

      {showDropdown && filteredStocks.length > 0 && (
        <div className="absolute z-50 w-full mt-2 bg-gray-800 border border-gray-700 rounded-lg shadow-xl max-h-64 overflow-y-auto">
          {filteredStocks.map((stock) => (
            <button
              key={stock.code}
              onClick={() => handleSelect(stock)}
              className="w-full px-4 py-3 text-left hover:bg-gray-700 transition-colors flex justify-between items-center border-b border-gray-700 last:border-b-0"
            >
              <span className="text-white font-medium">{stock.name}</span>
              <span className="text-gray-400 text-sm">{stock.code}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
