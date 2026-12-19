import React, { useEffect, useMemo, useState } from 'react';
import { OilDueState, ServiceCategory, ServiceStatus } from '../../types';
import { AddServiceInput } from '../../store/useOilDueStore';
import { uiText } from '../../i18n';
import { addDaysISO, getTodayISO } from '../../utils/format';
import { Modal } from '../ui/Shared';

const CATEGORIES: ServiceCategory[] = [
  'Oil Change',
  'Engine Tuning',
  'Detailing',
  'Brake Service',
  'AC Service',
  'Wheel Alignment',
  'Battery & Electrical',
  'Transmission Fluid',
];

interface AddServiceModalProps {
  open: boolean;
  onClose: () => void;
  state: OilDueState;
  presetCustomerId?: string;
  presetVehicleId?: string;
  onSubmit: (input: AddServiceInput) => void;
}

export function AddServiceModal({
  open,
  onClose,
  state,
  presetCustomerId,
  presetVehicleId,
  onSubmit,
}: AddServiceModalProps) {
  const today = getTodayISO();
  const lang = state.language;

  const [customerId, setCustomerId] = useState(state.customers[0]?.id || '');
  const [vehicleId, setVehicleId] = useState('');
  const [service, setService] = useState<ServiceCategory>('Oil Change');
  const [oilOrParts, setOilOrParts] = useState('Shell Helix Ultra 5W-30 + Oil Filter');
  const [odometerKm, setOdometerKm] = useState('45000');
  const [nextDueKm, setNextDueKm] = useState('50000');
  const [dueDate, setDueDate] = useState(
    addDaysISO(today, state.settings.defaultOilIntervalMonths * 30)
  );
  const [costPkr, setCostPkr] = useState('12500');
  const [laborPkr, setLaborPkr] = useState('1500');
  const [status, setStatus] = useState<ServiceStatus>('done');
  const [staffId, setStaffId] = useState(state.staff[2]?.id || state.staff[0]?.id || '');
  const [notes, setNotes] = useState('');
  const [createInvoice, setCreateInvoice] = useState(true);

  const customerVehicles = useMemo(
    () => state.vehicles.filter((v) => v.customerId === customerId),
    [state.vehicles, customerId]
  );

  useEffect(() => {
    if (!open) return;
    const targetCust = presetCustomerId || state.customers[0]?.id || '';
    setCustomerId(targetCust);
    const matchingVehs = state.vehicles.filter((v) => v.customerId === targetCust);
    const targetVeh =
      (presetVehicleId && matchingVehs.find((v) => v.id === presetVehicleId)) || matchingVehs[0];
    if (targetVeh) {
      setVehicleId(targetVeh.id);
      setOdometerKm(String(targetVeh.odometerKm));
      setNextDueKm(String(targetVeh.odometerKm + state.settings.defaultOilIntervalKm));
    } else {
      setVehicleId('');
    }
    setDueDate(addDaysISO(today, state.settings.defaultOilIntervalMonths * 30));
    setNotes('');
  }, [open, presetCustomerId, presetVehicleId, state.customers, state.vehicles, state.settings, today]);

  const handleCustomerChange = (nextId: string) => {
    setCustomerId(nextId);
    const vehs = state.vehicles.filter((v) => v.customerId === nextId);
    if (vehs[0]) {
      setVehicleId(vehs[0].id);
      setOdometerKm(String(vehs[0].odometerKm));
      setNextDueKm(String(vehs[0].odometerKm + state.settings.defaultOilIntervalKm));
    } else {
      setVehicleId('');
    }
  };

  const handleVehicleChange = (nextVehId: string) => {
    setVehicleId(nextVehId);
    const veh = state.vehicles.find((v) => v.id === nextVehId);
    if (veh) {
      setOdometerKm(String(veh.odometerKm));
      setNextDueKm(String(veh.odometerKm + state.settings.defaultOilIntervalKm));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId || !vehicleId) return;
    onSubmit({
      customerId,
      vehicleId,
      service,
      oilOrParts: oilOrParts.trim(),
      serviceDate: today,
      dueDate,
      odometerKm: Math.max(0, Number(odometerKm) || 0),
      nextDueKm: Math.max(0, Number(nextDueKm) || 0),
      costPkr: Math.max(0, Number(costPkr) || 0),
      laborPkr: Math.max(0, Number(laborPkr) || 0),
      status,
      staffId,
      notes: notes.trim() || undefined,
      createInvoice,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={uiText.addService[lang]}
      subtitle="Log a workshop service, update next due km, and optionally generate an invoice"
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Customer</label>
            <select
              required
              value={customerId}
              onChange={(e) => handleCustomerChange(e.target.value)}
              className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm bg-white focus:border-[#F28C28] focus:outline-none"
            >
              {state.customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.phone})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Vehicle</label>
            <select
              required
              value={vehicleId}
              onChange={(e) => handleVehicleChange(e.target.value)}
              className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm bg-white focus:border-[#F28C28] focus:outline-none"
            >
              {customerVehicles.length === 0 ? (
                <option value="">No vehicle registered</option>
              ) : null}
              {customerVehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.make} {v.model} ({v.plate})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Service Type</label>
            <select
              value={service}
              onChange={(e) => setService(e.target.value as ServiceCategory)}
              className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm bg-white focus:border-[#F28C28] focus:outline-none"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Technician</label>
            <select
              value={staffId}
              onChange={(e) => setStaffId(e.target.value)}
              className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm bg-white focus:border-[#F28C28] focus:outline-none"
            >
              {state.staff.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.role})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
            Oil Grade / Parts Used
          </label>
          <input
            value={oilOrParts}
            onChange={(e) => setOilOrParts(e.target.value)}
            placeholder="e.g. Liqui Moly 0W-20 + Genuine Oil & Air Filter"
            className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm focus:border-[#F28C28] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
              Odometer (km)
            </label>
            <input
              type="number"
              value={odometerKm}
              onChange={(e) => setOdometerKm(e.target.value)}
              className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm tabular-nums focus:border-[#F28C28] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
              Next Due (km)
            </label>
            <input
              type="number"
              value={nextDueKm}
              onChange={(e) => setNextDueKm(e.target.value)}
              className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm tabular-nums focus:border-[#F28C28] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
              Oil/Parts (PKR)
            </label>
            <input
              type="number"
              value={costPkr}
              onChange={(e) => setCostPkr(e.target.value)}
              className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm tabular-nums focus:border-[#F28C28] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Labor (PKR)</label>
            <input
              type="number"
              value={laborPkr}
              onChange={(e) => setLaborPkr(e.target.value)}
              className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm tabular-nums focus:border-[#F28C28] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
              Next Due Date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm tabular-nums focus:border-[#F28C28] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ServiceStatus)}
              className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm bg-white focus:border-[#F28C28] focus:outline-none"
            >
              <option value="done">Done (Completed Today)</option>
              <option value="due_soon">Due Soon (Reminder Scheduled)</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
            Notes (optional)
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Inspection notes, brake pad wear, upcoming recommendations..."
            className="w-full p-3 rounded-[9px] border border-slate-200 text-sm focus:border-[#F28C28] focus:outline-none resize-none"
          />
        </div>

        <label className="flex items-center gap-2.5 text-sm text-[#14213D] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={createInvoice}
            onChange={(e) => setCreateInvoice(e.target.checked)}
            className="w-4 h-4 accent-[#F28C28] rounded"
          />
          <span>Automatically create PKR invoice for this service</span>
        </label>

        <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-[9px] text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            {uiText.common.cancel[lang]}
          </button>
          <button
            type="submit"
            disabled={!customerId || !vehicleId}
            className="h-10 px-5 rounded-[9px] bg-[#F28C28] hover:bg-[#DC7A19] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
          >
            {uiText.common.save[lang]}
          </button>
        </div>
      </form>
    </Modal>
  );
}
