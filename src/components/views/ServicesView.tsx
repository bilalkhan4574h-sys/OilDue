import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, Plus, Send } from 'lucide-react';
import { OilDueState, ServiceRecord, ServiceStatus } from '../../types';
import { categoryLabels, navLabels, uiText } from '../../i18n';
import { downloadCsv, formatDate, formatPkr } from '../../utils/format';
import { PlateTag, StatusChip } from '../ui/Shared';

interface ServicesViewProps {
  state: OilDueState;
  searchQuery: string;
  initialFilter: ServiceStatus | 'all';
  onOpenAddService: () => void;
  onMarkDone: (id: string) => void;
  onSendReminder: (srv: ServiceRecord) => void;
}

export function ServicesView({
  state,
  searchQuery,
  initialFilter,
  onOpenAddService,
  onMarkDone,
  onSendReminder,
}: ServicesViewProps) {
  const [filter, setFilter] = useState<ServiceStatus | 'all'>(initialFilter);
  const lang = state.language;

  const rows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.services
      .filter((s) => (filter === 'all' ? true : s.status === filter))
      .filter((s) => {
        if (!q) return true;
        const cust = state.customers.find((c) => c.id === s.customerId);
        const veh = state.vehicles.find((v) => v.id === s.vehicleId);
        return (
          s.jobNo.toLowerCase().includes(q) ||
          s.service.toLowerCase().includes(q) ||
          (cust && cust.name.toLowerCase().includes(q)) ||
          (veh && veh.plate.toLowerCase().includes(q))
        );
      });
  }, [state.services, state.customers, state.vehicles, filter, searchQuery]);

  const handleExport = () => {
    downloadCsv(
      'oildue-services.csv',
      ['Job No', 'Customer', 'Phone', 'Vehicle', 'Plate', 'Service', 'Service Date', 'Due Date', 'Total PKR', 'Status'],
      rows.map((s) => {
        const cust = state.customers.find((c) => c.id === s.customerId);
        const veh = state.vehicles.find((v) => v.id === s.vehicleId);
        return [
          s.jobNo,
          cust?.name || '',
          cust?.phone || '',
          veh ? `${veh.make} ${veh.model}` : '',
          veh?.plate || '',
          s.service,
          s.serviceDate,
          s.dueDate,
          s.costPkr + s.laborPkr,
          s.status,
        ];
      })
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] sm:text-2xl font-bold tracking-tight text-[#14213D]">
            {navLabels.services[lang]}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5 tabular-nums">
            Complete job cards and service history ({rows.length} shown)
          </p>
        </div>
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-[10px] bg-white border border-slate-200 hover:bg-slate-50 text-[#14213D] text-sm font-semibold transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{uiText.common.exportCsv[lang]}</span>
          </button>
          <button
            type="button"
            onClick={onOpenAddService}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-[10px] bg-[#F28C28] hover:bg-[#DC7A19] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{uiText.addService[lang]}</span>
          </button>
        </div>
      </div>

      <section className="bg-white rounded-[12px] shadow-card border border-slate-100 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="inline-flex items-center bg-[#F3F5F9] p-1 rounded-[10px]">
            {(['all', 'overdue', 'due_soon', 'done'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-[7px] transition-colors whitespace-nowrap cursor-pointer ${
                  filter === tab
                    ? 'bg-white text-[#14213D] shadow-sm'
                    : 'text-slate-500 hover:text-[#14213D]'
                }`}
              >
                {tab === 'all'
                  ? uiText.table.all[lang]
                  : tab === 'overdue'
                    ? 'Overdue'
                    : tab === 'due_soon'
                      ? 'Due Soon'
                      : 'Done'}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse min-w-[840px]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-slate-100 text-[12px] font-semibold text-slate-500">
                <th className="py-3 px-5 text-start">Job</th>
                <th className="py-3 px-4 text-start">{uiText.table.customer[lang]}</th>
                <th className="py-3 px-4 text-start">{uiText.table.plate[lang]}</th>
                <th className="py-3 px-4 text-start">{uiText.table.service[lang]}</th>
                <th className="py-3 px-4 text-start">Technician</th>
                <th className="py-3 px-4 text-start">{uiText.table.dueDate[lang]}</th>
                <th className="py-3 px-4 text-end">{uiText.table.amount[lang]}</th>
                <th className="py-3 px-4 text-start">{uiText.table.status[lang]}</th>
                <th className="py-3 px-5 text-end">{uiText.table.action[lang]}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((srv) => {
                const cust = state.customers.find((c) => c.id === srv.customerId);
                const veh = state.vehicles.find((v) => v.id === srv.vehicleId);
                const tech = state.staff.find((t) => t.id === srv.staffId);
                return (
                  <tr key={srv.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-3.5 px-5 text-xs font-mono font-semibold text-slate-500">
                      {srv.jobNo}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-sm font-semibold text-[#14213D]">{cust?.name}</div>
                      <div className="text-xs text-slate-500">
                        {veh ? `${veh.make} ${veh.model}` : '—'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <PlateTag plate={veh?.plate || '—'} />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-sm font-medium text-[#14213D]">
                        {categoryLabels[srv.service][lang]}
                      </div>
                      <div className="text-xs text-slate-500 truncate max-w-[180px]">
                        {srv.oilOrParts || 'Standard service'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-sm text-slate-600">{tech?.name || '—'}</td>
                    <td className="py-3.5 px-4 text-sm text-[#14213D] tabular-nums whitespace-nowrap">
                      {formatDate(srv.dueDate, lang)}
                    </td>
                    <td className="py-3.5 px-4 text-end text-sm font-semibold text-[#14213D] tabular-nums whitespace-nowrap">
                      {formatPkr(srv.costPkr + srv.laborPkr)}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusChip status={srv.status} lang={lang} />
                    </td>
                    <td className="py-3.5 px-5 text-end">
                      <div className="inline-flex items-center gap-1.5">
                        {srv.status !== 'done' ? (
                          <button
                            type="button"
                            onClick={() => onMarkDone(srv.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                            title={uiText.common.markDone[lang]}
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => onSendReminder(srv)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-[#F28C28] hover:bg-orange-50 cursor-pointer"
                          title={uiText.sendReminder[lang]}
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
