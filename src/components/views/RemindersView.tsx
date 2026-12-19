import React, { useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { Language, OilDueState, ServiceRecord } from '../../types';
import { navLabels, uiText } from '../../i18n';
import { formatDateTimeShort } from '../../utils/format';
import { PlateTag, StatusChip } from '../ui/Shared';

interface RemindersViewProps {
  state: OilDueState;
  onToggleRule: (ruleId: string) => void;
  onUpdateTemplate: (templateId: string, lang: Language, body: string) => void;
  onSendReminder: (service: ServiceRecord) => void;
  onBulkToast: (msg: string) => void;
}

export function RemindersView({
  state,
  onToggleRule,
  onUpdateTemplate,
  onSendReminder,
  onBulkToast,
}: RemindersViewProps) {
  const [tplLang, setTplLang] = useState<Language>(state.language);
  const lang = state.language;

  const dueQueue = state.services.filter((s) => s.status !== 'done');

  const handleBulkSend = () => {
    const unsent = dueQueue.filter((s) => s.reminderSentCount === 0);
    if (unsent.length === 0) {
      onBulkToast('All upcoming services have already received a reminder.');
      return;
    }
    onBulkToast(`Queued ${unsent.length} WhatsApp/SMS reminders for delivery.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] sm:text-2xl font-bold tracking-tight text-[#14213D]">
            {navLabels.reminders[lang]}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Automated WhatsApp and SMS service reminders in English, Urdu, and Roman Urdu
          </p>
        </div>
        <button
          type="button"
          onClick={handleBulkSend}
          className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-[10px] bg-[#F28C28] hover:bg-[#DC7A19] text-white text-sm font-semibold transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Send className="w-4 h-4" />
          <span>Send All Pending</span>
        </button>
      </div>

      {/* Automation Rules + Queue */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <section className="bg-white rounded-[12px] shadow-card border border-slate-100 p-5">
          <h2 className="text-base font-semibold text-[#14213D] mb-1">Automation Schedule</h2>
          <p className="text-xs text-slate-500 mb-4">
            Toggle automatic messages sent based on each vehicle's due date
          </p>
          <div className="divide-y divide-slate-100">
            {state.reminderRules.map((rule) => (
              <div key={rule.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#14213D]">
                    {lang === 'ur' ? rule.labelUr : lang === 'ru' ? rule.labelRu : rule.label}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 capitalize">
                    Channel: {rule.channel} ·{' '}
                    {rule.offsetDays < 0
                      ? `${Math.abs(rule.offsetDays)} days before`
                      : rule.offsetDays === 0
                        ? 'Same day'
                        : `${rule.offsetDays} days after`}
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={rule.enabled}
                  onClick={() => onToggleRule(rule.id)}
                  className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
                    rule.enabled ? 'bg-[#F28C28]' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      rule.enabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-[12px] shadow-card border border-slate-100 p-5">
          <h2 className="text-base font-semibold text-[#14213D] mb-1">
            Due Queue ({dueQueue.length})
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Send personalized one-tap reminders directly from the queue
          </p>
          <div className="divide-y divide-slate-100 max-h-[280px] overflow-y-auto pe-1">
            {dueQueue.map((srv) => {
              const cust = state.customers.find((c) => c.id === srv.customerId);
              const veh = state.vehicles.find((v) => v.id === srv.vehicleId);
              return (
                <div key={srv.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#14213D] truncate">
                        {cust?.name}
                      </span>
                      <PlateTag plate={veh?.plate || ''} />
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <StatusChip status={srv.status} lang={lang} />
                      <span className="text-xs text-slate-400 tabular-nums">
                        {srv.reminderSentCount} sent
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSendReminder(srv)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[#14213D] hover:bg-[#1D2E52] text-white text-xs font-semibold shrink-0 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{uiText.sendReminder[lang]}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Message Templates Editor */}
      <section className="bg-white rounded-[12px] shadow-card border border-slate-100 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-semibold text-[#14213D]">Message Templates</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Variables: {'{name}'}, {'{car}'}, {'{plate}'}, {'{service}'}, {'{date}'},{' '}
              {'{nextKm}'}, {'{shop}'}
            </p>
          </div>
          <div className="inline-flex items-center bg-[#F3F5F9] p-1 rounded-[9px] self-start sm:self-auto">
            {(
              [
                { code: 'en', label: 'English' },
                { code: 'ur', label: 'اردو' },
                { code: 'ru', label: 'Roman Urdu' },
              ] as { code: Language; label: string }[]
            ).map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setTplLang(opt.code)}
                className={`px-3 py-1 text-xs font-semibold rounded-[6px] transition-colors cursor-pointer whitespace-nowrap ${
                  tplLang === opt.code
                    ? 'bg-white text-[#14213D] shadow-sm'
                    : 'text-slate-500 hover:text-[#14213D]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {state.reminderTemplates.map((tpl) => (
            <div key={tpl.id} className="space-y-1.5">
              <label className="text-xs font-semibold text-[#14213D]">{tpl.name}</label>
              <textarea
                dir={tplLang === 'ur' ? 'rtl' : 'ltr'}
                rows={4}
                value={tpl.body[tplLang]}
                onChange={(e) => onUpdateTemplate(tpl.id, tplLang, e.target.value)}
                className="w-full p-3 rounded-[10px] border border-slate-200 text-xs leading-relaxed text-[#14213D] focus:border-[#F28C28] focus:outline-none resize-none"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Sent History Log */}
      <section className="bg-white rounded-[12px] shadow-card border border-slate-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-[#14213D]">Sent Log</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {state.reminderLogs.map((log) => {
            const cust = state.customers.find((c) => c.id === log.customerId);
            const veh = state.vehicles.find((v) => v.id === log.vehicleId);
            return (
              <div key={log.id} className="px-5 py-3.5 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    className={`mt-0.5 w-8 h-8 rounded-[8px] flex items-center justify-center shrink-0 ${
                      log.channel === 'whatsapp'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-sky-50 text-sky-700'
                    }`}
                  >
                    <MessageSquare className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-[#14213D]">{cust?.name}</span>
                      <PlateTag plate={veh?.plate || ''} />
                      <span className="text-xs text-slate-400 capitalize">
                        {log.channel} · {log.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{log.message}</p>
                  </div>
                </div>
                <span className="text-xs text-slate-400 tabular-nums whitespace-nowrap shrink-0">
                  {formatDateTimeShort(log.sentAt)}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
