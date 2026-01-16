import axios from 'axios';
import { ApiResponse, Stock, KlineData, TurtleSignal, ScanResult } from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || '';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 60000,
});

// 获取主要指数列表
export async function getIndices(): Promise<Stock[]> {
  const res = await api.get<ApiResponse<Stock[]>>('/api/indices');
  if (res.data.success && res.data.data) {
    return res.data.data;
  }
  throw new Error(res.data.error || '获取指数列表失败');
}

// 获取股票列表
export async function getStocks(): Promise<Stock[]> {
  const res = await api.get<ApiResponse<Stock[]>>('/api/stocks');
  if (res.data.success && res.data.data) {
    return res.data.data;
  }
  throw new Error(res.data.error || '获取股票列表失败');
}

// 获取K线数据
export async function getKline(
  code: string,
  count: number = 100,
  frequency: string = '1d'
): Promise<KlineData[]> {
  const res = await api.get<ApiResponse<KlineData[]>>('/api/kline', {
    params: { code, count, frequency },
  });
  if (res.data.success && res.data.data) {
    return res.data.data;
  }
  throw new Error(res.data.error || '获取K线数据失败');
}

// 分析单只股票
export async function analyzeStock(params: {
  code: string;
  asset?: number;
  system?: number;
  trigger?: string;
  use_closed?: boolean;
  frequency?: string;
}): Promise<TurtleSignal> {
  const res = await api.get<ApiResponse<TurtleSignal>>('/api/analyze', {
    params: {
      code: params.code,
      asset: params.asset || 100000,
      system: params.system || 1,
      trigger: params.trigger || 'highlow',
      use_closed: params.use_closed !== false,
      frequency: params.frequency || '1d',
    },
  });
  if (res.data.success && res.data.data) {
    return res.data.data;
  }
  throw new Error(res.data.error || '分析失败');
}

// 扫描股票
export async function scanStocks(params: {
  asset?: number;
  system?: number;
  trigger?: string;
  use_closed?: boolean;
  min_wr?: number;
  min_trades?: number;
  type?: 'indices' | 'all';
  frequency?: string;
}): Promise<{ data: ScanResult[]; used_fallback: boolean; total_scanned: number }> {
  const res = await api.get<ApiResponse<ScanResult[]>>('/api/scan', {
    params: {
      asset: params.asset || 100000,
      system: params.system || 1,
      trigger: params.trigger || 'highlow',
      use_closed: params.use_closed !== false,
      min_wr: params.min_wr || 50,
      min_trades: params.min_trades || 0,
      type: params.type || 'indices',
      frequency: params.frequency || '1d',
    },
  });
  if (res.data.success) {
    return {
      data: res.data.data || [],
      used_fallback: res.data.used_fallback || false,
      total_scanned: res.data.total_scanned || 0,
    };
  }
  throw new Error(res.data.error || '扫描失败');
}

// 健康检查
export async function healthCheck(): Promise<boolean> {
  try {
    const res = await api.get('/api/health');
    return res.data.status === 'ok';
  } catch {
    return false;
  }
}
