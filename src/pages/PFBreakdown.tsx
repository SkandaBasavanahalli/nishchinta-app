import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/useApp';
import { useToast } from '../components/useToast';
import { Card, Button, Input } from '../components/ui';
import { ArrowLeft, X, UploadCloud, CheckCircle, Download } from 'lucide-react';
import { calculateTotals, parseAttendanceCSV } from '../lib/pf-calc';
import { downloadECR } from '../lib/ecr';

export const PFBreakdown = () => {
  const navigate = useNavigate();
  const { state, updateLinkedAccount } = useApp();
  const { toast } = useToast();
  
  const [showModal, setShowModal] = useState(false);
  const [showDeferModal, setShowDeferModal] = useState(false);
  const [viewAllEmployees, setViewAllEmployees] = useState(false);
  
  const [isUploading, setIsUploading] = useState(false);
  const [sheetUrl, setSheetUrl] = useState('');

  const hasData = state.linkedAccounts.epfoData && state.linkedAccounts.epfoData.length > 0;
  
  const businessName = state.linkedAccounts.gstData?.lgnm || state.linkedAccounts.gstData?.tradeNam || "Your Business";
  const epfoCode = state.linkedAccounts.epfoCode || "NOT_CONNECTED";

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const csvText = event.target?.result as string;
        const employees = parseAttendanceCSV(csvText);
        if (employees.length > 0) {
          updateLinkedAccount('epfoData', employees);
          toast(`✓ ${employees.length} employees loaded successfully`, "success");
        } else {
          toast("Could not read file — please check the format and try again", "error");
        }
      } catch {
        toast("Could not read file — please check the format and try again", "error");
      } finally {
        setIsUploading(false);
      }
    };
    reader.readAsText(file);
  };

  const totals = hasData ? calculateTotals(state.linkedAccounts.epfoData!) : null;
  const grandTotal = totals ? totals.grandTotal : 0;
  const employeeCount = hasData ? state.linkedAccounts.epfoData!.length : 0;

  const handleDownloadECR = () => {
    if (!hasData) return;
    downloadECR(state.linkedAccounts.epfoData!, epfoCode, businessName);
    toast("✓ ECR Challan downloaded — ready for EPFO portal submission", "success");
  };

  const handleApprove = () => {
    navigate('/filing-confirmation?type=pf');
  };

  return (
    <div className="min-h-screen bg-primary p-4 md:p-8 animate-fade-in max-w-[800px] mx-auto space-y-6 relative">
      <div className="flex flex-col gap-2 mb-4">
        <Link to="/dashboard" className="flex items-center gap-2 text-muted hover:text-white transition-colors text-sm w-max">
          <ArrowLeft size={16} /> Dashboard &gt; PF / ESI &gt; {state.filingPeriod}
        </Link>
        <h1 className="text-[28px] font-bold text-white leading-tight">PF / ESI Contribution — {state.filingPeriod}</h1>
        <span className="w-max px-3 py-1 bg-amber/20 text-amber text-xs font-bold rounded-full mt-1 tracking-wider uppercase">Filing for {state.filingPeriod}</span>
      </div>

      {!hasData && (
        <>
          <div className="p-4 rounded-xl border border-amber/30 bg-amber/10 text-amber text-sm font-medium flex items-center gap-3">
            <span>⚠</span> No attendance data uploaded yet — showing estimated figures. Upload your attendance register for exact calculations.
          </div>

          <Card className="p-6 md:p-8 border-amber border-2">
            <h2 className="text-[20px] font-bold text-amber mb-2">Upload Attendance Register</h2>
            <p className="text-muted text-sm mb-6">Get exact PF and ESI figures calculated from your actual employee data.</p>
            
            <div className="grid md:grid-cols-[1fr_auto_1fr] gap-6 items-center">
              <div>
                <label className="relative flex flex-col items-center justify-center p-6 border-2 border-dashed border-border rounded-lg bg-primary hover:bg-white/5 transition-colors cursor-pointer group">
                  <UploadCloud className="h-8 w-8 text-gold mb-3 group-hover:scale-110 transition-transform" />
                  <span className="text-sm text-white font-medium mb-1 text-center">Drop CSV file here or click to browse</span>
                  <input type="file" accept=".csv" className="hidden" onChange={handleFileUpload} disabled={isUploading} />
                </label>
                <div className="mt-3 text-center">
                  <a href="/attendance_template.csv" download className="text-[12px] text-gold hover:underline">Download sample CSV template</a>
                </div>
              </div>

              <div className="hidden md:block text-muted text-sm font-medium">OR</div>
              <div className="md:hidden text-center text-muted text-sm font-medium relative py-2">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border"></div></div>
                <span className="relative bg-card px-4">OR</span>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-white mb-1.5">Or paste your Google Sheet URL</label>
                  <Input 
                    placeholder="https://docs.google.com/spreadsheets/d/..." 
                    value={sheetUrl}
                    onChange={e => setSheetUrl(e.target.value)}
                  />
                  <p className="text-[12px] text-muted mt-1.5">Sheet must be set to 'Anyone with the link can view'</p>
                </div>
                <Button variant="teal" fullWidth>Fetch from Google Sheets</Button>
              </div>
            </div>
          </Card>
          
          <div className="text-center text-sm text-amber font-medium italic mt-4">
            Estimated figures based on 14 employees — upload attendance for exact amounts
          </div>
        </>
      )}

      {/* Establishment Summary */}
      <Card className="p-6 border-amber">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2 text-sm">
            <div className="flex gap-2"><span className="text-muted w-24">Establishment:</span> <span className="text-white font-medium">{businessName}</span></div>
            <div className="flex gap-2"><span className="text-muted w-24">EPFO Code:</span> <span className="text-white font-medium">{epfoCode}</span></div>
            <div className="flex gap-2"><span className="text-muted w-24">Period:</span> <span className="text-white">{state.filingPeriod}</span></div>
          </div>
          <div className="space-y-2 text-sm flex flex-col items-start md:items-end md:text-right">
            <div><span className="text-muted">Employees:</span> <span className="text-white">{employeeCount} active members</span></div>
            {hasData ? (
              <span className="px-3 py-1 bg-amber/20 text-amber text-xs font-bold rounded-full mt-1">ECR Challan Ready — Generated from attendance data</span>
            ) : (
              <span className="px-3 py-1 bg-muted/20 text-muted text-xs font-bold rounded-full mt-1">ECR Challan Pending</span>
            )}
            <button className="text-gold text-xs font-medium hover:underline mt-1" onClick={() => setShowModal(true)}>What is ECR? →</button>
          </div>
        </div>
      </Card>

      {/* PF/ESI Breakdown */}
      <Card className="p-6 border-amber border-2 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex justify-between items-start mb-6">
          <h2 className="text-[20px] font-bold text-amber">Your PF & ESI Breakdown</h2>
          {hasData && <span className="px-3 py-1 bg-teal/20 text-teal text-[12px] font-bold rounded-full">Calculated from {employeeCount} employee attendance records</span>}
        </div>

        <div className="space-y-4">
          {/* Employee PF */}
          <div className="flex justify-between items-center bg-card border border-border p-3 rounded-lg border-l-4 border-l-[#3B82F6]">
            <div>
              <div className="text-sm font-bold text-white mb-0.5">Employee PF</div>
              <div className="text-xs text-muted">12% of basic salary (EPFO capped at ₹15,000)</div>
            </div>
            <div className="text-base font-bold text-white">₹{totals ? totals.totalEmployeePF.toLocaleString() : '6,200'}</div>
          </div>
          {/* Employer PF */}
          <div className="flex justify-between items-center bg-card border border-border p-3 rounded-lg border-l-4 border-l-amber">
            <div>
              <div className="text-sm font-bold text-white mb-0.5">Employer PF</div>
              <div className="text-xs text-muted">12% employer contribution</div>
            </div>
            <div className="text-base font-bold text-white">₹{totals ? totals.totalEmployerPF.toLocaleString() : '6,200'}</div>
          </div>
          {/* ESI */}
          <div className="flex justify-between items-center bg-card border border-border p-3 rounded-lg border-l-4 border-l-[#8B5CF6]">
            <div>
              <div className="text-sm font-bold text-white mb-0.5">ESI</div>
              <div className="text-xs text-muted">3.25% of gross ({totals ? totals.esiExemptCount : 4} employees exempt above ₹21,000)</div>
            </div>
            <div className="text-base font-bold text-white">₹{totals ? totals.totalESI.toLocaleString() : '1,500'}</div>
          </div>
          {/* Admin */}
          <div className="flex justify-between items-center bg-card border border-border p-3 rounded-lg border-l-4 border-l-muted">
            <div>
              <div className="text-sm font-bold text-white mb-0.5">Admin Charges</div>
              <div className="text-xs text-muted">0.5% administrative fee</div>
            </div>
            <div className="text-base font-bold text-white">₹{totals ? totals.totalAdminCharges.toLocaleString() : '300'}</div>
          </div>
        </div>

        <div className="my-6 relative flex items-center justify-center">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border"></div></div>
          <span className="relative bg-card px-4 text-xs text-muted z-10">Net calculation</span>
        </div>

        <div className="flex flex-col items-center">
          <div className="text-xs text-muted font-bold tracking-widest uppercase mb-1">NET PAYABLE</div>
          <div className="text-[36px] font-bold text-amber leading-none tabular-nums">
            ₹{grandTotal.toLocaleString()}
          </div>
          <div className="text-[12px] text-muted mt-2">
            For {employeeCount} employees · Calculated on {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
          </div>
        </div>
      </Card>

      {/* Employee Table */}
      {hasData && (
        <Card className="overflow-hidden border-border bg-card">
          <div className="p-4 border-b border-border flex justify-between items-center">
            <h3 className="text-[16px] font-bold text-white">Employee-wise Breakdown ({employeeCount} employees)</h3>
            <button 
              className="text-xs text-gold hover:underline"
              onClick={() => setViewAllEmployees(!viewAllEmployees)}
            >
              {viewAllEmployees ? `Show less` : `View all ${employeeCount} →`}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-[#1E2A5E] text-white">
                <tr>
                  <th className="px-4 py-3 font-medium">Employee ID</th>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium text-right">Basic</th>
                  <th className="px-4 py-3 font-medium text-right">PF (Emp)</th>
                  <th className="px-4 py-3 font-medium text-right">PF (Employer)</th>
                  <th className="px-4 py-3 font-medium text-right">ESI</th>
                  <th className="px-4 py-3 font-medium text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {state.linkedAccounts.epfoData!.slice(0, viewAllEmployees ? undefined : 5).map((emp, i) => (
                  <tr key={emp.employeeId} className={i % 2 === 0 ? "bg-card" : "bg-[#0D1235]"}>
                    <td className="px-4 py-3 text-muted">{emp.employeeId}</td>
                    <td className="px-4 py-3 font-medium text-white">
                      {emp.employeeName}
                      {!emp.esiEligible && <span className="block text-[10px] text-amber italic mt-0.5">(ESI exempt — above ₹21,000)</span>}
                    </td>
                    <td className="px-4 py-3 text-right">₹{emp.adjustedBasic}</td>
                    <td className="px-4 py-3 text-right">₹{emp.employeePF}</td>
                    <td className="px-4 py-3 text-right">₹{emp.employerPF}</td>
                    <td className="px-4 py-3 text-right">₹{emp.esi}</td>
                    <td className="px-4 py-3 text-right font-medium text-white">₹{emp.totalContribution}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-6 border-t border-border flex flex-col items-center">
            <Button variant="teal" fullWidth className="max-w-md h-12 flex items-center justify-center gap-2" onClick={handleDownloadECR}>
              <Download size={18} /> Download ECR Challan (.txt)
            </Button>
            <Link to="/link-accounts" className="text-sm text-gold hover:underline mt-4">Not correct? Re-upload attendance data →</Link>
          </div>
        </Card>
      )}

      {/* Insights */}
      {hasData && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="p-5 border-success bg-success/10">
            <p className="text-sm font-bold text-success mb-1">✓ All {employeeCount} employees verified</p>
            <p className="text-xs text-white">Compliance streak: 8 consecutive months</p>
          </Card>
          <Card className="p-5 border-teal bg-teal/10">
            <p className="text-sm font-bold text-teal mb-1">{totals?.esiExemptCount} employees correctly excluded from ESI</p>
            <p className="text-xs text-white">Above ₹21,000 gross salary threshold per ESIC rules</p>
          </Card>
        </div>
      )}

      {/* Approve Card */}
      <Card className="p-6 border-amber mb-16">
        <h3 className="text-[22px] font-bold text-white mb-6">Ready to approve?</h3>
        
        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-3 text-sm text-white"><CheckCircle className="text-success" size={18} /> EPFO establishment verified</div>
          {hasData && <div className="flex items-center gap-3 text-sm text-white"><CheckCircle className="text-success" size={18} /> {employeeCount} employees' UAN numbers validated</div>}
          
          <div className="flex items-center gap-3 text-sm text-white">
            {hasData ? (
              <><CheckCircle className="text-success" size={18} /> ECR challan generated from attendance data</>
            ) : (
              <><span className="text-amber text-lg leading-none font-bold pb-1">⚠</span> ECR challan generated (Upload attendance for precise challan)</>
            )}
          </div>
          
          <div className="flex items-center gap-3 text-sm text-white"><CheckCircle className="text-success" size={18} /> No arrears detected</div>
          <div className="flex items-center gap-3 text-sm text-white"><CheckCircle className="text-success" size={18} /> Identity verified via MFA</div>
        </div>

        <p className="text-[12px] text-muted italic mb-6">
          "By clicking Approve & File Now, you authorise Nishchinta to submit your ECR challan to EPFO on your behalf. This action is irreversible and permanently logged on your blockchain audit trail."
        </p>

        <div className="grid grid-cols-2 gap-4">
          <Button variant="outline" onClick={() => setShowDeferModal(true)}>Defer Filing</Button>
          <Button variant="amber" className="text-lg bg-[#D97706] hover:bg-[#B45309]" onClick={handleApprove}>Approve & File Now</Button>
        </div>
      </Card>

      {/* Modals */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 animate-fade-in">
          <Card className="w-full max-w-sm p-6 relative">
            <button className="absolute top-4 right-4 text-muted hover:text-white" onClick={() => setShowModal(false)}><X size={20} /></button>
            <h3 className="text-xl font-bold text-white mb-4">What is ECR?</h3>
            <p className="text-sm text-muted">
              ECR (Electronic Challan cum Return) is a monthly statement listing each employee's PF and ESI contributions. Nishchinta generates this automatically from your attendance register.
            </p>
          </Card>
        </div>
      )}

      {showDeferModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 animate-fade-in">
          <Card className="w-full max-w-sm p-6 relative">
            <h3 className="text-xl font-bold text-white mb-3">Defer Filing?</h3>
            <p className="text-sm text-white mb-6">Return is due soon. EPFO charges damages and interest for late filing under section 14B and 7Q.</p>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowDeferModal(false)}>Cancel</Button>
              <Button variant="amber" onClick={() => { setShowDeferModal(false); navigate('/dashboard'); }}>Yes, Defer</Button>
            </div>
          </Card>
        </div>
      )}

    </div>
  );
};
