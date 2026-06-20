import React, { useState } from 'react';
import {
  Employee,
  Branch,
  AttendanceRecord,
  LeaveRequest,
  WorkTripRequest,
} from '../types';
import {
  Users,
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
  Search,
  MessageSquare,
  Sparkles,
  Info,
} from 'lucide-react';

interface ReportingManagerViewProps {
  currentManager: Employee;
  employees: Employee[];
  branches: Branch[];
  attendance: AttendanceRecord[];
  leaves: LeaveRequest[];
  trips: WorkTripRequest[];
  onAddEmployerRemarks: (attendanceId: string, remarks: string) => void;
  onRecommendLeave: (leaveId: string, remarks: string) => void;
  onRecommendTrip: (tripId: string, remarks: string) => void;
}

export default function ReportingManagerView({
  currentManager,
  employees,
  branches,
  attendance,
  leaves,
  trips,
  onAddEmployerRemarks,
  onRecommendLeave,
  onRecommendTrip,
}: ReportingManagerViewProps) {
  // Filters out employees who are assigned directly to this manager
  const assignedEmployees = employees.filter(emp => emp.reportingManagerId === currentManager.id);

  const [activeTab, setActiveTab] = useState<'roster' | 'recs'>('roster');
  const [empSearch, setEmpSearch] = useState('');

  // Remarks addition states
  const [remarksTargetId, setRemarksTargetId] = useState<string | null>(null);
  const [managerRemarksVal, setManagerRemarksVal] = useState('');

  const [recRemarksTargetId, setRecRemarksTargetId] = useState<string | null>(null);
  const [recommendRemarksText, setRecommendRemarksText] = useState('');

  const getTodayDateStr = () => {
    return new Date().toISOString().split('T')[0];
  };
  const todayStr = getTodayDateStr();

  // Filter attendance records of assigned employees today
  const getTodayStatus = (empId: string) => {
    return attendance.find(r => r.employeeId === empId && r.date === todayStr);
  };

  const handleSaveEvaluationRemarks = (attId: string) => {
    if (!managerRemarksVal.trim()) return;
    onAddEmployerRemarks(attId, managerRemarksVal);
    setRemarksTargetId(null);
    setManagerRemarksVal('');
    alert("Operational assessment remarks added to the attendance log.");
  };

  return (
    <div id="reporting-manager-root" className="max-w-7xl mx-auto px-4 py-8 text-xs">
      <div id="manager-header" className="bg-slate-900 text-white rounded-2xl border p-5 border-slate-800 shadow-lg mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Users className="w-5 h-5 text-amber-400" />
          <div>
            <h1 className="font-bold text-base tracking-tight">Manager Supervision Desk</h1>
            <p className="text-slate-400">Monitoring operations for {assignedEmployees.length} assigned logistics staff</p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('roster')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
              activeTab === 'roster' ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Team Roster Tracker
          </button>
          <button
            onClick={() => setActiveTab('recs')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition relative ${
              activeTab === 'recs' ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Review Recommendations
            {(leaves.filter(l => assignedEmployees.map(e=>e.id).includes(l.employeeId) && l.status === 'pending').length +
              trips.filter(t => assignedEmployees.map(e=>e.id).includes(t.employeeId) && t.status === 'pending').length) > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-rose-500 rounded-full h-4 w-4 text-[9px] font-bold text-white flex items-center justify-center font-mono">
                {leaves.filter(l => assignedEmployees.map(e=>e.id).includes(l.employeeId) && l.status === 'pending').length +
                 trips.filter(t => assignedEmployees.map(e=>e.id).includes(t.employeeId) && t.status === 'pending').length}
              </span>
            )}
          </button>
        </div>
      </div>

      {activeTab === 'roster' && (
        <div id="roster-workspace" className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <div>
                <h3 className="font-bold text-slate-800 text-sm">Assigned Logistics Team</h3>
                <p className="text-slate-400">Add operational comments and monitor location tracking in real-time</p>
              </div>
              <div className="relative">
                <span className="absolute left-2.5 top-2 text-slate-400">Search:</span>
                <input
                  type="text"
                  placeholder="Filter name..."
                  value={empSearch}
                  onChange={(e) => setEmpSearch(e.target.value)}
                  className="pl-14 pr-3.5 py-1 border border-slate-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {assignedEmployees
                .filter(e => e.name.toLowerCase().includes(empSearch.toLowerCase()))
                .map(emp => {
                  const todayLog = getTodayStatus(emp.id);
                  const branchText = branches.find(b => b.id === emp.branchId)?.name || 'Delhi';

                  return (
                    <div key={emp.id} className="border border-slate-100 rounded-xl p-4 bg-slate-50/25 flex flex-col justify-between gap-3 text-xs">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-bold text-slate-800">{emp.name}</h4>
                          <span className="text-[10px] text-slate-400 font-semibold uppercase">{emp.designation} • {branchText}</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase border ${
                          todayLog?.status === 'present' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                          todayLog?.status === 'late' ? 'bg-orange-50 text-orange-600 border-orange-100' :
                          'bg-rose-50 text-rose-500 border-rose-100'
                        }`}>
                          {todayLog?.status || 'no log today'}
                        </span>
                      </div>

                      <div className="bg-white border rounded-lg p-2.5 space-y-1 text-slate-500 text-[11px] font-medium">
                        {todayLog ? (
                          <>
                            <p>Check-In: <span className="font-bold text-slate-800">{todayLog.checkInTime || '--'}</span></p>
                            {todayLog.checkInGPS && (
                              <p className="text-[10px]">
                                Location: {todayLog.checkInGPS.address} ({todayLog.checkInGPS.status} office • {todayLog.checkInGPS.distanceFromOffice}m)
                              </p>
                            )}
                            {todayLog.employeeRemarks && (
                              <p className="border-t pt-1 mt-1 font-normal italic">Remarks: {todayLog.employeeRemarks}</p>
                            )}

                            {todayLog.employerRemarks && (
                              <p className="bg-amber-50 rounded p-1 text-[10px] text-amber-900 border border-amber-100 font-semibold">
                                Evaluation remarks: {todayLog.employerRemarks}
                              </p>
                            )}
                          </>
                        ) : (
                          <p className="text-center py-2 text-slate-400">Waiting for morning check-in stamp.</p>
                        )}
                      </div>

                      {todayLog && !todayLog.employerRemarks && (
                        <div className="border-t pt-2 mt-1">
                          {remarksTargetId === todayLog.id ? (
                            <div className="space-y-2">
                              <textarea
                                value={managerRemarksVal}
                                onChange={(e) => setManagerRemarksVal(e.target.value)}
                                placeholder="Enter operational notes, client audits remarks..."
                                className="w-full border p-2 rounded text-[11px]"
                                rows={2}
                              />
                              <div className="flex justify-end gap-1.5">
                                <button
                                  onClick={() => setRemarksTargetId(null)}
                                  className="px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded text-[10px]"
                                >
                                  Cancel
                                </button>
                                <button
                                  onClick={() => handleSaveEvaluationRemarks(todayLog.id)}
                                  className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded text-[10px]"
                                >
                                  Add Comments
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() => setRemarksTargetId(todayLog.id)}
                              className="text-[10px] font-bold text-amber-650 hover:text-amber-800 flex items-center gap-1"
                            >
                              <MessageSquare className="w-3.5 h-3.5" /> Eval Comments
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

              {assignedEmployees.length === 0 && (
                <p className="col-span-2 text-center text-slate-400 py-10">You have no staff assigned under your supervision.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'recs' && (
        <div id="review-recs-workspace" className="grid grid-cols-1 lg:grid-cols-2 gap-8 text-xs font-semibold">
          {/* Leaves endorsement queue */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
            <h4 className="font-bold text-slate-800 text-sm pb-1.5 border-b flex items-center gap-1.5">
              Leave Absences Review Center
            </h4>

            <div className="space-y-4">
              {leaves
                .filter(l => assignedEmployees.map(e => e.id).includes(l.employeeId) && l.status === 'pending')
                .map(l => (
                  <div key={l.id} className="border border-slate-150 rounded-xl p-4 bg-slate-50/40 text-slate-600">
                    <div className="flex justify-between items-start mb-2 border-b pb-1.5">
                      <div>
                        <p className="font-bold text-slate-800">{l.employeeName}</p>
                        <span className="text-[10px] font-bold text-indigo-650 capitalize">{l.leaveType} leave ({l.leaveCategory})</span>
                      </div>
                      <span className="font-mono text-slate-400">{l.startDate} to {l.endDate}</span>
                    </div>

                    <p className="mt-2 text-slate-800 font-normal"><span className="font-extrabold text-slate-550">Reason:</span> {l.reason}</p>

                    <div className="mt-3.5 pt-2 border-t flex flex-col gap-2">
                      <input
                        type="text"
                        placeholder="Add manager comments and endorse comments..."
                        value={recRemarksTargetId === l.id ? recommendRemarksText : ''}
                        onChange={(e) => {
                          setRecRemarksTargetId(l.id);
                          setRecommendRemarksText(e.target.value);
                        }}
                        className="w-full bg-white border p-2 rounded text-xs"
                      />
                      <div className="flex justify-end gap-1.5 font-bold text-white">
                        <button
                          onClick={() => {
                            if (!recommendRemarksText.trim()) {
                              alert("Please add assessment endorsement text before flagging.");
                              return;
                            }
                            onRecommendLeave(l.id, `Manager Rajesh endorsed: ${recommendRemarksText} — recommended for final approval.`);
                            setRecommendRemarksText('');
                            setRecRemarksTargetId(null);
                            alert("Endorsement logged. Sent for Owner check-in final approval sign-off.");
                          }}
                          className="bg-amber-600 hover:bg-amber-700 px-3 py-1 bg-amber-600 text-white rounded text-[10px] cursor-pointer"
                        >
                          Endorse & Recommendation Approval
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

              {leaves.filter(l => assignedEmployees.map(e => e.id).includes(l.employeeId) && l.status === 'pending').length === 0 && (
                <p className="text-slate-400 text-center py-10 font-normal">No pending team leave absences.</p>
              )}
            </div>
          </div>

          {/* Work Trips endorsement queue */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
            <h4 className="font-bold text-slate-800 text-sm pb-1.5 border-b">
              Work Trips Site Review Center
            </h4>

            <div className="space-y-4">
              {trips
                .filter(t => assignedEmployees.map(e => e.id).includes(t.employeeId) && t.status === 'pending')
                .map(t => (
                  <div key={t.id} className="border border-slate-150 rounded-xl p-4 bg-slate-50/40 text-slate-600">
                    <div className="flex justify-between items-start mb-2 border-b pb-1.5">
                      <div>
                        <p className="font-bold text-slate-800">{t.employeeName}</p>
                        <span className="text-[10px] text-slate-400">Destination: {t.destination}</span>
                      </div>
                      <span className="font-mono text-slate-400">{t.startDate} to {t.endDate}</span>
                    </div>

                    <div className="mt-2 text-slate-800 font-normal space-y-1.5">
                      <p><span className="font-extrabold text-slate-500">Trip Purpose:</span> {t.purpose}</p>
                      <p><span className="font-extrabold text-slate-500">Remarks:</span> {t.employeeRemarks}</p>
                    </div>

                    {t.photo && (
                      <div className="my-2.5 h-36 rounded overflow-hidden border">
                        <img src={t.photo} alt="Verification" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      </div>
                    )}

                    <div className="mt-3.5 pt-2 border-t flex flex-col gap-2">
                      <input
                        type="text"
                        placeholder="Add manager comments and endorse..."
                        value={recRemarksTargetId === t.id ? recommendRemarksText : ''}
                        onChange={(e) => {
                          setRecRemarksTargetId(t.id);
                          setRecommendRemarksText(e.target.value);
                        }}
                        className="w-full bg-white border p-2 rounded text-xs"
                      />
                      <div className="flex justify-end gap-1.5 font-bold text-white">
                        <button
                          onClick={() => {
                            if (!recommendRemarksText.trim()) {
                              alert("Please add assessment verification comments.");
                              return;
                            }
                            onRecommendTrip(t.id, `Manager Rajesh endorsed: ${recommendRemarksText} — verified work trip details.`);
                            setRecommendRemarksText('');
                            setRecRemarksTargetId(null);
                            alert("Endorsement logged successfully. Sent for final Owner sign-off.");
                          }}
                          className="bg-amber-600 hover:bg-amber-700 px-3 py-1 rounded text-[10px] cursor-pointer"
                        >
                          Endorse & Recommendation
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

              {trips.filter(t => assignedEmployees.map(e => e.id).includes(t.employeeId) && t.status === 'pending').length === 0 && (
                <p className="text-slate-400 text-center py-10 font-normal">No pending team work trips requested.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
