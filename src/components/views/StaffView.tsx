import React, { useState } from 'react';
import { Phone, Plus } from 'lucide-react';
import { OilDueState, StaffMember } from '../../types';
import { navLabels, uiText } from '../../i18n';
import { formatPkr } from '../../utils/format';
import { Avatar, Modal } from '../ui/Shared';

interface StaffViewProps {
  state: OilDueState;
  onAddStaff: (m: Omit<StaffMember, 'id'>) => void;
  onToggleActive: (id: string) => void;
}

export function StaffView({ state, onAddStaff, onToggleActive }: StaffViewProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState<StaffMember['role']>('Oil & Lube Tech');
  const [phone, setPhone] = useState('');
  const [shift, setShift] = useState<StaffMember['shift']>('Morning (9 AM – 6 PM)');
  const [specialty, setSpecialty] = useState('');
  const [salary, setSalary] = useState('45000');

  const lang = state.language;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    onAddStaff({
      name: name.trim(),
      role,
      phone: phone.trim(),
      shift,
      salaryPkr: Math.max(0, Number(salary) || 0),
      active: true,
      specialty: specialty.trim() || 'General Workshop Care',
    });
    setName('');
    setPhone('');
    setSpecialty('');
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] sm:text-2xl font-bold tracking-tight text-[#14213D]">
            {navLabels.staff[lang]}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5 tabular-nums">
            {state.staff.filter((s) => s.active).length} active workshop team members
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 h-10 px-4 rounded-[10px] bg-[#14213D] hover:bg-[#1D2E52] text-white text-sm font-semibold cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{uiText.common.addStaff[lang]}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {state.staff.map((member) => {
          const assignedJobs = state.services.filter((s) => s.staffId === member.id).length;
          return (
            <article
              key={member.id}
              className="bg-white rounded-[12px] shadow-card border border-slate-100 p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={member.name} src={member.avatarUrl} size="lg" />
                  <div className="min-w-0">
                    <h2 className="text-base font-semibold text-[#14213D] truncate">
                      {member.name}
                    </h2>
                    <div className="text-xs font-medium text-[#F28C28]">{member.role}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleActive(member.id)}
                  className={`text-xs font-semibold px-2.5 py-0.5 rounded-full cursor-pointer shrink-0 ${
                    member.active
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {member.active ? 'Active' : 'Off'}
                </button>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600">
                <div>{member.specialty}</div>
                <div className="flex items-center gap-1.5 font-mono tabular-nums text-slate-500">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  {member.phone}
                </div>
                <div className="text-slate-500">{member.shift}</div>
              </div>

              <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 tabular-nums">
                  Assigned jobs: <strong className="text-[#14213D]">{assignedJobs}</strong>
                </span>
                {member.salaryPkr > 0 ? (
                  <span className="font-semibold text-[#14213D] tabular-nums">
                    {formatPkr(member.salaryPkr)}/mo
                  </span>
                ) : (
                  <span className="text-slate-400">Owner</span>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={uiText.common.addStaff[lang]}
        subtitle="Add a technician, service advisor, or cashier"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Full Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Imran Aslam"
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm focus:border-[#F28C28] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Phone</label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0300-1122334"
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm font-mono focus:border-[#F28C28] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as StaffMember['role'])}
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm bg-white"
              >
                <option value="Lead Technician">Lead Technician</option>
                <option value="Oil & Lube Tech">Oil & Lube Tech</option>
                <option value="Detailing Specialist">Detailing Specialist</option>
                <option value="Service Advisor">Service Advisor</option>
                <option value="Cashier">Cashier</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Shift</label>
              <select
                value={shift}
                onChange={(e) => setShift(e.target.value as StaffMember['shift'])}
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm bg-white"
              >
                <option value="Morning (9 AM – 6 PM)">Morning (9 AM – 6 PM)</option>
                <option value="Evening (1 PM – 10 PM)">Evening (1 PM – 10 PM)</option>
                <option value="Full Day (9 AM – 8 PM)">Full Day (9 AM – 8 PM)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Specialty</label>
              <input
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder="e.g. AC Service & Scanning"
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
                Monthly Salary (PKR)
              </label>
              <input
                type="number"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                className="w-full h-10 px-3 rounded-[9px] border border-slate-200 text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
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
              {uiText.common.save[lang]}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
