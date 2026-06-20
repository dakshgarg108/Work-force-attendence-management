import React, { useState } from 'react';
import { Employee, Branch, AttendanceRecord } from '../types';
import { Search, Calendar, MapPin, Download, FileText, Printer, Grid } from 'lucide-react';

interface ReportsViewProps {
  employees: Employee[];
  branches: Branch[];
  attendance: AttendanceRecord[];
}

export default function ReportsView({ employees, branches, attendance }: ReportsViewProps) {
  const [selectedBranchId, setSelectedBranchId] = useState('');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [startDate, setStartDate] = useState('2026-06-01');
  const [endDate, setEndDate] = useState('2026-06-20');

  // Filter logs based on inputs
  const compiledLogs = attendance.filter(rec => {
    // Check dates range
    if (rec.date < startDate || rec.date > endDate) return false;

    // Check branch
    if (selectedBranchId && rec.branchId !== selectedBranchId) return false;

    // Check employee
    if (selectedEmployeeId && rec.employeeId !== selectedEmployeeId) return false;

    return true;
  });

  const getBriefEmployeeDetails = (empId: string) => {
    return employees.find(e => e.id === empId);
  };

  const getBriefBranchDetails = (brId: string) => {
    return branches.find(b => b.id === brId);
  };

  // CSV formatting for direct Excel load
  const handleExportExcelXLS = () => {
    const headers = [
      'Record ID', 'Employee Name', 'Branch', 'Date',
      'Check-In Time', 'Check-In GPS Status', 'Check-Out Time',
      'Check-Out GPS Status', 'Presence Status', 'Employee Remarks', 'Employer Remarks'
    ];

    const rows = compiledLogs.map(rec => {
      const emp = getBriefEmployeeDetails(rec.employeeId);
      const br = getBriefBranchDetails(rec.branchId);

      return [
        rec.id,
        emp?.name || 'Unknown',
        br?.name || 'Default',
        rec.date,
        rec.checkInTime || '--',
        rec.checkInGPS?.status || '--',
        rec.checkOutTime || '--',
        rec.checkOutGPS?.status || '--',
        rec.status.toUpperCase(),
        (rec.employeeRemarks || '').replace(/,/g, ';'),
        (rec.employerRemarks || '').replace(/,/g, ';')
      ];
    });

    const csvContent = "data:text/csv;charset=utf-8,"
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `WT_Attendance_Report_${startDate}_to_${endDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    alert("Success: MS Excel compatible CSV ledger file compiled and downloaded!");
  };

  // PDF report triggering using window.print() standard template rendering
  const handleExportPDF = () => {
    window.print();
  };

  return (
    <div id="reports-suite" className="max-w-7xl mx-auto px-4 py-8 text-xs font-semibold text-slate-650 animate-fade-in print:bg-white print:p-0">
      {/* Hide control configurations block during physical browser prints */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs mb-8 print:hidden">
        <h3 className="font-bold text-slate-800 text-base">Corporate Reports Compiler</h3>
        <p className="text-xs text-slate-400 mt-1">Extract customized attendance logs, filter by employee files, and export printable sheets.</p>

        {/* Filter panel */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mt-6">
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">Branch location</label>
            <select
              value={selectedBranchId}
              onChange={(e) => setSelectedBranchId(e.target.value)}
              className="w-full bg-slate-50 border rounded-lg p-2 font-bold text-[11px] outline-none"
            >
              <option value="">All Branches</option>
              {branches.map(b => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">Specific Staff Member</label>
            <select
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
              className="w-full bg-slate-50 border rounded-lg p-2 font-bold text-[11px] outline-none"
            >
              <option value="">All Employees</option>
              {employees.map(e => (
                <option key={e.id} value={e.id}>{e.name} ({e.role})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-slate-50 border rounded-lg p-1.5 font-bold text-[11px] outline-none"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-slate-50 border rounded-lg p-1.5 font-bold text-[11px] outline-none"
            />
          </div>
        </div>

        {/* Action Triggers */}
        <div className="mt-6 flex justify-end gap-3.5 border-t pt-5">
          <button
            onClick={handleExportExcelXLS}
            className="bg-slate-900 text-white font-bold px-4 py-2 rounded-lg hover:bg-slate-800 flex items-center gap-1.5 transition cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export Excel (CSV)
          </button>
          <button
            onClick={handleExportPDF}
            className="bg-indigo-600 text-white font-bold px-4 py-2 rounded-lg hover:bg-indigo-700 flex items-center gap-1.5 transition cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Print / Save as PDF
          </button>
        </div>
      </div>

      {/* Compiled visual display table */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs print:border-none print:shadow-none">
        {/* Printable page header */}
        <div className="flex justify-between items-center pb-4 mb-6 border-b">
          <div>
            <h4 className="font-extrabold text-slate-900 text-base">WORKFORCE TRACKER ATTENDANCE LEDGER</h4>
            <p className="text-xs text-slate-400 font-medium">Compiled Date Limits: {startDate} to {endDate}</p>
          </div>
          <div className="text-right text-[10px] text-slate-400 font-mono">
            Generated Time: {new Date().toLocaleString()}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse font-medium text-slate-650">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider print:bg-white print:border-slate-300">
                <th className="py-2.5 px-4">Staff details</th>
                <th className="py-2.5 px-4">Operating Branch</th>
                <th className="py-2.5 px-4">Date</th>
                <th className="py-2.5 px-4 font-normal">Check-In stamp</th>
                <th className="py-2.5 px-4 font-normal">Check-Out stamp</th>
                <th className="py-2.5 px-4 text-right">Status Flag</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 print:divide-slate-200">
              {compiledLogs.map(rec => {
                const emp = getBriefEmployeeDetails(rec.employeeId);
                const br = getBriefBranchDetails(rec.branchId);

                return (
                  <tr key={rec.id} className="hover:bg-slate-50/20">
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-800">{emp?.name || 'Unknown'}</p>
                      <p className="text-[10px] text-slate-400 font-semibold uppercase">{emp?.designation || 'Staff member'}</p>
                    </td>
                    <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">{br?.name || 'Delhi cp'}</td>
                    <td className="py-3 px-4 font-mono text-slate-500">{rec.date}</td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-850 font-mono">{rec.checkInTime || '--'}</p>
                      {rec.checkInGPS && (
                        <span className="text-[8px] uppercase text-slate-400 font-bold block">
                          {rec.checkInGPS.status} Office
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-850 font-mono">{rec.checkOutTime || '--'}</p>
                      {rec.checkOutGPS && (
                        <span className="text-[8px] uppercase text-slate-400 font-bold block">
                          {rec.checkOutGPS.status} Office
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border ${
                        rec.status === 'present' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                        rec.status === 'late' ? 'bg-orange-50 text-orange-650 border-orange-100' :
                        rec.status === 'leave' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                        rec.status === 'work_trip' ? 'bg-sky-50 text-sky-700 border-sky-100' :
                        rec.status === 'remote' ? 'bg-purple-50 text-purple-700 border-purple-100' :
                        'bg-rose-50 text-rose-500 border-rose-100'
                      }`}>
                        {rec.status}
                      </span>
                    </td>
                  </tr>
                );
              })}

              {compiledLogs.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-slate-400 font-normal italic">
                    No matching compliance logs compiled under currently active criteria filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
