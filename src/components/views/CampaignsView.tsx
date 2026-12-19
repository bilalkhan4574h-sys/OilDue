import React, { useState } from 'react';
import { MessageSquare, Plus, Users } from 'lucide-react';
import { Campaign, OilDueState, ReminderChannel } from '../../types';
import { navLabels, uiText } from '../../i18n';
import { formatDate, formatPkr, getTodayISO } from '../../utils/format';
import { Modal } from '../ui/Shared';

interface CampaignsViewProps {
  state: OilDueState;
  onCreateCampaign: (c: Omit<Campaign, 'id' | 'repliesCount'>) => void;
}

const AUDIENCE_COUNTS: Record<Campaign['audience'], { label: string; count: number }> = {
  all: { label: 'All Customers', count: 284 },
  due_soon: { label: 'Due Soon (Next 7 Days)', count: 46 },
  overdue: { label: 'Overdue Services', count: 38 },
  inactive_90: { label: 'Inactive 90+ Days', count: 92 },
  vip: { label: 'Repeat / VIP Customers', count: 64 },
};

export function CampaignsView({ state, onCreateCampaign }: CampaignsViewProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [channel, setChannel] = useState<ReminderChannel>('whatsapp');
  const [audience, setAudience] = useState<Campaign['audience']>('all');
  const [message, setMessage] = useState('');

  const lang = state.language;
  const estRecipients = AUDIENCE_COUNTS[audience].count;
  const estCost = estRecipients * (channel === 'whatsapp' ? 5 : 3);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    onCreateCampaign({
      title: title.trim(),
      channel,
      audience,
      message: message.trim(),
      recipientsCount: estRecipients,
      sentDate: getTodayISO(),
      status: 'sent',
      estimatedCostPkr: estCost,
    });
    setTitle('');
    setMessage('');
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] sm:text-2xl font-bold tracking-tight text-[#14213D]">
            {navLabels.campaigns[lang]}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Run seasonal offers for oil changes, AC checks, tuning, and detailing
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 h-10 px-4 rounded-[10px] bg-[#F28C28] hover:bg-[#DC7A19] text-white text-sm font-semibold transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{uiText.common.newCampaign[lang]}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {state.campaigns.map((cmp) => (
          <article
            key={cmp.id}
            className="bg-white rounded-[12px] shadow-card border border-slate-100 p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold capitalize text-slate-500">
                  <MessageSquare className="w-3.5 h-3.5 text-[#F28C28]" />
                  {cmp.channel}
                </span>
                <span
                  className={`text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${
                    cmp.status === 'sent'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-orange-50 text-[#C26A11]'
                  }`}
                >
                  {cmp.status}
                </span>
              </div>
              <h2 className="text-base font-semibold text-[#14213D] mt-3">{cmp.title}</h2>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">{cmp.message}</p>
            </div>

            <div className="pt-4 border-t border-slate-100 grid grid-cols-3 gap-2 text-xs">
              <div>
                <div className="text-slate-400">Recipients</div>
                <div className="font-semibold text-[#14213D] tabular-nums mt-0.5 flex items-center gap-1">
                  <Users className="w-3 h-3 text-slate-400" />
                  {cmp.recipientsCount}
                </div>
              </div>
              <div>
                <div className="text-slate-400">Replies</div>
                <div className="font-semibold text-[#14213D] tabular-nums mt-0.5">
                  {cmp.repliesCount}
                </div>
              </div>
              <div className="text-end">
                <div className="text-slate-400">Est. Cost</div>
                <div className="font-semibold text-[#14213D] tabular-nums mt-0.5">
                  {formatPkr(cmp.estimatedCostPkr)}
                </div>
              </div>
            </div>
            <div className="text-[11px] text-slate-400 tabular-nums">
              {AUDIENCE_COUNTS[cmp.audience].label} · {formatDate(cmp.sentDate, lang)}
            </div>
          </article>
        ))}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={uiText.common.newCampaign[lang]}
        subtitle="Send a promotional broadcast via WhatsApp or branded SMS"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
              Campaign Title
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Eid Complete Detailing Discount"
              className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm focus:border-[#F28C28] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Channel</label>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value as ReminderChannel)}
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm bg-white focus:border-[#F28C28] focus:outline-none"
              >
                <option value="whatsapp">WhatsApp Business (PKR 5/msg)</option>
                <option value="sms">Branded SMS (PKR 3/msg)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Audience</label>
              <select
                value={audience}
                onChange={(e) => setAudience(e.target.value as Campaign['audience'])}
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm bg-white focus:border-[#F28C28] focus:outline-none"
              >
                {Object.entries(AUDIENCE_COUNTS).map(([key, info]) => (
                  <option key={key} value={key}>
                    {info.label} ({info.count})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Message</label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your promotion in English, Urdu, or Roman Urdu..."
              className="w-full p-3 rounded-[9px] border border-slate-200 text-sm focus:border-[#F28C28] focus:outline-none resize-none"
            />
          </div>

          <div className="bg-[#F3F5F9] rounded-[10px] p-3.5 flex items-center justify-between text-xs">
            <span className="text-slate-600 tabular-nums">
              Estimated reach: <strong className="text-[#14213D]">{estRecipients} customers</strong>
            </span>
            <span className="text-slate-600 tabular-nums">
              Estimated cost: <strong className="text-[#14213D]">{formatPkr(estCost)}</strong>
            </span>
          </div>

          <div className="flex justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="h-10 px-4 rounded-[9px] text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              {uiText.common.cancel[lang]}
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-[9px] bg-[#F28C28] hover:bg-[#DC7A19] text-white text-sm font-semibold cursor-pointer"
            >
              Send Campaign
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
