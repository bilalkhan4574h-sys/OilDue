import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, X } from 'lucide-react';
import { Language, ServiceStatus } from '../../types';
import { statusLabels } from '../../i18n';

export function OilDueLogo({ light = false }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect width="32" height="32" rx="9" fill="#F28C28" />
        <path
          d="M16 7.5C16 7.5 10 14.3 10 18.8C10 22.2 12.7 25 16 25C19.3 25 22 22.2 22 18.8C22 14.3 16 7.5 16 7.5Z"
          fill="#FFFFFF"
        />
        <path
          d="M13.3 18.7C13.3 20.3 14.5 21.6 16.1 21.6"
          stroke="#14213D"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`text-[19px] font-bold tracking-tight whitespace-nowrap ${
          light ? 'text-white' : 'text-[#14213D]'
        }`}
      >
        Oil<span className="text-[#F28C28]">Due</span>
      </span>
    </div>
  );
}

export function StatusChip({ status, lang }: { status: ServiceStatus; lang: Language }) {
  const styles: Record<ServiceStatus, { bg: string; text: string; ring: string; Icon: typeof CheckCircle2 }> = {
    done: {
      bg: 'bg-emerald-50',
      text: 'text-emerald-700',
      ring: 'ring-emerald-200/80',
      Icon: CheckCircle2,
    },
    due_soon: {
      bg: 'bg-orange-50',
      text: 'text-[#C26A11]',
      ring: 'ring-orange-200/90',
      Icon: Clock,
    },
    overdue: {
      bg: 'bg-red-50',
      text: 'text-red-700',
      ring: 'ring-red-200/80',
      Icon: AlertCircle,
    },
  };
  const { bg, text, ring, Icon } = styles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset whitespace-nowrap ${bg} ${text} ${ring}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{statusLabels[status][lang]}</span>
    </span>
  );
}

export function PlateTag({ plate }: { plate: string }) {
  return (
    <span className="inline-flex items-center rounded-md bg-[#F3F5F9] px-2 py-0.5 font-mono text-xs font-semibold tracking-wider text-[#14213D] ring-1 ring-inset ring-slate-200 whitespace-nowrap tabular-nums">
      {plate}
    </span>
  );
}

export function Avatar({
  name,
  src,
  size = 'md',
}: {
  name: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const [failed, setFailed] = useState(false);
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  const dims =
    size === 'sm' ? 'w-8 h-8 text-xs' : size === 'lg' ? 'w-12 h-12 text-sm' : 'w-9 h-9 text-xs';

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${dims} rounded-full object-cover object-top shrink-0 bg-slate-200`}
      />
    );
  }

  return (
    <div
      className={`${dims} rounded-full bg-[#14213D]/10 text-[#14213D] font-semibold flex items-center justify-center shrink-0 select-none`}
      aria-hidden="true"
    >
      {initials || 'OD'}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-xl',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0E172B]/55 backdrop-blur-[2px] no-print"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidth} max-h-[92vh] overflow-y-auto bg-white rounded-[12px] shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-100 sticky top-0 bg-white z-10 rounded-t-[12px]">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-[#14213D] truncate">{title}</h2>
            {subtitle ? <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-lg text-slate-400 hover:text-[#14213D] hover:bg-slate-100 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function Toast({ message, onClose }: { message: string | null; onClose: () => void }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onClose, 3400);
    return () => clearTimeout(t);
  }, [message, onClose]);

  if (!message) return null;
  return (
    <div className="fixed bottom-5 end-5 z-50 no-print">
      <div className="flex items-center gap-2.5 bg-[#14213D] text-white text-sm font-medium px-4 py-3 rounded-[12px] shadow-xl">
        <CheckCircle2 className="w-4 h-4 text-[#F28C28] shrink-0" />
        <span>{message}</span>
        <button
          type="button"
          onClick={onClose}
          className="ms-2 text-slate-400 hover:text-white transition-colors"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
