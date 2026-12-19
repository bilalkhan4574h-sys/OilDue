import React, { useMemo } from 'react';
import { Download } from 'lucide-react';
import { OilDueState } from '../../types';
import { categoryLabels, navLabels, uiText } from '../../i18n';
import { HISTORICAL_MONTHLY_REVENUE } from '../../data/seed';
import { downloadCsv, formatPkr } from '../../utils/format';

export function ReportsView({ state }: { state: OilDueState }) {
  const lang = state.language;

  const serviceBreakdown = useMemo(() => {
    const map = new Map<string, { count: number; total: number }>();
    state.services.forEach((s) => {
      const prev = map.get(s.service) || { count: 0, total: 0 };
      map.set(s.service, { count: prev.count + 1, total: prev.total + s.costPkr + s.laborPkr });
    });
    const list = Array.from(map.entries())
      .map(([category, data]) => ({ category, ...data }))
      .sort((a, b) => b.total - a.total);
    const maxTotal = Math.max(...list.map((i) => i.total), 1);
    return { list, maxTotal };
  }, [state.services]);

  const topMakes = useMemo(() => {
    const counts = new Map<string, number>();
    state.vehicles.forEach((v) => {
      counts.set(v.make, (counts.get(v.make) || 0) + 1);
    });
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [state.vehicles]);

  const avgTicket = useMemo(() => {
    if (!state.services.length) return 0;
    const sum = state.services.reduce((a, s) => a + s.costPkr + s.laborPkr, 0);
    return Math.round(sum / state.services.length);
  }, [state.services]);

  const handleExport = () => {
    downloadCsv(
      'oildue-monthly-revenue.csv',
      ['Month', 'Jobs Completed', 'Revenue PKR'],
      HISTORICAL_MONTHLY_REVENUE.map((m) => [m.fullLabel, m.jobs, m.amount])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] sm:text-2xl font-bold tracking-tight text-[#14213D]">
            {navLabels.reports[lang]}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Workshop revenue, service mix, and reminder performance summary
          </p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 h-10 px-4 rounded-[10px] bg-white border border-slate-200 hover:bg-slate-50 text-[#14213D] text-sm font-semibold cursor-pointer self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          <span>{uiText.common.exportCsv[lang]}</span>
        </button>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-[12px] p-5 shadow-card border border-slate-100">
          <div className="text-sm text-slate-500">6-Month Revenue</div>
          <div className="text-2xl font-bold text-[#14213D] tabular-nums mt-2">
            {formatPkr(HISTORICAL_MONTHLY_REVENUE.reduce((s, m) => s + m.amount, 0))}
          </div>
          <div className="text-xs text-emerald-700 mt-1 tabular-nums">349 total workshop jobs</div>
        </div>
        <div className="bg-white rounded-[12px] p-5 shadow-card border border-slate-100">
          <div className="text-sm text-slate-500">Average Job Ticket</div>
          <div className="text-2xl font-bold text-[#14213D] tabular-nums mt-2">
            {formatPkr(avgTicket)}
          </div>
          <div className="text-xs text-slate-500 mt-1">Parts + labor combined</div>
        </div>
        <div className="bg-white rounded-[12px] p-5 shadow-card border border-slate-100">
          <div className="text-sm text-slate-500">Reminders Sent</div>
          <div className="text-2xl font-bold text-[#14213D] tabular-nums mt-2">
            {state.reminderLogs.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            WhatsApp & SMS across {state.customers.length} customers
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-white rounded-[12px] shadow-card border border-slate-100 p-5">
          <h2 className="text-base font-semibold text-[#14213D] mb-4">Revenue by Service Type</h2>
          <div className="space-y-4">
            {serviceBreakdown.list.map((item) => {
              const pct = Math.max(8, Math.round((item.total / serviceBreakdown.maxTotal) * 100));
              const label =
                categoryLabels[item.category as keyof typeof categoryLabels]?.[lang] ||
                item.category;
              return (
                <div key={item.category}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium text-[#14213D]">
                      {label}{' '}
                      <span className="text-xs text-slate-400 tabular-nums">
                        ({item.count} jobs)
                      </span>
                    </span>
                    <span className="font-semibold text-[#14213D] tabular-nums">
                      {formatPkr(item.total)}
                    </span>
                  </div>
                  <div className="h-2.5 bg-[#F3F5F9] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#F28C28] rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="bg-white rounded-[12px] shadow-card border border-slate-100 p-5">
          <h2 className="text-base font-semibold text-[#14213D] mb-4">Most Serviced Makes</h2>
          <div className="divide-y divide-slate-100">
            {topMakes.map(([make, count]) => (
              <div key={make} className="py-3 flex items-center justify-between text-sm">
                <span className="font-medium text-[#14213D]">{make}</span>
                <span className="text-xs font-semibold text-slate-500 tabular-nums">
                  {count} {count === 1 ? 'vehicle' : 'vehicles'}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
