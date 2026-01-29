import { useEffect, useState } from 'react';
import { FiSave, FiMoon, FiSun, FiSettings, FiBriefcase, FiZap } from 'react-icons/fi';
import api from '../services/api';
import { useTheme } from '../contexts/ThemeContext';

interface Settings {
  currency: string;
  monthlyBudget: number;
}

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [settings, setSettings] = useState<Settings>({
    currency: 'BDT',
    monthlyBudget: 0,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users/settings');
      if (res.data.settings) {
        setSettings({
          currency: res.data.settings.currency || 'BDT',
          monthlyBudget: res.data.settings.monthlyBudget || 0,
        });
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/users/settings', settings);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error('Failed to save settings:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleThemeChange = (newTheme: string) => {
    setTheme(newTheme as 'light' | 'dark');
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse max-w-2xl w-full">
        <div className="h-10 bg-[var(--bg-tertiary)] rounded-xl w-48" />
        <div className="bg-[var(--bg-primary)] rounded-[var(--radius-primary)] border border-[var(--border-color)] p-8 space-y-8">
          {[1, 2, 3].map(i => <div key={i} className="h-20 bg-[var(--bg-tertiary)] rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-3xl w-full animate-fade-in">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-3xl lg:text-4xl font-black text-[var(--text-primary)] tracking-tight">System Settings</h1>
        <p className="text-[var(--text-secondary)] font-medium flex items-center gap-2">
           Customize your workstation experience.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:gap-8">
        {/* Profile/General Card */}
        <section className="bg-[var(--bg-primary)] rounded-[24px] sm:rounded-[32px] border border-[var(--border-color)] overflow-hidden shadow-premium">
           <div className="p-5 sm:p-8 border-b border-[var(--border-color)] bg-surface-50 dark:bg-surface-900/40 flex items-center gap-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-indigo-500 text-white flex items-center justify-center text-lg sm:text-xl shadow-lg shadow-indigo-500/20">
                 <FiSettings />
              </div>
              <div>
                <h3 className="font-extrabold text-[var(--text-primary)] text-base sm:text-lg tracking-tight">Configuration</h3>
                <p className="text-[9px] sm:text-[10px] uppercase font-black tracking-widest text-[var(--text-muted)]">Core Preferences</p>
              </div>
           </div>
           
           <div className="p-5 sm:p-8 space-y-8 sm:space-y-10">
              {/* Currency */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 items-start">
                <div className="space-y-1">
                  <label className="text-sm font-black text-[var(--text-primary)] tracking-tight">Base Currency</label>
                  <p className="text-[11px] sm:text-xs font-bold text-[var(--text-muted)] max-w-[240px]">This will be used for all totals and statistical charts.</p>
                </div>
                <select
                  value={settings.currency}
                  onChange={e => setSettings({ ...settings, currency: e.target.value })}
                  className="w-full px-4 py-3 sm:px-5 sm:py-3.5 rounded-xl sm:rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)] font-bold text-sm focus:outline-none focus:border-indigo-500 transition-all cursor-pointer shadow-sm"
                >
                  <option value="BDT">৳ BDT - Bangladeshi Taka</option>
                  <option value="USD">$ USD - US Dollar</option>
                  <option value="EUR">€ EUR - Euro</option>
                  <option value="GBP">£ GBP - British Pound</option>
                  <option value="INR">₹ INR - Indian Rupee</option>
                </select>
              </div>

              {/* Theme Selector */}
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-sm font-black text-[var(--text-primary)] tracking-tight">Workstation Interface</label>
                  <p className="text-[11px] sm:text-xs font-bold text-[var(--text-muted)]">Select an appearance theme that suits your productivity style.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <button
                    onClick={() => handleThemeChange('light')}
                    className={`flex items-center gap-3 sm:gap-4 p-4 sm:p-5 rounded-2xl sm:rounded-[24px] border-2 transition-all duration-300 ${
                      theme === 'light'
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/10 shadow-lg shadow-indigo-500/5'
                        : 'border-[var(--border-color)] hover:border-surface-400 bg-[var(--bg-primary)]'
                    }`}
                  >
                    <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center text-lg sm:text-xl shadow-sm ${theme === 'light' ? 'bg-white text-amber-500' : 'bg-surface-100 text-[var(--text-muted)]'}`}>
                       <FiSun />
                    </div>
                    <div className="text-left">
                      <p className="font-extrabold text-[var(--text-primary)] text-sm">Arctic Light</p>
                      <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-[var(--text-muted)]">Clean & Sharp</p>
                    </div>
                  </button>
                  <button
                    onClick={() => handleThemeChange('dark')}
                    className={`flex items-center gap-3 sm:gap-4 p-4 sm:p-5 rounded-2xl sm:rounded-[24px] border-2 transition-all duration-300 ${
                      theme === 'dark'
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/10 shadow-lg shadow-indigo-500/5'
                        : 'border-[var(--border-color)] hover:border-surface-400 bg-[var(--bg-primary)]'
                    }`}
                  >
                    <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center text-lg sm:text-xl shadow-sm ${theme === 'dark' ? 'bg-surface-800 text-indigo-400' : 'bg-surface-100 text-[var(--text-muted)]'}`}>
                       <FiMoon />
                    </div>
                    <div className="text-left">
                      <p className="font-extrabold text-[var(--text-primary)] text-sm">Deep Space</p>
                      <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-[var(--text-muted)]">Focus Oriented</p>
                    </div>
                  </button>
                </div>
              </div>
           </div>
        </section>

        {/* Budget Planning Card */}
        <section className="bg-[var(--bg-primary)] rounded-[24px] sm:rounded-[32px] border border-[var(--border-color)] overflow-hidden shadow-premium">
           <div className="p-5 sm:p-8 border-b border-[var(--border-color)] bg-surface-50 dark:bg-surface-900/40 flex items-center gap-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-emerald-500 text-white flex items-center justify-center text-lg sm:text-xl shadow-lg shadow-emerald-500/20">
                 <FiBriefcase />
              </div>
              <div>
                <h3 className="font-extrabold text-[var(--text-primary)] text-base sm:text-lg tracking-tight">Financial Guardrails</h3>
                <p className="text-[9px] sm:text-[10px] uppercase font-black tracking-widest text-[var(--text-muted)]">Budgeting Logic</p>
              </div>
           </div>

           <div className="p-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                <div className="space-y-1">
                  <label className="text-sm font-black text-[var(--text-primary)] tracking-tight">Monthly Limit Warning</label>
                  <p className="text-xs font-bold text-[var(--text-muted)] max-w-[240px]">System will notify you once utilization crosses 80% threshold.</p>
                </div>
                <div className="relative">
                  <span className="absolute left-5 top-1/2 -translate-y-1/2 font-black text-[var(--text-muted)] text-lg mr-2">৳</span>
                  <input
                    type="number"
                    value={settings.monthlyBudget}
                    onChange={e => setSettings({ ...settings, monthlyBudget: Number(e.target.value) })}
                    className="w-full pl-10 pr-5 py-4 rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)] font-black text-lg focus:outline-none focus:border-emerald-500 transition-all shadow-sm"
                    placeholder="Set limit"
                    min="0"
                  />
                </div>
              </div>
              
              {/* Feature Highlights */}
              <div className="p-6 rounded-3xl bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-100 dark:border-indigo-900/30 flex items-start gap-4">
                 <div className="w-10 h-10 rounded-xl bg-indigo-500 text-white flex items-center justify-center flex-shrink-0 shadow-md">
                    <FiZap />
                 </div>
                 <div className="space-y-1">
                    <p className="font-black text-[var(--text-primary)] text-sm tracking-tight">Precision Analytics Enabled</p>
                    <p className="text-[11px] font-medium text-[var(--text-secondary)] leading-relaxed">Your data is automatically synced across all workstation instances for real-time visualization.</p>
                 </div>
              </div>
           </div>
        </section>

        {/* Global Save Action */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between p-6 sm:p-8 bg-[var(--bg-primary)] rounded-[32px] border-2 border-indigo-500/20 shadow-premium group gap-6">
           <div>
              <p className="font-black text-[var(--text-primary)] text-lg tracking-tight group-hover:text-indigo-500 transition-colors">Apply System Changes</p>
              <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)]">Commit configuration to cloud server</p>
           </div>
           <button
             onClick={handleSave}
             disabled={saving}
             className={`flex items-center justify-center gap-3 px-10 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl transition-all active:scale-95 disabled:opacity-50 ${
                saved 
                ? 'bg-emerald-500 text-white shadow-emerald-500/20' 
                : 'bg-indigo-500 text-white shadow-indigo-500/20 hover:bg-indigo-600 hover:-translate-y-1'
             }`}
           >
             {saving ? (
               <div className="w-5 h-5 border-4 border-white border-t-transparent rounded-full animate-spin" />
             ) : (
               <>
                 {saved ? 'Synchronized ✓' : 'Save Changes'}
               </>
             )}
           </button>
        </div>
      </div>
      
      {/* App Terminal Footer */}
      <div className="pt-8 pb-12 flex flex-col md:flex-row md:items-center justify-between border-t border-[var(--border-color)] opacity-70">
        <div className="space-y-1">
          <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-primary)]">Money Trackr v1.0.4 - Premium Core</p>
          <p className="text-[10px] font-bold text-[var(--text-muted)]">© {new Date().getFullYear()} Proprietary Financial Architecture. All results encrypted.</p>
        </div>
        <div className="flex gap-6 mt-4 md:mt-0">
           <a href="#" className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)] hover:text-indigo-500 transition-colors">Documentation</a>
           <a href="#" className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)] hover:text-indigo-500 transition-colors">Security Audit</a>
        </div>
      </div>
    </div>
  );
}
