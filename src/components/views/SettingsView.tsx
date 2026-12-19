import React, { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { Language, OilDueState, ShopSettings } from '../../types';
import { navLabels, uiText } from '../../i18n';

interface SettingsViewProps {
  state: OilDueState;
  onUpdateSettings: (patch: Partial<ShopSettings>) => void;
  onLanguageChange: (lang: Language) => void;
  onResetDemo: () => void;
  onToast: (msg: string) => void;
}

export function SettingsView({
  state,
  onUpdateSettings,
  onLanguageChange,
  onResetDemo,
  onToast,
}: SettingsViewProps) {
  const [form, setForm] = useState<ShopSettings>(state.settings);
  const lang = state.language;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(form);
    onLanguageChange(form.defaultLanguage);
    onToast('Workshop settings saved.');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-[22px] sm:text-2xl font-bold tracking-tight text-[#14213D]">
          {navLabels.settings[lang]}
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Shop profile, default service intervals, WhatsApp/SMS sender, and billing preferences
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <section className="bg-white rounded-[12px] shadow-card border border-slate-100 p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#14213D]">Workshop Profile</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Shop Name</label>
              <input
                value={form.shopName}
                onChange={(e) => setForm({ ...form, shopName: e.target.value })}
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm focus:border-[#F28C28] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">City</label>
              <input
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm focus:border-[#F28C28] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Address</label>
              <input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm focus:border-[#F28C28] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm font-mono focus:border-[#F28C28] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
                Opening Hours
              </label>
              <input
                value={form.openingHours}
                onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm focus:border-[#F28C28] focus:outline-none"
              />
            </div>
          </div>
        </section>

        <section className="bg-white rounded-[12px] shadow-card border border-slate-100 p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#14213D]">Reminders & Messaging</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
                WhatsApp Business Number
              </label>
              <input
                value={form.whatsappSender}
                onChange={(e) => setForm({ ...form, whatsappSender: e.target.value })}
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm font-mono focus:border-[#F28C28] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
                SMS Sender Mask
              </label>
              <input
                value={form.smsMask}
                onChange={(e) => setForm({ ...form, smsMask: e.target.value.toUpperCase() })}
                maxLength={11}
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm font-mono uppercase focus:border-[#F28C28] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
                Default Oil Interval (km)
              </label>
              <input
                type="number"
                value={form.defaultOilIntervalKm}
                onChange={(e) =>
                  setForm({ ...form, defaultOilIntervalKm: Number(e.target.value) || 5000 })
                }
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm tabular-nums focus:border-[#F28C28] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
                Default Interval (months)
              </label>
              <input
                type="number"
                value={form.defaultOilIntervalMonths}
                onChange={(e) =>
                  setForm({ ...form, defaultOilIntervalMonths: Number(e.target.value) || 3 })
                }
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm tabular-nums focus:border-[#F28C28] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
                Default Language
              </label>
              <select
                value={form.defaultLanguage}
                onChange={(e) =>
                  setForm({ ...form, defaultLanguage: e.target.value as Language })
                }
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm bg-white"
              >
                <option value="en">English</option>
                <option value="ur">Urdu (اردو)</option>
                <option value="ru">Roman Urdu</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
                Invoice Prefix
              </label>
              <input
                value={form.invoicePrefix}
                onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value.toUpperCase() })}
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm font-mono uppercase"
              />
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-[10px] border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-sm font-medium cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Sample Data</span>
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 h-10 px-5 rounded-[10px] bg-[#F28C28] hover:bg-[#DC7A19] text-white text-sm font-semibold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{uiText.common.save[lang]}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
