'use client';

import { useState, useCallback } from 'react';
import { Search, BarChart3, Scan, Settings, Loader2, RefreshCw } from 'lucide-react';
import StockSearch from '@/components/StockSearch';
import KlineChart from '@/components/KlineChart';
import SignalCard from '@/components/SignalCard';
import ScanResultsTable from '@/components/ScanResultsTable';
import SettingsPanel from '@/components/SettingsPanel';
import { analyzeStock, getKline, scanStocks } from '@/lib/api';
import { TurtleSignal, ScanResult, KlineData } from '@/types';

type TabType = 'analyze' | 'scan' | 'settings';

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>('analyze');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 分析结果
  const [signal, setSignal] = useState<TurtleSignal | null>(null);
  const [klineData, setKlineData] = useState<KlineData[]>([]);
  const [selectedCode, setSelectedCode] = useState<string>('');

  // 扫描结果
  const [scanResults, setScanResults] = useState<ScanResult[]>([]);
  const [usedFallback, setUsedFallback] = useState(false);

  // 设置
  const [settings, setSettings] = useState({
    asset: 100000,
    system: 1,
    trigger: 'highlow',
    useClosed: true,
    minWr: 50,
    minTrades: 0,
    frequency: '1d',
  });

  // 分析股票
  const handleAnalyze = useCallback(async (code: string, name: string) => {
    setLoading(true);
    setError(null);
    setSelectedCode(code);

    try {
      const [signalData, kline] = await Promise.all([
        analyzeStock({
          code,
          asset: settings.asset,
          system: settings.system,
          trigger: settings.trigger,
          use_closed: settings.useClosed,
          frequency: settings.frequency,
        }),
        getKline(code, 200, settings.frequency),
      ]);

      setSignal({ ...signalData, name });
      setKlineData(kline);
    } catch (err) {
      setError(err instanceof Error ? err.message : '分析失败');
      setSignal(null);
      setKlineData([]);
    } finally {
      setLoading(false);
    }
  }, [settings]);

  // 扫描股票
  const handleScan = useCallback(async (type: 'indices' | 'all') => {
    setLoading(true);
    setError(null);

    try {
      const result = await scanStocks({
        asset: settings.asset,
        system: settings.system,
        trigger: settings.trigger,
        use_closed: settings.useClosed,
        min_wr: settings.minWr,
        min_trades: settings.minTrades,
        type,
        frequency: settings.frequency,
      });

      setScanResults(result.data);
      setUsedFallback(result.used_fallback);
    } catch (err) {
      setError(err instanceof Error ? err.message : '扫描失败');
      setScanResults([]);
    } finally {
      setLoading(false);
    }
  }, [settings]);

  // 从扫描结果选择股票
  const handleSelectFromScan = useCallback((code: string) => {
    const result = scanResults.find((r) => r.code === code);
    if (result) {
      setActiveTab('analyze');
      handleAnalyze(code, result.name);
    }
  }, [scanResults, handleAnalyze]);

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <BarChart3 className="w-8 h-8 text-indigo-500" />
              <h1 className="text-xl font-bold text-white">A股海龟交易系统</h1>
            </div>
            <nav className="flex gap-1">
              <button
                onClick={() => setActiveTab('analyze')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === 'analyze'
                    ? 'bg-indigo-500 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700'
                }`}
              >
                <Search className="w-4 h-4 inline-block mr-2" />
                分析
              </button>
              <button
                onClick={() => setActiveTab('scan')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === 'scan'
                    ? 'bg-indigo-500 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700'
                }`}
              >
                <Scan className="w-4 h-4 inline-block mr-2" />
                扫描
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === 'settings'
                    ? 'bg-indigo-500 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700'
                }`}
              >
                <Settings className="w-4 h-4 inline-block mr-2" />
                设置
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/30 rounded-lg p-4">
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {/* Analyze Tab */}
        {activeTab === 'analyze' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <StockSearch onSelect={handleAnalyze} />
              {selectedCode && (
                <button
                  onClick={() => handleAnalyze(selectedCode, signal?.name || selectedCode)}
                  disabled={loading}
                  className="px-4 py-3 bg-indigo-500 hover:bg-indigo-600 disabled:bg-gray-600 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  刷新
                </button>
              )}
            </div>

            {loading && (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
                <span className="ml-3 text-gray-400">正在分析...</span>
              </div>
            )}

            {!loading && signal && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="lg:col-span-2">
                  <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
                    <h3 className="text-lg font-bold text-white mb-4">K线图</h3>
                    <KlineChart data={klineData} height={400} />
                  </div>
                </div>
                <div className="lg:col-span-2">
                  <SignalCard signal={signal} />
                </div>
              </div>
            )}

            {!loading && !signal && !error && (
              <div className="text-center py-12">
                <BarChart3 className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">输入股票代码开始分析</p>
                <p className="text-gray-500 text-sm mt-2">
                  支持输入股票代码（如 600519）或从下拉列表选择指数
                </p>
              </div>
            )}
          </div>
        )}

        {/* Scan Tab */}
        {activeTab === 'scan' && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => handleScan('indices')}
                disabled={loading}
                className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 disabled:bg-gray-600 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Scan className="w-5 h-5" />
                )}
                扫描主要指数
              </button>
              <button
                onClick={() => handleScan('all')}
                disabled={loading}
                className="px-6 py-3 bg-gray-700 hover:bg-gray-600 disabled:bg-gray-600 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Scan className="w-5 h-5" />
                )}
                扫描全部股票 (Top 100)
              </button>
            </div>

            <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
              <p className="text-gray-400 text-sm">
                当前筛选条件：胜率 ≥ {settings.minWr}%，样本数 ≥ {settings.minTrades}，
                系统 {settings.system}，{settings.frequency} 周期
              </p>
            </div>

            {loading && (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
                <span className="ml-3 text-gray-400">正在扫描...</span>
              </div>
            )}

            {!loading && scanResults.length > 0 && (
              <ScanResultsTable
                results={scanResults}
                usedFallback={usedFallback}
                onSelect={handleSelectFromScan}
              />
            )}

            {!loading && scanResults.length === 0 && !error && (
              <div className="text-center py-12">
                <Scan className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">点击上方按钮开始扫描</p>
              </div>
            )}
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <SettingsPanel settings={settings} onChange={setSettings} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 border-t border-gray-700 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-gray-400 text-sm">
            <p>A股海龟交易系统 - 基于 Ashare 数据接口</p>
            <p className="mt-1">
              数据来源：新浪财经、腾讯财经 | 仅供学习研究，不构成投资建议
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
