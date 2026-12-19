import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  MessageSquare,
  Send,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import { NavTab, OilDueState, ServiceRecord, ServiceStatus } from '../../types';
import { categoryLabels, uiText } from '../../i18n';
import {
  diffDaysFromToday,
  formatDate,
  formatDateTimeShort,
  formatPkr,
  formatPkrCompact,
  getTodayISO,
} from '../../utils/format';
import { HISTORICAL_MONTHLY_REVENUE, HISTORICAL_WEEKLY_REVENUE } from '../../data/seed';
import { PlateTag, StatusChip } from '../ui/Shared';

interface DashboardViewProps {
  state: OilDueState;
  searchQuery: string;
  onSendReminder: (service: ServiceRecord) => void;
  onNavigate: (tab: NavTab, filter?: ServiceStatus | 'all') => void;
  onMarkDone: (serviceId: string) => void;
}

export function DashboardView({
  state,
  searchQuery,
  onSendReminder,
  onNavigate,
  onMarkDone,
}: DashboardViewProps) {
  const [statusFilter, setStatusFilter] = useState<'upcoming' | 'overdue' | 'due_soon' | 'done'>('upcoming');
  const [chartRange, setChartRange] = useState<'monthly' | 'weekly'>('monthly');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const lang = state.language;
  const todayIso = getTodayISO();

  const stats = useMemo(() => {
    const dueThisWeek = state.services.filter((s) => {
      if (s.status !== 'due_soon') return false;
      const d = diffDaysFromToday(s.dueDate);
      return d >= 0 && d <= 7;
    }).length;

    const overdue = state.services.filter((s) => s.status === 'overdue').length;

    const todaysJobs = state.services.filter(
      (s) => s.serviceDate === todayIso || s.dueDate === todayIso
    ).length;

    const decemberInvoiceTotal = state.invoices.reduce((sum, inv) => {
      const sub = inv.items.reduce((a, it) => a + it.qty * it.unitPricePkr, 0);
      return sum + Math.max(0, sub - inv.discountPkr);
    }, 0);

    // Base historical December billed total + dynamic invoice delta
    const monthlyRevenue = 638500 + decemberInvoiceTotal;

    return { dueThisWeek, overdue, todaysJobs, monthlyRevenue };
  }, [state.services, state.invoices, todayIso]);

  const tableRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const qDigits = q.replace(/\D/g, '');

    return state.services
      .filter((s) => {
        if (statusFilter === 'upcoming') {
          if (s.status === 'done') return false;
        } else if (s.status !== statusFilter) {
          return false;
        }

        if (!q) return true;
        const cust = state.customers.find((c) => c.id === s.customerId);
        const veh = state.vehicles.find((v) => v.id === s.vehicleId);
        return (
          s.service.toLowerCase().includes(q) ||
          s.jobNo.toLowerCase().includes(q) ||
          (cust && cust.name.toLowerCase().includes(q)) ||
          (cust && qDigits && cust.phone.replace(/\D/g, '').includes(qDigits)) ||
          (veh && veh.plate.toLowerCase().includes(q)) ||
          (veh && `${veh.make} ${veh.model}`.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [state.services, state.customers, state.vehicles, statusFilter, searchQuery]);

  const chartData = useMemo(() => {
    if (chartRange === 'weekly') return HISTORICAL_WEEKLY_REVENUE;
    return HISTORICAL_MONTHLY_REVENUE.map((pt, i) =>
      i === HISTORICAL_MONTHLY_REVENUE.length - 1 ? { ...pt, amount: stats.monthlyRevenue } : pt
    );
  }, [chartRange, stats.monthlyRevenue]);

  const maxBar = useMemo(() => Math.max(...chartData.map((d) => d.amount), 100000), [chartData]);
  const chartCeiling = useMemo(() => {
    const step = chartRange === 'monthly' ? 200000 : 50000;
    return Math.ceil((maxBar * 1.12) / step) * step;
  }, [maxBar, chartRange]);

  const recentLogs = state.reminderLogs.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-[22px] sm:text-2xl font-bold tracking-tight text-[#14213D]">
            {uiText.dashboard.heading[lang]}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">{uiText.dashboard.subheading[lang]}</p>
        </div>
        <div className="text-xs text-slate-500 tabular-nums">
          {state.settings.shopName} · {state.settings.city}
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setStatusFilter('due_soon')}
          className="text-start bg-white rounded-[12px] p-5 shadow-card hover:shadow-card-hover transition-shadow border border-slate-100 group cursor-pointer"
        >
          <div className="flex items-start justify-between gap-3">
            <span className="text-sm font-medium text-slate-500">
              {uiText.stats.dueThisWeek[lang]}
            </span>
            <div className="w-9 h-9 rounded-[10px] bg-orange-50 text-[#F28C28] flex items-center justify-center shrink-0">
              <CalendarClock className="w-[18px] h-[18px]" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <span className="text-[28px] font-bold tracking-tight text-[#14213D] tabular-nums leading-none">
              {stats.dueThisWeek}
            </span>
            <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-[#F28C28] transition-colors" />
          </div>
          <p className="mt-2 text-xs text-slate-500">{uiText.stats.scheduledDays[lang]}</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('overdue')}
          className="text-start bg-white rounded-[12px] p-5 shadow-card hover:shadow-card-hover transition-shadow border border-slate-100 group cursor-pointer"
        >
          <div className="flex items-start justify-between gap-3">
            <span className="text-sm font-medium text-slate-500">{uiText.stats.overdue[lang]}</span>
            <div className="w-9 h-9 rounded-[10px] bg-red-50 text-red-600 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-[18px] h-[18px]" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <span className="text-[28px] font-bold tracking-tight text-[#14213D] tabular-nums leading-none">
              {stats.overdue}
            </span>
            <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-red-500 transition-colors" />
          </div>
          <p className="mt-2 text-xs text-red-600 font-medium">{uiText.stats.needFollowUp[lang]}</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('services', 'all')}
          className="text-start bg-white rounded-[12px] p-5 shadow-card hover:shadow-card-hover transition-shadow border border-slate-100 group cursor-pointer"
        >
          <div className="flex items-start justify-between gap-3">
            <span className="text-sm font-medium text-slate-500">
              {uiText.stats.todaysJobs[lang]}
            </span>
            <div className="w-9 h-9 rounded-[10px] bg-[#14213D]/8 text-[#14213D] flex items-center justify-center shrink-0">
              <Wrench className="w-[18px] h-[18px]" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <span className="text-[28px] font-bold tracking-tight text-[#14213D] tabular-nums leading-none">
              {stats.todaysJobs}
            </span>
            <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-[#14213D] transition-colors" />
          </div>
          <p className="mt-2 text-xs text-slate-500">{uiText.stats.inWorkshop[lang]}</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('reports')}
          className="text-start bg-white rounded-[12px] p-5 shadow-card hover:shadow-card-hover transition-shadow border border-slate-100 group cursor-pointer"
        >
          <div className="flex items-start justify-between gap-3">
            <span className="text-sm font-medium text-slate-500">
              {uiText.stats.revenueThisMonth[lang]}
            </span>
            <div className="w-9 h-9 rounded-[10px] bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <TrendingUp className="w-[18px] h-[18px]" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <span className="text-[24px] font-bold tracking-tight text-[#14213D] tabular-nums leading-none truncate">
              {formatPkr(stats.monthlyRevenue)}
            </span>
          </div>
          <p className="mt-2 text-xs text-emerald-700 font-medium tabular-nums">
            +11.9% {uiText.stats.vsLastMonth[lang]}
          </p>
        </button>
      </div>

      {/* Main Content Table: Upcoming Due Services */}
      <section className="bg-white rounded-[12px] shadow-card border border-slate-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#14213D]">
              {uiText.dashboard.upcomingTitle[lang]}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {uiText.dashboard.upcomingSubtitle[lang]}
            </p>
          </div>

          <div
            className="inline-flex items-center bg-[#F3F5F9] p-1 rounded-[10px] self-start md:self-auto overflow-x-auto max-w-full"
            role="tablist"
            aria-label="Filter upcoming services"
          >
            {(
              [
                { id: 'upcoming', label: lang === 'ur' ? 'آنے والی' : 'Upcoming' },
                { id: 'overdue', label: lang === 'ur' ? 'تاخیر' : 'Overdue' },
                { id: 'due_soon', label: lang === 'ur' ? 'جلد واجب' : 'Due Soon' },
                { id: 'done', label: lang === 'ur' ? 'مکمل' : 'Done' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-[7px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-white text-[#14213D] shadow-sm'
                    : 'text-slate-500 hover:text-[#14213D]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse min-w-[780px]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-slate-100 text-[12px] font-semibold text-slate-500">
                <th className="py-3 px-5 text-start">{uiText.table.customer[lang]}</th>
                <th className="py-3 px-4 text-start">{uiText.table.car[lang]}</th>
                <th className="py-3 px-4 text-start">{uiText.table.plate[lang]}</th>
                <th className="py-3 px-4 text-start">{uiText.table.service[lang]}</th>
                <th className="py-3 px-4 text-start">{uiText.table.dueDate[lang]}</th>
                <th className="py-3 px-4 text-start">{uiText.table.status[lang]}</th>
                <th className="py-3 px-5 text-end">{uiText.table.action[lang]}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tableRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 px-5 text-center text-sm text-slate-500">
                    {uiText.table.noResults[lang]}
                  </td>
                </tr>
              ) : (
                tableRows.map((srv) => {
                  const cust = state.customers.find((c) => c.id === srv.customerId);
                  const veh = state.vehicles.find((v) => v.id === srv.vehicleId);
                  const dayDiff = diffDaysFromToday(srv.dueDate);
                  const relText =
                    srv.status === 'done'
                      ? `${srv.nextDueKm.toLocaleString()} km`
                      : dayDiff < 0
                        ? `${Math.abs(dayDiff)} ${uiText.common.daysOverdue[lang]}`
                        : dayDiff === 0
                          ? uiText.common.today[lang]
                          : `${dayDiff} ${uiText.common.daysLeft[lang]}`;

                  return (
                    <tr key={srv.id} className="hover:bg-[#F8FAFC]/80 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="text-sm font-semibold text-[#14213D]">
                          {cust?.name || '—'}
                        </div>
                        <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                          {cust?.phone || '—'}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-sm font-medium text-[#14213D]">
                          {veh ? `${veh.make} ${veh.model}` : '—'}
                        </div>
                        <div className="text-xs text-slate-500 tabular-nums mt-0.5">
                          {veh ? `${veh.year} · ${veh.odometerKm.toLocaleString()} km` : ''}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <PlateTag plate={veh?.plate || '—'} />
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-sm font-medium text-[#14213D]">
                          {categoryLabels[srv.service][lang]}
                        </div>
                        {srv.oilOrParts ? (
                          <div className="text-xs text-slate-500 truncate max-w-[200px] mt-0.5">
                            {srv.oilOrParts}
                          </div>
                        ) : null}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-sm text-[#14213D] tabular-nums whitespace-nowrap">
                          {formatDate(srv.dueDate, lang)}
                        </div>
                        <div
                          className={`text-xs mt-0.5 tabular-nums whitespace-nowrap ${
                            srv.status === 'overdue'
                              ? 'text-red-600 font-medium'
                              : srv.status === 'due_soon'
                                ? 'text-[#C26A11]'
                                : 'text-slate-500'
                          }`}
                        >
                          {relText}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusChip status={srv.status} lang={lang} />
                      </td>
                      <td className="py-3.5 px-5 text-end">
                        <div className="inline-flex items-center justify-end gap-2">
                          {srv.status !== 'done' ? (
                            <button
                              type="button"
                              onClick={() => onMarkDone(srv.id)}
                              title={uiText.common.markDone[lang]}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => onSendReminder(srv)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                              srv.status === 'overdue'
                                ? 'bg-[#F28C28] hover:bg-[#DC7A19] text-white'
                                : 'bg-[#14213D]/6 hover:bg-[#14213D] text-[#14213D] hover:text-white'
                            }`}
                          >
                            <Send className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {srv.reminderSentCount > 0 && srv.status !== 'overdue'
                                ? uiText.reminderSent[lang]
                                : uiText.sendReminder[lang]}
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom Row: Revenue Bar Chart + Recent Reminder Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-stretch">
        {/* Revenue Bar Chart */}
        <section className="xl:col-span-2 bg-white rounded-[12px] shadow-card border border-slate-100 p-5 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-semibold text-[#14213D]">
                {uiText.dashboard.revenueChartTitle[lang]}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {uiText.dashboard.revenueChartSubtitle[lang]}
              </p>
            </div>
            <div className="inline-flex items-center bg-[#F3F5F9] p-1 rounded-[9px] self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setChartRange('monthly')}
                className={`px-3 py-1 text-xs font-semibold rounded-[6px] transition-colors cursor-pointer whitespace-nowrap ${
                  chartRange === 'monthly'
                    ? 'bg-white text-[#14213D] shadow-sm'
                    : 'text-slate-500 hover:text-[#14213D]'
                }`}
              >
                {uiText.dashboard.monthly[lang]}
              </button>
              <button
                type="button"
                onClick={() => setChartRange('weekly')}
                className={`px-3 py-1 text-xs font-semibold rounded-[6px] transition-colors cursor-pointer whitespace-nowrap ${
                  chartRange === 'weekly'
                    ? 'bg-white text-[#14213D] shadow-sm'
                    : 'text-slate-500 hover:text-[#14213D]'
                }`}
              >
                {uiText.dashboard.weekly[lang]}
              </button>
            </div>
          </div>

          <div className="relative flex-1 flex flex-col justify-end min-h-[220px]">
            {/* Grid lines */}
            <div className="absolute inset-0 bottom-7 flex flex-col justify-between pointer-events-none">
              {[1, 0.75, 0.5, 0.25, 0].map((tick) => (
                <div key={tick} className="flex items-center gap-3 w-full">
                  <span className="w-11 text-[11px] font-mono text-slate-400 tabular-nums text-end shrink-0">
                    {formatPkrCompact(chartCeiling * tick)}
                  </span>
                  <div className="flex-1 border-b border-dashed border-slate-200/80" />
                </div>
              ))}
            </div>

            {/* Bars */}
            <div className="relative z-10 ps-14 pe-2 flex items-end justify-between gap-2 sm:gap-5 h-[196px]">
              {chartData.map((bar, idx) => {
                const heightPct = Math.max(6, Math.round((bar.amount / chartCeiling) * 100));
                const isLatest = idx === chartData.length - 1;
                const isHovered = hoveredIdx === idx;
                return (
                  <div
                    key={bar.label}
                    className="flex-1 flex flex-col items-center justify-end h-full group relative"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  >
                    {isHovered ? (
                      <div className="absolute -top-2 -translate-y-full bg-[#14213D] text-white rounded-[8px] px-2.5 py-1.5 shadow-lg pointer-events-none whitespace-nowrap z-20 text-center">
                        <div className="text-[11px] font-semibold tabular-nums">
                          {formatPkr(bar.amount)}
                        </div>
                        <div className="text-[10px] text-slate-300 tabular-nums">
                          {bar.fullLabel} · {bar.jobs} jobs
                        </div>
                      </div>
                    ) : null}

                    <div
                      className={`w-full max-w-[46px] rounded-t-[8px] transition-all duration-200 cursor-pointer ${
                        isLatest
                          ? 'bg-[#F28C28] hover:bg-[#DC7A19]'
                          : 'bg-[#14213D]/85 hover:bg-[#14213D]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                      role="img"
                      aria-label={`${bar.fullLabel}: ${formatPkr(bar.amount)}`}
                    />
                  </div>
                );
              })}
            </div>

            {/* X-axis labels */}
            <div className="ps-14 pe-2 flex items-center justify-between gap-2 sm:gap-5 pt-2.5">
              {chartData.map((bar, idx) => (
                <div
                  key={bar.label}
                  className={`flex-1 text-center text-xs tabular-nums ${
                    idx === chartData.length - 1
                      ? 'font-semibold text-[#14213D]'
                      : 'text-slate-500'
                  }`}
                >
                  {bar.label}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Recent WhatsApp / SMS Reminders */}
        <section className="bg-white rounded-[12px] shadow-card border border-slate-100 p-5 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-semibold text-[#14213D]">
              {uiText.dashboard.recentRemindersTitle[lang]}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('reminders')}
              className="text-xs font-semibold text-[#F28C28] hover:text-[#DC7A19] transition-colors whitespace-nowrap cursor-pointer"
            >
              {uiText.dashboard.viewAll[lang]}
            </button>
          </div>

          <div className="divide-y divide-slate-100 flex-1">
            {recentLogs.map((log) => {
              const cust = state.customers.find((c) => c.id === log.customerId);
              const veh = state.vehicles.find((v) => v.id === log.vehicleId);
              return (
                <div key={log.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`inline-flex items-center justify-center w-6 h-6 rounded-md shrink-0 ${
                          log.channel === 'whatsapp'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-sky-50 text-sky-700'
                        }`}
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-sm font-semibold text-[#14213D] truncate">
                        {cust?.name || 'Customer'}
                      </span>
                    </div>
                    <span className="text-[11px] font-medium text-slate-400 whitespace-nowrap tabular-nums">
                      {veh?.plate}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2 mt-1.5 leading-relaxed">
                    {log.message}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5 text-[11px] text-slate-400 tabular-nums">
                    <span className="capitalize">{log.channel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{log.status}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDateTimeShort(log.sentAt)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
