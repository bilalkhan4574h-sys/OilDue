import React, { useMemo, useState } from 'react';
import { CheckCircle2, Eye, Printer } from 'lucide-react';
import { Invoice, OilDueState } from '../../types';
import { navLabels, uiText } from '../../i18n';
import { formatDate, formatPkr } from '../../utils/format';
import { Modal, PlateTag } from '../ui/Shared';

interface InvoicesViewProps {
  state: OilDueState;
  searchQuery: string;
  onMarkPaid: (invoiceId: string, method: Invoice['paymentMethod']) => void;
}

function invoiceTotal(inv: Invoice) {
  const sub = inv.items.reduce((a, it) => a + it.qty * it.unitPricePkr, 0);
  const afterDisc = Math.max(0, sub - inv.discountPkr);
  const tax = Math.round((afterDisc * inv.taxRatePct) / 100);
  return { sub, tax, total: afterDisc + tax };
}

export function InvoicesView({ state, searchQuery, onMarkPaid }: InvoicesViewProps) {
  const [selected, setSelected] = useState<Invoice | null>(null);
  const [payMethod, setPayMethod] = useState<NonNullable<Invoice['paymentMethod']>>('Cash');
  const lang = state.language;

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.invoices.filter((inv) => {
      if (!q) return true;
      const cust = state.customers.find((c) => c.id === inv.customerId);
      const veh = state.vehicles.find((v) => v.id === inv.vehicleId);
      return (
        inv.invoiceNo.toLowerCase().includes(q) ||
        (cust && cust.name.toLowerCase().includes(q)) ||
        (veh && veh.plate.toLowerCase().includes(q))
      );
    });
  }, [state.invoices, state.customers, state.vehicles, searchQuery]);

  const totals = useMemo(() => {
    let paid = 0;
    let pending = 0;
    state.invoices.forEach((inv) => {
      const { total } = invoiceTotal(inv);
      paid += inv.paidAmountPkr;
      pending += Math.max(0, total - inv.paidAmountPkr);
    });
    return { paid, pending };
  }, [state.invoices]);

  const activeInvoice = selected ? state.invoices.find((i) => i.id === selected.id) || null : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] sm:text-2xl font-bold tracking-tight text-[#14213D]">
            {navLabels.invoices[lang]}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5 tabular-nums">
            Collected: <strong className="text-emerald-700">{formatPkr(totals.paid)}</strong> ·
            Outstanding: <strong className="text-red-600">{formatPkr(totals.pending)}</strong>
          </p>
        </div>
      </div>

      <section className="bg-white rounded-[12px] shadow-card border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse min-w-[740px]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-slate-100 text-[12px] font-semibold text-slate-500">
                <th className="py-3 px-5 text-start">Invoice</th>
                <th className="py-3 px-4 text-start">{uiText.table.customer[lang]}</th>
                <th className="py-3 px-4 text-start">{uiText.table.plate[lang]}</th>
                <th className="py-3 px-4 text-start">Issued</th>
                <th className="py-3 px-4 text-end">{uiText.table.amount[lang]}</th>
                <th className="py-3 px-4 text-start">Payment</th>
                <th className="py-3 px-5 text-end">{uiText.table.action[lang]}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((inv) => {
                const cust = state.customers.find((c) => c.id === inv.customerId);
                const veh = state.vehicles.find((v) => v.id === inv.vehicleId);
                const { total } = invoiceTotal(inv);
                const badge =
                  inv.paymentStatus === 'paid'
                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-200/80'
                    : inv.paymentStatus === 'partial'
                      ? 'bg-orange-50 text-[#C26A11] ring-orange-200/80'
                      : 'bg-red-50 text-red-700 ring-red-200/80';

                return (
                  <tr key={inv.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-3.5 px-5 font-mono text-xs font-semibold text-[#14213D]">
                      {inv.invoiceNo}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-sm font-semibold text-[#14213D]">{cust?.name}</div>
                      <div className="text-xs text-slate-500">
                        {inv.paymentMethod || 'Unpaid'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <PlateTag plate={veh?.plate || '—'} />
                    </td>
                    <td className="py-3.5 px-4 text-sm text-slate-600 tabular-nums">
                      {formatDate(inv.issuedDate, lang)}
                    </td>
                    <td className="py-3.5 px-4 text-end text-sm font-semibold text-[#14213D] tabular-nums">
                      {formatPkr(total)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset capitalize ${badge}`}
                      >
                        {inv.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-end">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelected(inv)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[8px] bg-[#14213D]/6 hover:bg-[#14213D] text-[#14213D] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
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

      <Modal
        open={Boolean(activeInvoice)}
        onClose={() => setSelected(null)}
        title={activeInvoice?.invoiceNo || 'Invoice'}
        subtitle={state.settings.shopName}
        maxWidth="max-w-lg"
      >
        {activeInvoice ? (() => {
          const cust = state.customers.find((c) => c.id === activeInvoice.customerId);
          const veh = state.vehicles.find((v) => v.id === activeInvoice.vehicleId);
          const { sub, tax, total } = invoiceTotal(activeInvoice);
          return (
            <div className="space-y-5 print-area">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div className="text-sm font-bold text-[#14213D]">{cust?.name}</div>
                  <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                    {cust?.phone}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {veh ? `${veh.make} ${veh.model} (${veh.plate})` : ''}
                  </div>
                </div>
                <div className="text-end text-xs text-slate-500 tabular-nums">
                  <div>Issued: {formatDate(activeInvoice.issuedDate, lang)}</div>
                  <div className="mt-1 capitalize font-semibold text-[#14213D]">
                    Status: {activeInvoice.paymentStatus}
                  </div>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {activeInvoice.items.map((it, i) => (
                  <div key={i} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                    <span className="text-slate-700">{it.description}</span>
                    <span className="font-semibold text-[#14213D] tabular-nums whitespace-nowrap">
                      {formatPkr(it.qty * it.unitPricePkr)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-200 space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatPkr(sub)}</span>
                </div>
                {activeInvoice.discountPkr > 0 ? (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount</span>
                    <span className="tabular-nums">-{formatPkr(activeInvoice.discountPkr)}</span>
                  </div>
                ) : null}
                {tax > 0 ? (
                  <div className="flex justify-between text-slate-500">
                    <span>Tax ({activeInvoice.taxRatePct}%)</span>
                    <span className="tabular-nums">{formatPkr(tax)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between font-bold text-base text-[#14213D] pt-2">
                  <span>Total</span>
                  <span className="tabular-nums">{formatPkr(total)}</span>
                </div>
              </div>

              {activeInvoice.paymentStatus !== 'paid' ? (
                <div className="bg-[#F3F5F9] rounded-[10px] p-3.5 flex flex-col sm:flex-row sm:items-center gap-2.5 no-print">
                  <select
                    value={payMethod}
                    onChange={(e) =>
                      setPayMethod(e.target.value as NonNullable<Invoice['paymentMethod']>)
                    }
                    className="h-9 px-3 rounded-[8px] border border-slate-200 bg-white text-xs font-medium flex-1"
                  >
                    <option value="Cash">Cash</option>
                    <option value="JazzCash">JazzCash</option>
                    <option value="EasyPaisa">EasyPaisa</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Card">Card</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => onMarkPaid(activeInvoice.id, payMethod)}
                    className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-[8px] bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{uiText.common.markPaid[lang]}</span>
                  </button>
                </div>
              ) : null}

              <div className="flex justify-end gap-2.5 no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[8px] bg-[#14213D] hover:bg-[#1D2E52] text-white text-xs font-semibold cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{uiText.common.print[lang]}</span>
                </button>
              </div>
            </div>
          );
        })() : null}
      </Modal>
    </div>
  );
}
