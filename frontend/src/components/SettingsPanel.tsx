'use client';

interface SettingsPanelProps {
  settings: {
    asset: number;
    system: number;
    trigger: string;
    useClosed: boolean;
    minWr: number;
    minTrades: number;
    frequency: string;
  };
  onChange: (settings: SettingsPanelProps['settings']) => void;
}

export default function SettingsPanel({ settings, onChange }: SettingsPanelProps) {
  const handleChange = (key: keyof typeof settings, value: string | number | boolean) => {
    onChange({ ...settings, [key]: value });
  };

  return (
    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
      <h3 className="text-lg font-bold text-white mb-4">策略参数</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* 总资产 */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">
            总资产 (元)
          </label>
          <input
            type="number"
            value={settings.asset}
            onChange={(e) => handleChange('asset', parseFloat(e.target.value) || 0)}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* 系统选择 */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">
            交易系统
          </label>
          <select
            value={settings.system}
            onChange={(e) => handleChange('system', parseInt(e.target.value))}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value={1}>系统 1 (20日突破 / 10日退出)</option>
            <option value={2}>系统 2 (55日突破 / 20日退出)</option>
          </select>
        </div>

        {/* 触发方式 */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">
            触发方式
          </label>
          <select
            value={settings.trigger}
            onChange={(e) => handleChange('trigger', e.target.value)}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="highlow">最高/最低突破 (原版)</option>
            <option value="close">收盘价突破 (过滤影线)</option>
          </select>
        </div>

        {/* K线周期 */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">
            K线周期
          </label>
          <select
            value={settings.frequency}
            onChange={(e) => handleChange('frequency', e.target.value)}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="1d">日线</option>
            <option value="1w">周线</option>
            <option value="1M">月线</option>
            <option value="60m">60分钟</option>
            <option value="30m">30分钟</option>
            <option value="15m">15分钟</option>
            <option value="5m">5分钟</option>
          </select>
        </div>

        {/* 最小胜率 */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">
            最小胜率 (%)
          </label>
          <input
            type="number"
            min={0}
            max={100}
            value={settings.minWr}
            onChange={(e) => handleChange('minWr', parseFloat(e.target.value) || 0)}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* 最小样本数 */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">
            最小样本数
          </label>
          <input
            type="number"
            min={0}
            value={settings.minTrades}
            onChange={(e) => handleChange('minTrades', parseInt(e.target.value) || 0)}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* 使用已收盘K线 */}
      <div className="mt-4">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.useClosed}
            onChange={(e) => handleChange('useClosed', e.target.checked)}
            className="w-5 h-5 rounded bg-gray-700 border-gray-600 text-indigo-500 focus:ring-indigo-500 focus:ring-offset-gray-800"
          />
          <span className="text-gray-300">使用已收盘K线 (避免日内影线影响)</span>
        </label>
      </div>
    </div>
  );
}
