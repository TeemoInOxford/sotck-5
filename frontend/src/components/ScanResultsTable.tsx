'use client';

import { ScanResult } from '@/types';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface ScanResultsTableProps {
  results: ScanResult[];
  usedFallback: boolean;
  onSelect: (code: string) => void;
}

export default function ScanResultsTable({ results, usedFallback, onSelect }: ScanResultsTableProps) {
  if (results.length === 0) {
    return (
      <div className="bg-gray-800 rounded-xl p-8 text-center border border-gray-700">
        <p className="text-gray-400">暂无符合条件的股票</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
      {usedFallback && (
        <div className="bg-yellow-500/10 border-b border-yellow-500/30 px-4 py-2">
          <p className="text-yellow-400 text-sm">
            未找到达标标的，已回退显示按胜率排序的 Top10
          </p>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-900/50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                股票
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                方向
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                入场价
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                止损价
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                当前价
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                N值
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                胜率
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                样本
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {results.map((result) => (
              <tr
                key={result.code}
                onClick={() => onSelect(result.code)}
                className="hover:bg-gray-700/50 cursor-pointer transition-colors"
              >
                <td className="px-4 py-4 whitespace-nowrap">
                  <div>
                    <p className="text-white font-medium">{result.name}</p>
                    <p className="text-gray-400 text-sm">{result.code}</p>
                  </div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                      result.side === 'LONG'
                        ? 'bg-red-500/20 text-red-400'
                        : 'bg-green-500/20 text-green-400'
                    }`}
                  >
                    {result.side === 'LONG' ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingDown className="w-3 h-3" />
                    )}
                    {result.side === 'LONG' ? '多' : '空'}
                  </span>
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-right text-white">
                  {result.entry}
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-right text-orange-400">
                  {result.protect_stop}
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-right text-white font-medium">
                  {result.last}
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-right text-gray-400">
                  {result.N}
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-right">
                  <span
                    className={`font-bold ${
                      result.winrate >= 50 ? 'text-green-400' : 'text-red-400'
                    }`}
                  >
                    {result.winrate}%
                  </span>
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-right text-gray-400">
                  {result.trades}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
