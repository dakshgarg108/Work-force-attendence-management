import React from 'react';
import { Employee, Role } from '../types';
import { Shield, User, RefreshCw, Layers } from 'lucide-react';

interface IdentityBarProps {
  employees: Employee[];
  currentUserId: string;
  onUserChange: (id: string) => void;
}

export default function IdentityBar({ employees, currentUserId, onUserChange }: IdentityBarProps) {
  const currentUser = employees.find(e => e.id === currentUserId) || employees[0];

  const roleLabels: Record<Role, { label: string; bg: string; text: string }> = {
    owner: { label: 'Owner (Full Access)', bg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400', text: 'text-emerald-400' },
    hr: { label: 'HR Manager', bg: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400', text: 'text-indigo-400' },
    manager: { label: 'Reporting Manager', bg: 'bg-amber-500/10 border-amber-500/20 text-amber-400', text: 'text-amber-400' },
    employee: { label: 'Employee', bg: 'bg-sky-500/10 border-sky-500/20 text-sky-400', text: 'text-sky-400' },
  };

  const badge = roleLabels[currentUser?.role || 'employee'];

  return (
    <div id="identity-bar-container" className="bg-slate-950 text-slate-100 border-b border-slate-900 px-4 py-2 flex flex-col md:flex-row items-center justify-between gap-3 text-sm relative z-50">
      <div id="identity-info-left" className="flex items-center gap-2.5">
        <div className="bg-indigo-600 text-white rounded-lg p-1.5 font-bold tracking-tight text-xs flex items-center gap-1">
          <Layers className="w-4.5 h-4.5" />
          <span>WORKFORCE TRACKER</span>
        </div>
        <div className="h-4 w-[1px] bg-slate-800 hidden md:block"></div>
        <div className="flex items-center gap-2">
          <span className="text-slate-400">Viewing App As:</span>
          <span className="font-semibold text-white flex items-center gap-1.5">
            <User className="w-4 h-4 text-slate-400" />
            {currentUser?.name || 'Guest'}
          </span>
          <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${badge.bg}`}>
            {badge.label}
          </span>
        </div>
      </div>

      <div id="identity-selector-right" className="flex items-center gap-3 w-full md:w-auto justify-end">
        <span className="text-slate-400 hidden lg:inline flex items-center gap-1">
          <Shield className="w-3.5 h-3.5" /> Quick Role Switcher (for testing):
        </span>
        <select
          id="identity-user-dropdown"
          className="bg-slate-900 border border-slate-800 text-slate-100 px-3 py-1.5 rounded-lg text-xs font-medium focus:ring-1 focus:ring-indigo-500 focus:outline-none cursor-pointer w-full md:w-auto"
          value={currentUserId}
          onChange={(e) => onUserChange(e.target.value)}
        >
          {employees.map(emp => (
            <option key={emp.id} value={emp.id}>
              {emp.name} ({emp.role.toUpperCase()} • {emp.status})
            </option>
          ))}
        </select>
        <button
          id="reset-simulation-btn"
          className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-1 transition"
          title="Reset back to default local storage seed data"
          onClick={() => {
            if (window.confirm('Are you sure you want to restore default mock data and clear local changes?')) {
              localStorage.removeItem('wt_initialized');
              window.location.reload();
            }
          }}
        >
          <RefreshCw className="w-3 h-3" />
          <span className="hidden sm:inline">Reset Storage</span>
        </button>
      </div>
    </div>
  );
}
