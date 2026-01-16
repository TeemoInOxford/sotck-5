'use client';

import { TurtleSignal } from '@/types';
import { TrendingUp, TrendingDown, AlertCircle, Target, Shield, Layers } from 'lucide-react';

interface SignalCardProps {
  signal: TurtleSignal;
}

export default function SignalCard({ signal }: SignalCardProps) {
  const isLong = signal.entry_side === 'LONG';
  const isShort = signal.entry_side === 'SHORT';
  const hasSignal = isLong || isShort;

  return (
    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl font-bold text-white">{signal.name || signal.code}</h3>
          <p className="text-gray-400 text-sm">{signal.code}</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-white">{signal.cur_close}</p>
          <p className="text-gray-400 text-sm">当前价</p>
        </div>
      </div>

      {/* 信号状态 */}
      <div className={`p-4 rounded-lg mb-4 ${
        hasSignal
          ? isLong
            ? 'bg-red-500/10 border border-red-500/30'
            : 'bg-green-500/10 border border-green-500/30'
          : 'bg-gray-700/50 border border-gray-600'
      }`}>
        {hasSignal ? (
          <div className="flex items-center gap-3">
            {isLong ? (
              <TrendingUp className="w-6 h-6 text-red-500" />
            ) : (
              <TrendingDown className="w-6 h-6 text-green-500" />
            )}
            <div>
              <p className={`font-bold text-lg ${isLong ? 'text-red-500' : 'text-green-500'}`}>
                {isLong ? '做多信号' : '做空信号'}
              </p>
              <p className="text-gray-400 text-sm">
                系统 {signal.system} · 入场价 {signal.entry_price}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <AlertCircle className="w-6 h-6 text-gray-400" />
            <div>
              <p className="font-bold text-lg text-gray-300">暂无信号</p>
              <p className="text-gray-400 text-sm">
                多突破: {signal.long_break ? '是' : '否'} · 空突破: {signal.short_break ? '是' : '否'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 关键指标 */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-gray-700/50 rounded-lg p-3">
          <p className="text-gray-400 text-xs mb-1">N值 (ATR)</p>
          <p className="text-white font-bold">{signal.N}</p>
        </div>
        <div className="bg-gray-700/50 rounded-lg p-3">
          <p className="text-gray-400 text-xs mb-1">每仓单位</p>
          <p className="text-white font-bold">{signal.units}</p>
        </div>
        <div className="bg-gray-700/50 rounded-lg p-3">
          <p className="text-gray-400 text-xs mb-1">前高</p>
          <p className="text-white font-bold">{signal.prev_high}</p>
        </div>
        <div className="bg-gray-700/50 rounded-lg p-3">
          <p className="text-gray-400 text-xs mb-1">前低</p>
          <p className="text-white font-bold">{signal.prev_low}</p>
        </div>
      </div>

      {/* 交易参数 */}
      {hasSignal && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <Target className="w-4 h-4 text-indigo-400" />
            <span className="text-gray-400">入场价:</span>
            <span className="text-white font-medium">{signal.entry_price}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Shield className="w-4 h-4 text-orange-400" />
            <span className="text-gray-400">止损价 (±2N):</span>
            <span className="text-white font-medium">{signal.protect_stop}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Target className="w-4 h-4 text-green-400" />
            <span className="text-gray-400">退出触发:</span>
            <span className="text-white font-medium">{signal.exit_trigger}</span>
          </div>
          {signal.pyramid_levels && (
            <div className="flex items-start gap-2 text-sm">
              <Layers className="w-4 h-4 text-purple-400 mt-0.5" />
              <span className="text-gray-400">加仓价格:</span>
              <div className="flex flex-wrap gap-2">
                {signal.pyramid_levels.map((level, i) => (
                  <span key={i} className="bg-gray-700 px-2 py-0.5 rounded text-white text-xs">
                    第{i + 1}仓: {level}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 回测统计 */}
      <div className="mt-4 pt-4 border-t border-gray-700">
        <div className="flex items-center justify-between">
          <div className="text-center">
            <p className="text-2xl font-bold text-indigo-400">{signal.winrate}%</p>
            <p className="text-gray-400 text-xs">历史胜率</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-400">{signal.wins}</p>
            <p className="text-gray-400 text-xs">盈利次数</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-400">{signal.losses}</p>
            <p className="text-gray-400 text-xs">亏损次数</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-white">{signal.trades}</p>
            <p className="text-gray-400 text-xs">总交易数</p>
          </div>
        </div>
      </div>
    </div>
  );
}
