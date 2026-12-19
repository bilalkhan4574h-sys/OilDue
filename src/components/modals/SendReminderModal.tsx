import React, { useEffect, useState } from 'react';
import { CheckCheck, MessageSquare, Send } from 'lucide-react';
import { Language, OilDueState, ReminderChannel, ServiceRecord } from '../../types';
import { interpolateTemplate, uiText } from '../../i18n';
import { formatDate } from '../../utils/format';
import { Modal, PlateTag } from '../ui/Shared';

interface SendReminderModalProps {
  service: ServiceRecord | null;
  state: OilDueState;
  onClose: () => void;
  onConfirmSend: (payload: {
    serviceId: string;
    channel: ReminderChannel;
    language: Language;
    message: string;
  }) => void;
}

export function SendReminderModal({
  service,
  state,
  onClose,
  onConfirmSend,
}: SendReminderModalProps) {
  const customer = service ? state.customers.find((c) => c.id === service.customerId) : null;
  const vehicle = service ? state.vehicles.find((v) => v.id === service.vehicleId) : null;

  const [channel, setChannel] = useState<ReminderChannel>('whatsapp');
  const [msgLang, setMsgLang] = useState<Language>(state.language);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!service || !customer || !vehicle) return;
    const initialLang = customer.preferredLanguage || state.language;
    setMsgLang(initialLang);
    const tplType =
      service.status === 'overdue'
        ? 'overdue'
        : service.status === 'done'
          ? 'completed'
          : 'due_soon';
    const tpl = state.reminderTemplates.find((t) => t.type === tplType);
    const raw = tpl?.body[initialLang] || '';
    setMessage(
      interpolateTemplate(raw, {
        name: customer.name.split(' ')[0],
        car: `${vehicle.make} ${vehicle.model}`,
        plate: vehicle.plate,
        service: service.service,
        date: formatDate(service.dueDate, initialLang),
        nextKm: service.nextDueKm.toLocaleString(),
        shop: state.settings.shopName,
      })
    );
  }, [service, customer, vehicle, state.language, state.reminderTemplates, state.settings.shopName]);

  const applyTemplateLanguage = (nextLang: Language) => {
    setMsgLang(nextLang);
    if (!service || !customer || !vehicle) return;
    const tplType =
      service.status === 'overdue'
        ? 'overdue'
        : service.status === 'done'
          ? 'completed'
          : 'due_soon';
    const tpl = state.reminderTemplates.find((t) => t.type === tplType);
    const raw = tpl?.body[nextLang] || '';
    setMessage(
      interpolateTemplate(raw, {
        name: customer.name.split(' ')[0],
        car: `${vehicle.make} ${vehicle.model}`,
        plate: vehicle.plate,
        service: service.service,
        date: formatDate(service.dueDate, nextLang),
        nextKm: service.nextDueKm.toLocaleString(),
        shop: state.settings.shopName,
      })
    );
  };

  const handleSend = () => {
    if (!service || !message.trim()) return;
    onConfirmSend({
      serviceId: service.id,
      channel,
      language: msgLang,
      message: message.trim(),
    });
    onClose();
  };

  return (
    <Modal
      open={Boolean(service)}
      onClose={onClose}
      title={uiText.sendReminder[state.language]}
      subtitle={
        customer && vehicle
          ? `${customer.name} · ${customer.phone} · ${vehicle.make} ${vehicle.model}`
          : undefined
      }
      maxWidth="max-w-lg"
    >
      {service && customer && vehicle ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center bg-[#F3F5F9] p-1 rounded-[9px]">
              <button
                type="button"
                onClick={() => setChannel('whatsapp')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-[6px] transition-colors cursor-pointer ${
                  channel === 'whatsapp'
                    ? 'bg-white text-emerald-700 shadow-sm'
                    : 'text-slate-500 hover:text-[#14213D]'
                }`}
              >
                WhatsApp
              </button>
              <button
                type="button"
                onClick={() => setChannel('sms')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-[6px] transition-colors cursor-pointer ${
                  channel === 'sms'
                    ? 'bg-white text-sky-700 shadow-sm'
                    : 'text-slate-500 hover:text-[#14213D]'
                }`}
              >
                SMS ({state.settings.smsMask})
              </button>
            </div>

            <div className="inline-flex items-center bg-[#F3F5F9] p-1 rounded-[9px]">
              {(
                [
                  { code: 'en', label: 'EN' },
                  { code: 'ur', label: 'اردو' },
                  { code: 'ru', label: 'Roman' },
                ] as { code: Language; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => applyTemplateLanguage(opt.code)}
                  className={`px-2.5 py-1.5 text-xs font-semibold rounded-[6px] transition-colors cursor-pointer ${
                    msgLang === opt.code
                      ? 'bg-white text-[#14213D] shadow-sm'
                      : 'text-slate-500 hover:text-[#14213D]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 bg-[#F8FAFC] px-3 py-2 rounded-[9px] border border-slate-100">
            <span>
              {vehicle.make} {vehicle.model}
            </span>
            <PlateTag plate={vehicle.plate} />
          </div>

          {/* Realistic Chat Preview */}
          <div
            className={`rounded-[12px] p-4 border ${
              channel === 'whatsapp'
                ? 'bg-[#EFEAE2] border-[#E0D7C8]'
                : 'bg-[#F3F5F9] border-slate-200'
            }`}
          >
            <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-600 mb-2">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>
                {channel === 'whatsapp'
                  ? `WhatsApp preview · From ${state.settings.whatsappSender}`
                  : `SMS preview · Sender ID: ${state.settings.smsMask}`}
              </span>
            </div>
            <div
              dir={msgLang === 'ur' ? 'rtl' : 'ltr'}
              className={`rounded-[10px] px-3.5 py-2.5 text-xs leading-relaxed text-[#14213D] shadow-sm ${
                channel === 'whatsapp' ? 'bg-[#D9FDD3]' : 'bg-white'
              }`}
            >
              {message}
              <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-slate-500">
                <span>Now</span>
                {channel === 'whatsapp' ? (
                  <CheckCheck className="w-3.5 h-3.5 text-sky-600" />
                ) : null}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
              Customize Message
            </label>
            <textarea
              dir={msgLang === 'ur' ? 'rtl' : 'ltr'}
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full p-3 rounded-[9px] border border-slate-200 text-sm focus:border-[#F28C28] focus:outline-none resize-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-[9px] text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              {uiText.common.cancel[state.language]}
            </button>
            <button
              type="button"
              onClick={handleSend}
              className={`inline-flex items-center gap-1.5 h-10 px-5 rounded-[9px] text-white text-sm font-semibold cursor-pointer ${
                channel === 'whatsapp'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-[#F28C28] hover:bg-[#DC7A19]'
              }`}
            >
              <Send className="w-4 h-4" />
              <span>Send via {channel === 'whatsapp' ? 'WhatsApp' : 'SMS'}</span>
            </button>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
