// 股票数据类型
export interface Stock {
  code: string;
  name: string;
  price?: number;
}

// K线数据
export interface KlineData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

// 海龟交易信号
export interface TurtleSignal {
  code: string;
  name: string;
  system: number;
  N: number;
  prev_high: number;
  prev_low: number;
  cur_high: number;
  cur_low: number;
  cur_close: number;
  long_break: boolean;
  short_break: boolean;
  exit_long: number;
  exit_short: number;
  entry_side?: 'LONG' | 'SHORT';
  entry_price?: number;
  pyramid_levels?: number[];
  protect_stop?: number;
  exit_trigger?: number;
  winrate: number;
  wins: number;
  losses: number;
  trades: number;
  units: number;
  asset: number;
}

// 扫描结果
export interface ScanResult {
  code: string;
  name: string;
  side: 'LONG' | 'SHORT';
  entry: number;
  protect_stop: number;
  exit_trigger: number;
  N: number;
  last: number;
  units: number;
  winrate: number;
  trades: number;
  levels: number[];
}

// API 响应
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  used_fallback?: boolean;
  total_scanned?: number;
}
