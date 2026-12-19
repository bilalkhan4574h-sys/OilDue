import React, { useMemo, useState } from 'react';
import { Plus, Wrench } from 'lucide-react';
import { OilDueState, Vehicle } from '../../types';
import { navLabels, uiText } from '../../i18n';
import { addDaysISO, diffDaysFromToday, formatDate, getTodayISO } from '../../utils/format';
import { Modal, PlateTag, StatusChip } from '../ui/Shared';

interface VehiclesViewProps {
  state: OilDueState;
  searchQuery: string;
  onAddVehicle: (v: Omit<Vehicle, 'id'>) => void;
  onLogService: (customerId: string, vehicleId: string) => void;
}

export function VehiclesView({
  state,
  searchQuery,
  onAddVehicle,
  onLogService,
}: VehiclesViewProps) {
  const [addOpen, setAddOpen] = useState(false);
  const [customerId, setCustomerId] = useState(state.customers[0]?.id || '');
  const [make, setMake] = useState('Toyota');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('2022');
  const [plate, setPlate] = useState('');
  const [odometerKm, setOdometerKm] = useState('25000');
  const [oilSpec, setOilSpec] = useState('5W-30 Synthetic');
  const [fuelType, setFuelType] = useState<Vehicle['fuelType']>('Petrol');

  const lang = state.language;

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const qDigits = q.replace(/\D/g, '');
    return state.vehicles.filter((v) => {
      if (!q) return true;
      const cust = state.customers.find((c) => c.id === v.customerId);
      return (
        v.plate.toLowerCase().includes(q) ||
        `${v.make} ${v.model}`.toLowerCase().includes(q) ||
        (cust && cust.name.toLowerCase().includes(q)) ||
        (cust && qDigits && cust.phone.replace(/\D/g, '').includes(qDigits))
      );
    });
  }, [state.vehicles, state.customers, searchQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId || !model.trim() || !plate.trim()) return;
    const odo = Math.max(0, Number(odometerKm) || 0);
    onAddVehicle({
      customerId,
      make: make.trim(),
      model: model.trim(),
      year: Number(year) || 2022,
      plate: plate.trim().toUpperCase(),
      color: 'White',
      fuelType,
      odometerKm: odo,
      nextDueKm: odo + state.settings.defaultOilIntervalKm,
      nextDueDate: addDaysISO(getTodayISO(), state.settings.defaultOilIntervalMonths * 30),
      oilSpec: oilSpec.trim(),
    });
    setModel('');
    setPlate('');
    setAddOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] sm:text-2xl font-bold tracking-tight text-[#14213D]">
            {navLabels.vehicles[lang]}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5 tabular-nums">
            {state.vehicles.length} vehicles tracked for oil & periodic service intervals
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-[10px] bg-[#14213D] hover:bg-[#1D2E52] text-white text-sm font-semibold transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{uiText.common.addVehicle[lang]}</span>
        </button>
      </div>

      <section className="bg-white rounded-[12px] shadow-card border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse min-w-[760px]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-slate-100 text-[12px] font-semibold text-slate-500">
                <th className="py-3 px-5 text-start">{uiText.table.plate[lang]}</th>
                <th className="py-3 px-4 text-start">{uiText.table.car[lang]}</th>
                <th className="py-3 px-4 text-start">{uiText.table.customer[lang]}</th>
                <th className="py-3 px-4 text-start">{uiText.table.odometer[lang]}</th>
                <th className="py-3 px-4 text-start">Next Service Due</th>
                <th className="py-3 px-4 text-start">{uiText.table.status[lang]}</th>
                <th className="py-3 px-5 text-end">{uiText.table.action[lang]}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((veh) => {
                const owner = state.customers.find((c) => c.id === veh.customerId);
                const d = diffDaysFromToday(veh.nextDueDate);
                const health = d < 0 ? 'overdue' : d <= 7 ? 'due_soon' : 'done';
                return (
                  <tr key={veh.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-3.5 px-5">
                      <PlateTag plate={veh.plate} />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-sm font-semibold text-[#14213D]">
                        {veh.make} {veh.model}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {veh.year} · {veh.fuelType} · {veh.oilSpec || 'Standard oil'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-sm font-medium text-[#14213D]">
                        {owner?.name || '—'}
                      </div>
                      <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                        {owner?.phone}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-sm font-mono tabular-nums text-[#14213D]">
                      {veh.odometerKm.toLocaleString()} km
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-sm text-[#14213D] tabular-nums">
                        {formatDate(veh.nextDueDate, lang)}
                      </div>
                      <div className="text-xs text-slate-500 tabular-nums mt-0.5">
                        or {veh.nextDueKm.toLocaleString()} km
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusChip status={health} lang={lang} />
                    </td>
                    <td className="py-3.5 px-5 text-end">
                      <button
                        type="button"
                        onClick={() => onLogService(veh.customerId, veh.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[#14213D]/6 hover:bg-[#F28C28] text-[#14213D] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        <span>Log Service</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title={uiText.common.addVehicle[lang]}
        subtitle="Register a car with odometer reading and oil specification"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Owner</label>
            <select
              required
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm bg-white focus:border-[#F28C28] focus:outline-none"
            >
              {state.customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.phone})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Make</label>
              <select
                value={make}
                onChange={(e) => setMake(e.target.value)}
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm bg-white focus:border-[#F28C28] focus:outline-none"
              >
                {['Toyota', 'Honda', 'Suzuki', 'Kia', 'Hyundai', 'Changan', 'MG', 'Haval', 'Daihatsu'].map(
                  (m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  )
                )}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Model</label>
              <input
                required
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="e.g. Corolla Grande 1.8"
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm focus:border-[#F28C28] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
                Number Plate
              </label>
              <input
                required
                value={plate}
                onChange={(e) => setPlate(e.target.value)}
                placeholder="e.g. LEH-5120"
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm font-mono uppercase focus:border-[#F28C28] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Year</label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                min={1990}
                max={2027}
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm tabular-nums focus:border-[#F28C28] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
                Current Odometer (km)
              </label>
              <input
                type="number"
                value={odometerKm}
                onChange={(e) => setOdometerKm(e.target.value)}
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm tabular-nums focus:border-[#F28C28] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Fuel Type</label>
              <select
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value as Vehicle['fuelType'])}
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm bg-white focus:border-[#F28C28] focus:outline-none"
              >
                <option value="Petrol">Petrol</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Diesel">Diesel</option>
                <option value="CNG">CNG</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
              Recommended Oil Grade
            </label>
            <input
              value={oilSpec}
              onChange={(e) => setOilSpec(e.target.value)}
              placeholder="e.g. 0W-20 Liqui Moly"
              className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm focus:border-[#F28C28] focus:outline-none"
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
