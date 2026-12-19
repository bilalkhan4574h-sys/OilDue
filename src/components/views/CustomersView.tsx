import React, { useMemo, useState } from 'react';
import { Car, Plus, Phone, MapPin, Wrench } from 'lucide-react';
import { Customer, Language, OilDueState, ServiceRecord } from '../../types';
import { categoryLabels, navLabels, uiText } from '../../i18n';
import { formatDate, formatPkr } from '../../utils/format';
import { Avatar, Modal, PlateTag, StatusChip } from '../ui/Shared';

interface CustomersViewProps {
  state: OilDueState;
  searchQuery: string;
  selectedCustomerId: string | null;
  onSelectCustomer: (id: string | null) => void;
  onAddCustomer: (c: Omit<Customer, 'id' | 'createdAt'>) => void;
  onOpenAddServiceForCustomer: (customerId: string, vehicleId?: string) => void;
  onSendReminder: (service: ServiceRecord) => void;
}

export function CustomersView({
  state,
  searchQuery,
  selectedCustomerId,
  onSelectCustomer,
  onAddCustomer,
  onOpenAddServiceForCustomer,
  onSendReminder,
}: CustomersViewProps) {
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState(state.settings.city);
  const [area, setArea] = useState('');
  const [prefLang, setPrefLang] = useState<Language>('en');
  const [notes, setNotes] = useState('');

  const lang = state.language;

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const qDigits = q.replace(/\D/g, '');
    return state.customers.filter((c) => {
      if (!q) return true;
      const vehs = state.vehicles.filter((v) => v.customerId === c.id);
      return (
        c.name.toLowerCase().includes(q) ||
        c.area.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        (qDigits && c.phone.replace(/\D/g, '').includes(qDigits)) ||
        vehs.some((v) => v.plate.toLowerCase().includes(q))
      );
    });
  }, [state.customers, state.vehicles, searchQuery]);

  const selectedCustomer = state.customers.find((c) => c.id === selectedCustomerId) || null;
  const selectedVehicles = selectedCustomer
    ? state.vehicles.filter((v) => v.customerId === selectedCustomer.id)
    : [];
  const selectedServices = selectedCustomer
    ? state.services
        .filter((s) => s.customerId === selectedCustomer.id)
        .sort((a, b) => b.serviceDate.localeCompare(a.serviceDate))
    : [];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    onAddCustomer({
      name: name.trim(),
      phone: phone.trim(),
      city: city.trim() || 'Lahore',
      area: area.trim() || 'Main Boulevard',
      preferredLanguage: prefLang,
      notes: notes.trim() || undefined,
    });
    setName('');
    setPhone('');
    setArea('');
    setNotes('');
    setAddOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] sm:text-2xl font-bold tracking-tight text-[#14213D]">
            {navLabels.customers[lang]}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5 tabular-nums">
            {state.customers.length} registered customers · {state.vehicles.length} vehicles
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-[10px] bg-[#14213D] hover:bg-[#1D2E52] text-white text-sm font-semibold transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{uiText.common.addCustomer[lang]}</span>
        </button>
      </div>

      <section className="bg-white rounded-[12px] shadow-card border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse min-w-[720px]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-slate-100 text-[12px] font-semibold text-slate-500">
                <th className="py-3 px-5 text-start">{uiText.table.customer[lang]}</th>
                <th className="py-3 px-4 text-start">{uiText.table.phone[lang]}</th>
                <th className="py-3 px-4 text-start">{uiText.table.city[lang]}</th>
                <th className="py-3 px-4 text-start">{navLabels.vehicles[lang]}</th>
                <th className="py-3 px-4 text-end">Total Spend</th>
                <th className="py-3 px-5 text-end">{uiText.table.action[lang]}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((cust) => {
                const vehs = state.vehicles.filter((v) => v.customerId === cust.id);
                const totalSpend = state.services
                  .filter((s) => s.customerId === cust.id)
                  .reduce((sum, s) => sum + s.costPkr + s.laborPkr, 0);

                return (
                  <tr
                    key={cust.id}
                    onClick={() => onSelectCustomer(cust.id)}
                    className="hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <Avatar name={cust.name} size="sm" />
                        <div>
                          <div className="text-sm font-semibold text-[#14213D]">{cust.name}</div>
                          <div className="text-xs text-slate-500">
                            Since {formatDate(cust.createdAt, lang)} ·{' '}
                            {cust.preferredLanguage === 'ur'
                              ? 'Urdu'
                              : cust.preferredLanguage === 'ru'
                                ? 'Roman Urdu'
                                : 'English'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-sm font-mono tabular-nums text-[#14213D]">
                      {cust.phone}
                    </td>
                    <td className="py-3.5 px-4 text-sm text-slate-600">
                      {cust.area}, {cust.city}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1.5">
                        {vehs.map((v) => (
                          <PlateTag key={v.id} plate={v.plate} />
                        ))}
                        {vehs.length === 0 ? (
                          <span className="text-xs text-slate-400">No vehicle</span>
                        ) : null}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-end text-sm font-semibold text-[#14213D] tabular-nums">
                      {formatPkr(totalSpend)}
                    </td>
                    <td
                      className="py-3.5 px-5 text-end"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenAddServiceForCustomer(cust.id, vehs[0]?.id)}
                        className="text-xs font-semibold text-[#F28C28] hover:text-[#DC7A19] transition-colors cursor-pointer"
                      >
                        + {uiText.addService[lang]}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Customer Profile Modal */}
      <Modal
        open={Boolean(selectedCustomer)}
        onClose={() => onSelectCustomer(null)}
        title={selectedCustomer?.name || ''}
        subtitle={
          selectedCustomer ? `${selectedCustomer.area}, ${selectedCustomer.city}` : undefined
        }
        maxWidth="max-w-2xl"
      >
        {selectedCustomer ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <Avatar name={selectedCustomer.name} size="lg" />
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-[#14213D] font-mono tabular-nums">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {selectedCustomer.phone}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {selectedCustomer.area}, {selectedCustomer.city}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const id = selectedCustomer.id;
                  onSelectCustomer(null);
                  onOpenAddServiceForCustomer(id, selectedVehicles[0]?.id);
                }}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[9px] bg-[#F28C28] hover:bg-[#DC7A19] text-white text-xs font-semibold cursor-pointer"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>{uiText.addService[lang]}</span>
              </button>
            </div>

            {selectedCustomer.notes ? (
              <div className="text-xs text-slate-600 bg-[#F3F5F9] rounded-[10px] p-3">
                <span className="font-semibold text-[#14213D]">Shop Note:</span>{' '}
                {selectedCustomer.notes}
              </div>
            ) : null}

            <div>
              <h3 className="text-sm font-semibold text-[#14213D] mb-2.5 flex items-center gap-2">
                <Car className="w-4 h-4 text-[#F28C28]" />
                <span>Registered Vehicles ({selectedVehicles.length})</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedVehicles.map((v) => (
                  <div
                    key={v.id}
                    className="p-3.5 rounded-[10px] border border-slate-200/80 bg-[#F8FAFC]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#14213D]">
                        {v.make} {v.model}
                      </span>
                      <PlateTag plate={v.plate} />
                    </div>
                    <div className="text-xs text-slate-500 mt-1.5 tabular-nums">
                      {v.year} · {v.odometerKm.toLocaleString()} km · Next due{' '}
                      {formatDate(v.nextDueDate, lang)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#14213D] mb-2.5">
                Service History ({selectedServices.length})
              </h3>
              <div className="divide-y divide-slate-100 border border-slate-100 rounded-[10px] overflow-hidden">
                {selectedServices.map((srv) => (
                  <div
                    key={srv.id}
                    className="px-4 py-3 flex items-center justify-between gap-3 bg-white"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#14213D]">
                        {categoryLabels[srv.service][lang]}{' '}
                        <span className="text-xs font-normal text-slate-400">· {srv.jobNo}</span>
                      </div>
                      <div className="text-xs text-slate-500 tabular-nums mt-0.5">
                        {formatDate(srv.serviceDate, lang)} ·{' '}
                        {formatPkr(srv.costPkr + srv.laborPkr)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusChip status={srv.status} lang={lang} />
                      {srv.status !== 'done' ? (
                        <button
                          type="button"
                          onClick={() => onSendReminder(srv)}
                          className="text-xs font-semibold text-[#F28C28] hover:underline cursor-pointer"
                        >
                          Remind
                        </button>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Add Customer Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title={uiText.common.addCustomer[lang]}
        subtitle="Create a customer profile for WhatsApp/SMS reminders"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Full Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Waqas Raza"
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm focus:border-[#F28C28] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
                WhatsApp / Phone
              </label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0300-1234567"
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm font-mono focus:border-[#F28C28] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">City</label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm focus:border-[#F28C28] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Area</label>
              <input
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g. DHA Phase 6"
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm focus:border-[#F28C28] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
              Preferred Reminder Language
            </label>
            <select
              value={prefLang}
              onChange={(e) => setPrefLang(e.target.value as Language)}
              className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm bg-white focus:border-[#F28C28] focus:outline-none"
            >
              <option value="en">English</option>
              <option value="ru">Roman Urdu</option>
              <option value="ur">Urdu (اردو)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
              Notes (optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Oil preference, best time to call..."
              className="w-full p-3 rounded-[9px] border border-slate-200 text-sm focus:border-[#F28C28] focus:outline-none resize-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="h-10 px-4 rounded-[9px] text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              {uiText.common.cancel[lang]}
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-[9px] bg-[#F28C28] hover:bg-[#DC7A19] text-white text-sm font-semibold cursor-pointer"
            >
              {uiText.common.save[lang]}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
