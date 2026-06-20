import React, { useState } from 'react';
import { Employee, Branch, AttendanceRecord, LeaveRequest } from '../types';
import { TrendingUp, Users, Calendar, Award, BarChart, ChevronRight } from 'lucide-react';

interface AnalyticsViewProps {
  employees: Employee[];
  branches: Branch[];
  attendance: AttendanceRecord[];
  leaves: LeaveRequest[];
}

export default function AnalyticsView({ employees, branches, attendance, leaves }: AnalyticsViewProps) {
  const [selectedUserForDetail, setSelectedUserForDetail] = useState(employees[3]?.id || employees[0]?.id || '');

  // Helper calculating percentages
  const activeEmployees = employees.filter(e => e.status === 'active');
  const totalLogs = attendance.length;

  const calculateBranchStats = (branchId: string) => {
    const branchRecs = attendance.filter(r => r.branchId === branchId);
    const branchEmps = employees.filter(e => e.branchId === branchId && e.status === 'active');

    if (branchRecs.length === 0) return { attendanceRate: 0, lateCount: 0, total: 0 };

    const presentCount = branchRecs.filter(r => r.status === 'present' || r.status === 'late' || r.status === 'remote').length;
    const lateCount = branchRecs.filter(r => r.status === 'late').length;

    // Rate = present / total logs (excluding off)
    const activeLogs = branchRecs.filter(r => r.status !== 'weekly_off' && r.status !== 'holiday');
    const rate = activeLogs.length > 0
      ? (activeLogs.filter(r => ['present', 'late', 'remote', 'work_trip'].includes(r.status)).length / activeLogs.length) * 100
      : 0;

    return {
      attendanceRate: Math.round(rate),
      lateCount,
      total: branchRecs.length,
    };
  };

  const calculateEmployeeStats = (empId: string) => {
    const empLogs = attendance.filter(r => r.employeeId === empId);
    const activeDays = empLogs.filter(r => r.status !== 'weekly_off' && r.status !== 'holiday');

    const present = empLogs.filter(r => r.status === 'present').length;
    const late = empLogs.filter(r => r.status === 'late').length;
    const leave = empLogs.filter(r => r.status === 'leave').length;
    const trip = empLogs.filter(r => r.status === 'work_trip').length;
    const remote = empLogs.filter(r => r.status === 'remote').length;
    const absent = empLogs.filter(r => r.status === 'absent').length;

    const rate = activeDays.length > 0
      ? ((present + late + remote + trip) / activeDays.length) * 100
      : 0;

    return {
      attendanceRate: Math.round(rate),
      present,
      late,
      leave,
      trip,
      remote,
      absent,
      totalLogs: empLogs.length,
    };
  };

  const currentEmpStats = calculateEmployeeStats(selectedUserForDetail);
  const currentEmpObj = employees.find(e => e.id === selectedUserForDetail);

  return (
    <div id="analytics-portal-root" className="max-w-7xl mx-auto px-4 py-8 text-xs font-semibold text-slate-650 animate-fade-in">
      {/* Header element */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs mb-8">
        <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
          <BarChart className="w-5 h-5 text-indigo-500" />
          Logistics Performance Analytics
        </h3>
        <p className="text-xs text-slate-400 mt-1">Aggregate attendance logs, punctuality percentages, and leave distributions</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left column: general metrics */}
        <div className="lg:col-span-7 space-y-6">
          {/* Branch metrics comparative block */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
            <h4 className="font-bold text-slate-800 text-sm mb-4">Branch Attendance Performance Comparison</h4>
            <div className="space-y-4">
              {branches.map(br => {
                const brStats = calculateBranchStats(br.id);
                return (
                  <div key={br.id} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-slate-800">{br.name}</span>
                      <span className="text-slate-500 font-mono">Rate: <b className="text-indigo-650">{brStats.attendanceRate}%</b> (Lates: {brStats.lateCount})</span>
                    </div>
                    {/* Visual Bar */}
                    <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${brStats.attendanceRate}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Late entry trends segment */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
            <h4 className="font-bold text-slate-800 text-sm mb-3">Overall Punctuality Markers</h4>
            <p className="text-[11px] text-slate-400 mb-4 font-normal">
              A check-In is marked &quot;Late&quot; if registered 15 minutes after the branch anchor check-in anchor window setting.
            </p>

            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="bg-slate-50/50 rounded-xl p-3 border">
                <span className="text-[10px] text-slate-400 uppercase">Total Logged Lates</span>
                <span className="text-lg font-bold text-orange-600 block mt-1 font-mono">
                  {attendance.filter(r => r.status === 'late').length} Days
                </span>
              </div>
              <div className="bg-slate-50/50 rounded-xl p-3 border">
                <span className="text-[10px] text-slate-400 uppercase">Standard Present rate</span>
                <span className="text-lg font-bold text-emerald-600 block mt-1 font-mono">
                  {Math.round((attendance.filter(r => r.status === 'present').length / (attendance.length || 1)) * 100)}%
                </span>
              </div>
              <div className="bg-slate-50/50 rounded-xl p-3 border">
                <span className="text-[10px] text-slate-400 uppercase">Trip/Remote Days</span>
                <span className="text-lg font-bold text-indigo-600 block mt-1 font-mono">
                  {attendance.filter(r => r.status === 'work_trip' || r.status === 'remote').length} Days
                </span>
              </div>
            </div>
          </div>

          {/* Top leave users list */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
            <h4 className="font-bold text-slate-800 text-sm mb-4">Total Leave Absences Utilized by Employee</h4>
            <div className="space-y-3">
              {employees
                .filter(e => e.role === 'employee')
                .map(emp => {
                  const usedLeaves = leaves.filter(l => l.employeeId === emp.id && l.status === 'approved').length;
                  return (
                    <div key={emp.id} className="flex justify-between items-center text-xs border-b border-dashed border-slate-100 pb-2 last:border-0 last:pb-0">
                      <div className="flex items-center gap-2">
                        <div className="h-6 w-6 font-bold bg-slate-100 text-slate-700 flex items-center justify-center rounded uppercase">
                          {emp.name.charAt(0)}
                        </div>
                        <span className="font-bold text-slate-750">{emp.name}</span>
                      </div>
                      <span className="font-mono text-slate-500 bg-slate-50 border px-2 py-0.5 rounded font-bold">
                        {usedLeaves} Logged approved Leaves
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Right column: individual inspect */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900 text-white rounded-2xl p-6 border shadow-lg border-slate-850">
            <h4 className="font-bold text-[13px] text-indigo-400 mb-2">Individual Staff Scorecard Inspector</h4>
            <p className="text-xs text-slate-400 mb-6 font-normal">Select an employee from the lookup card to view localized attendance stats.</p>

            <div className="mb-6">
              <label className="block text-[10px] uppercase font-bold text-slate-300 mb-1.5 tracking-wider">Select Staff Member</label>
              <select
                value={selectedUserForDetail}
                onChange={(e) => setSelectedUserForDetail(e.target.value)}
                className="w-full bg-slate-850 text-white border border-slate-750 rounded-lg p-2 font-semibold text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
              >
                {employees.map(e => (
                  <option key={e.id} value={e.id}>{e.name} ({e.designation})</option>
                ))}
              </select>
            </div>

            {currentEmpObj && (
              <div className="space-y-5">
                {/* Visual identity */}
                <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                  <div className="h-10 w-10 border rounded-lg bg-white/10 overflow-hidden">
                    {currentEmpObj.photo ? (
                      <img src={currentEmpObj.photo} alt="profile" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center font-bold bg-indigo-50 text-indigo-600 text-sm">
                        {currentEmpObj.name.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div>
                    <h5 className="font-bold text-white text-sm">{currentEmpObj.name}</h5>
                    <p className="text-[10px] text-slate-400">{currentEmpObj.designation} • {currentEmpObj.department}</p>
                  </div>
                </div>

                {/* Score breakdown metrics */}
                <div className="space-y-3 text-xs text-slate-300">
                  <div className="flex justify-between items-center bg-indigo-500/10 p-3 rounded-lg border border-indigo-500/20">
                    <span className="font-bold text-white">Compliance Attendance Rate:</span>
                    <span className="font-mono text-lg font-black text-indigo-300">{currentEmpStats.attendanceRate}%</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 text-center mt-3 text-[11px] font-medium">
                    <div className="bg-slate-800 p-2 rounded-lg border border-slate-750">
                      <span className="text-slate-400 block uppercase text-[8px] font-bold">Present Days</span>
                      <strong className="text-white text-sm block font-mono mt-0.5">{currentEmpStats.present}</strong>
                    </div>
                    <div className="bg-slate-800 p-2 rounded-lg border border-slate-750">
                      <span className="text-slate-400 block uppercase text-[8px] font-bold">Late Entries</span>
                      <strong className="text-orange-400 text-sm block font-mono mt-0.5">{currentEmpStats.late}</strong>
                    </div>
                    <div className="bg-slate-800 p-2 rounded-lg border border-slate-750">
                      <span className="text-slate-400 block uppercase text-[8px] font-bold">Leaves Used</span>
                      <strong className="text-amber-400 text-sm block font-mono mt-0.5">{currentEmpStats.leave}</strong>
                    </div>
                    <div className="bg-slate-800 p-2 rounded-lg border border-slate-750">
                      <span className="text-slate-400 block uppercase text-[8px] font-bold">Work Trip Days</span>
                      <strong className="text-sky-400 text-sm block font-mono mt-0.5">{currentEmpStats.trip}</strong>
                    </div>
                    <div className="bg-slate-800 p-2 rounded-lg border border-slate-755 col-span-2">
                      <span className="text-slate-350 block uppercase text-[8px] font-extrabold mr-1 inline">Absent unmarked (rest days):</span>
                      <strong className="text-rose-450 text-xs inline font-mono">{currentEmpStats.absent} Days</strong>
                    </div>
                  </div>

                  {/* Monthly Trend simulated segment */}
                  <div className="pt-4 border-t border-slate-800 text-[11px]">
                    <span className="text-[10px] uppercase text-indigo-400 block mb-2 font-bold tracking-wider">Historical Monthly Trend Graph</span>
                    <div className="flex items-end gap-1.5 h-16 pt-2 justify-between">
                      {[
                        { m: 'Jan', v: 85 }, { m: 'Feb', v: 92 }, { m: 'Mar', v: 88 },
                        { m: 'Apr', v: 90 }, { m: 'May', v: 95 }, { m: 'Jun', v: currentEmpStats.attendanceRate }
                      ].map((bar, idx) => (
                        <div key={bar.m} className="flex flex-col items-center flex-1">
                          <div
                            className={`w-full rounded-t-sm transition-all duration-500 ${idx === 5 ? 'bg-indigo-400' : 'bg-slate-700'}`}
                            style={{ height: `${(bar.v / 100) * 44}px` }}
                          ></div>
                          <span className="text-[8px] text-slate-400 mt-1 block font-mono">{bar.m}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
