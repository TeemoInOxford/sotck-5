# -*- coding: utf-8 -*-
"""
A股海龟交易法则计算器 - 后端API服务
使用 Ashare 获取A股实时行情数据
"""

from flask import Flask, jsonify, request
from flask_cors import CORS
import json
import requests
import pandas as pd
import numpy as np
from datetime import datetime, timedelta

# 导入 Ashare
from Ashare import get_price

app = Flask(__name__)
CORS(app)

# A股常用指数和股票列表
A_STOCK_INDICES = {
    'sh000001': '上证指数',
    'sh000300': '沪深300',
    'sh000016': '上证50',
    'sh000905': '中证500',
    'sz399001': '深证成指',
    'sz399006': '创业板指',
    'sz399673': '创业板50',
    'sh000688': '科创50',
}

# 获取A股股票列表（从新浪接口）
def fetch_a_stock_list():
    """获取A股股票列表"""
    stocks = []
    try:
        # 沪市A股
        url_sh = 'http://vip.stock.finance.sina.com.cn/quotes_service/api/json_v2.php/Market_Center.getHQNodeData?page=1&num=5000&sort=symbol&asc=1&node=sh_a&symbol=&_s_r_a=auto'
        resp = requests.get(url_sh, timeout=10)
        data = json.loads(resp.text)
        for item in data:
            stocks.append({
                'code': 'sh' + item['symbol'],
                'name': item['name'],
                'price': float(item['trade']) if item['trade'] else 0
            })
    except Exception as e:
        print(f"获取沪市股票列表失败: {e}")

    try:
        # 深市A股
        url_sz = 'http://vip.stock.finance.sina.com.cn/quotes_service/api/json_v2.php/Market_Center.getHQNodeData?page=1&num=5000&sort=symbol&asc=1&node=sz_a&symbol=&_s_r_a=auto'
        resp = requests.get(url_sz, timeout=10)
        data = json.loads(resp.text)
        for item in data:
            stocks.append({
                'code': 'sz' + item['symbol'],
                'name': item['name'],
                'price': float(item['trade']) if item['trade'] else 0
            })
    except Exception as e:
        print(f"获取深市股票列表失败: {e}")

    return stocks

def calc_atr(df, period=20):
    """计算ATR (N值)"""
    if len(df) < period + 1:
        return None

    high = df['high'].values
    low = df['low'].values
    close = df['close'].values

    tr_list = []
    for i in range(1, len(df)):
        tr = max(
            high[i] - low[i],
            abs(high[i] - close[i-1]),
            abs(close[i-1] - low[i])
        )
        tr_list.append(tr)

    if len(tr_list) < period:
        return None

    # 使用最近 period 天的 TR 平均值
    atr = np.mean(tr_list[-period:])
    return atr if np.isfinite(atr) and atr > 0 else None

def analyze_turtle_signal(df, system=1, trigger='highlow', use_closed=True):
    """分析海龟交易信号"""
    entry_win = 55 if system == 2 else 20
    exit_win = 20 if system == 2 else 10

    cur_idx = len(df) - 2 if use_closed else len(df) - 1
    if cur_idx < max(entry_win, exit_win, 21):
        return None

    # 计算 N (ATR)
    n_value = calc_atr(df.iloc[cur_idx-20:cur_idx+1], 20)
    if n_value is None or n_value <= 0:
        return None

    # 计算前N日高低点
    prev_high = df['high'].iloc[cur_idx-entry_win:cur_idx].max()
    prev_low = df['low'].iloc[cur_idx-entry_win:cur_idx].min()

    # 当前K线数据
    cur_bar = df.iloc[cur_idx]
    cur_high = cur_bar['high']
    cur_low = cur_bar['low']
    cur_close = cur_bar['close']

    # 判断突破
    if trigger == 'close':
        long_break = cur_close > prev_high
        short_break = cur_close < prev_low
    else:
        long_break = cur_high > prev_high
        short_break = cur_low < prev_low

    # 退出触发价
    exit_long = df['low'].iloc[cur_idx-exit_win:cur_idx].min()
    exit_short = df['high'].iloc[cur_idx-exit_win:cur_idx].max()

    result = {
        'system': system,
        'N': round(float(n_value), 4),
        'prev_high': round(float(prev_high), 4),
        'prev_low': round(float(prev_low), 4),
        'cur_high': round(float(cur_high), 4),
        'cur_low': round(float(cur_low), 4),
        'cur_close': round(float(cur_close), 4),
        'long_break': bool(long_break),
        'short_break': bool(short_break),
        'exit_long': round(float(exit_long), 4),
        'exit_short': round(float(exit_short), 4),
    }

    if long_break:
        entry = prev_high
        protect_stop = entry - 2 * n_value
        exit_trigger = exit_long
        levels = [
            round(float(entry), 4),
            round(float(entry + 0.5 * n_value), 4),
            round(float(entry + 1.0 * n_value), 4),
            round(float(entry + 1.5 * n_value), 4)
        ]
        result.update({
            'entry_side': 'LONG',
            'entry_price': round(float(entry), 4),
            'pyramid_levels': levels,
            'protect_stop': round(float(protect_stop), 4),
            'exit_trigger': round(float(exit_trigger), 4),
        })
    elif short_break:
        entry = prev_low
        protect_stop = entry + 2 * n_value
        exit_trigger = exit_short
        levels = [
            round(float(entry), 4),
            round(float(entry - 0.5 * n_value), 4),
            round(float(entry - 1.0 * n_value), 4),
            round(float(entry - 1.5 * n_value), 4)
        ]
        result.update({
            'entry_side': 'SHORT',
            'entry_price': round(float(entry), 4),
            'pyramid_levels': levels,
            'protect_stop': round(float(protect_stop), 4),
            'exit_trigger': round(float(exit_trigger), 4),
        })

    return result

def backtest_turtle(df, system=1, trigger='highlow', use_closed=True):
    """回测海龟交易策略"""
    entry_win = 55 if system == 2 else 20
    exit_win = 20 if system == 2 else 10

    wins = 0
    losses = 0
    trades = 0
    in_pos = False
    side = None
    entry_price = None
    last_add_price = None
    units = 0
    protect_stop = None

    for i in range(max(entry_win, exit_win, 21), len(df)):
        cur_idx = i - 1 if use_closed else i
        if cur_idx < max(entry_win, exit_win, 21):
            continue

        n_value = calc_atr(df.iloc[cur_idx-20:cur_idx+1], 20)
        if n_value is None or n_value <= 0:
            continue

        prev_high = df['high'].iloc[cur_idx-entry_win:cur_idx].max()
        prev_low = df['low'].iloc[cur_idx-entry_win:cur_idx].min()

        bar = df.iloc[cur_idx]
        high = bar['high']
        low = bar['low']
        close = bar['close']

        if trigger == 'close':
            long_break = close > prev_high
            short_break = close < prev_low
        else:
            long_break = high > prev_high
            short_break = low < prev_low

        exit_long = df['low'].iloc[cur_idx-exit_win:cur_idx].min()
        exit_short = df['high'].iloc[cur_idx-exit_win:cur_idx].max()

        if not in_pos:
            if long_break:
                in_pos = True
                side = 'LONG'
                units = 1
                trades += 1
                entry_price = prev_high
                last_add_price = entry_price
                protect_stop = entry_price - 2 * n_value
            elif short_break:
                in_pos = True
                side = 'SHORT'
                units = 1
                trades += 1
                entry_price = prev_low
                last_add_price = entry_price
                protect_stop = entry_price + 2 * n_value
        else:
            if side == 'LONG':
                while units < 4 and high >= last_add_price + 0.5 * n_value:
                    units += 1
                    last_add_price += 0.5 * n_value
                protect_stop = max(protect_stop, last_add_price - 2 * n_value)

                if low <= min(protect_stop, exit_long) or short_break:
                    avg_entry = sum([entry_price + 0.5 * n_value * k for k in range(units)]) / units
                    pnl = close - avg_entry
                    if pnl > 0:
                        wins += 1
                    else:
                        losses += 1
                    in_pos = False
                    units = 0
                    side = None
            else:  # SHORT
                while units < 4 and low <= last_add_price - 0.5 * n_value:
                    units += 1
                    last_add_price -= 0.5 * n_value
                protect_stop = min(protect_stop, last_add_price + 2 * n_value)

                if high >= min(protect_stop, exit_short) or long_break:
                    avg_entry = sum([entry_price - 0.5 * n_value * k for k in range(units)]) / units
                    pnl = avg_entry - close
                    if pnl > 0:
                        wins += 1
                    else:
                        losses += 1
                    in_pos = False
                    units = 0
                    side = None

    total = wins + losses
    winrate = (wins / total * 100) if total > 0 else 0
    return {
        'winrate': round(winrate, 2),
        'wins': wins,
        'losses': losses,
        'trades': total
    }

def compute_units(asset, entry_price, stop_price):
    """计算仓位单位"""
    dist = abs(stop_price - entry_price)
    if asset <= 0 or dist <= 0:
        return 0
    risk = asset * 0.01  # 1% 风险
    return round(risk / dist, 4)

@app.route('/api/indices', methods=['GET'])
def get_indices():
    """获取主要指数列表"""
    return jsonify({
        'success': True,
        'data': [{'code': k, 'name': v} for k, v in A_STOCK_INDICES.items()]
    })

@app.route('/api/stocks', methods=['GET'])
def get_stocks():
    """获取A股股票列表"""
    stocks = fetch_a_stock_list()
    return jsonify({
        'success': True,
        'data': stocks,
        'total': len(stocks)
    })

@app.route('/api/analyze', methods=['GET'])
def analyze_stock():
    """分析单只股票"""
    code = request.args.get('code', '').strip()
    asset = float(request.args.get('asset', 100000))
    system = int(request.args.get('system', 1))
    trigger = request.args.get('trigger', 'highlow')
    use_closed = request.args.get('use_closed', 'true').lower() == 'true'
    frequency = request.args.get('frequency', '1d')

    if not code:
        return jsonify({'success': False, 'error': '请输入股票代码'})

    # 标准化代码格式
    if not code.startswith(('sh', 'sz')):
        if code.startswith('6'):
            code = 'sh' + code
        else:
            code = 'sz' + code

    try:
        # 获取K线数据
        df = get_price(code, count=500, frequency=frequency)
        if df is None or len(df) < 60:
            return jsonify({'success': False, 'error': '数据不足，无法分析'})

        # 分析信号
        signal = analyze_turtle_signal(df, system, trigger, use_closed)
        if signal is None:
            return jsonify({'success': False, 'error': '无法计算信号'})

        # 回测
        backtest = backtest_turtle(df, system, trigger, use_closed)

        # 计算仓位
        units = 0
        if 'entry_price' in signal and 'protect_stop' in signal:
            units = compute_units(asset, signal['entry_price'], signal['protect_stop'])

        # 获取股票名称
        stock_name = A_STOCK_INDICES.get(code, code)

        result = {
            'code': code,
            'name': stock_name,
            **signal,
            **backtest,
            'units': units,
            'asset': asset
        }

        return jsonify({'success': True, 'data': result})

    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

@app.route('/api/scan', methods=['GET'])
def scan_stocks():
    """扫描所有股票"""
    asset = float(request.args.get('asset', 100000))
    system = int(request.args.get('system', 1))
    trigger = request.args.get('trigger', 'highlow')
    use_closed = request.args.get('use_closed', 'true').lower() == 'true'
    min_wr = float(request.args.get('min_wr', 50))
    min_trades = int(request.args.get('min_trades', 0))
    scan_type = request.args.get('type', 'indices')  # indices 或 all
    frequency = request.args.get('frequency', '1d')

    if scan_type == 'indices':
        stocks = [{'code': k, 'name': v} for k, v in A_STOCK_INDICES.items()]
    else:
        stocks = fetch_a_stock_list()[:100]  # 限制数量避免超时

    results = []
    candidates = []

    for stock in stocks:
        code = stock['code']
        try:
            df = get_price(code, count=500, frequency=frequency)
            if df is None or len(df) < 60:
                continue

            signal = analyze_turtle_signal(df, system, trigger, use_closed)
            if signal is None or 'entry_side' not in signal:
                continue

            backtest = backtest_turtle(df, system, trigger, use_closed)
            units = compute_units(asset, signal['entry_price'], signal['protect_stop'])

            item = {
                'code': code,
                'name': stock.get('name', code),
                'side': signal['entry_side'],
                'entry': signal['entry_price'],
                'protect_stop': signal['protect_stop'],
                'exit_trigger': signal['exit_trigger'],
                'N': signal['N'],
                'last': signal['cur_close'],
                'units': units,
                'winrate': backtest['winrate'],
                'trades': backtest['trades'],
                'levels': signal['pyramid_levels']
            }
            candidates.append(item)

            if backtest['winrate'] >= min_wr and backtest['trades'] >= min_trades:
                results.append(item)
                if len(results) >= 10:
                    break
        except Exception as e:
            continue

    # 如果没有达标的，返回按胜率排序的 Top10
    used_fallback = False
    if len(results) == 0 and len(candidates) > 0:
        candidates.sort(key=lambda x: x['winrate'], reverse=True)
        results = candidates[:10]
        used_fallback = True

    return jsonify({
        'success': True,
        'data': results,
        'used_fallback': used_fallback,
        'total_scanned': len(stocks)
    })

@app.route('/api/kline', methods=['GET'])
def get_kline():
    """获取K线数据"""
    code = request.args.get('code', '').strip()
    count = int(request.args.get('count', 100))
    frequency = request.args.get('frequency', '1d')

    if not code:
        return jsonify({'success': False, 'error': '请输入股票代码'})

    # 标准化代码格式
    if not code.startswith(('sh', 'sz')):
        if code.startswith('6'):
            code = 'sh' + code
        else:
            code = 'sz' + code

    try:
        df = get_price(code, count=count, frequency=frequency)
        if df is None or len(df) == 0:
            return jsonify({'success': False, 'error': '获取数据失败'})

        # 转换为列表格式
        data = []
        for idx, row in df.iterrows():
            data.append({
                'time': idx.strftime('%Y-%m-%d %H:%M:%S') if hasattr(idx, 'strftime') else str(idx),
                'open': round(row['open'], 4),
                'high': round(row['high'], 4),
                'low': round(row['low'], 4),
                'close': round(row['close'], 4),
                'volume': int(row['volume'])
            })

        return jsonify({'success': True, 'data': data})

    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

@app.route('/api/health', methods=['GET'])
def health_check():
    """健康检查"""
    return jsonify({'status': 'ok', 'timestamp': datetime.now().isoformat()})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
