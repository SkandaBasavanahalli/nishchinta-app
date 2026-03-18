import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/useApp';
import { Card, Button } from '../components/ui';
import { cn } from '../lib/utils';
import { CheckCircle, Lightbulb, BellRing, AlertTriangle, Clock, XCircle } from 'lucide-react';
import { calculateTotals } from '../lib/pf-calc';
import { downloadReceipt } from '../lib/receipt';

export const Dashboard = () => {
  const navigate = useNavigate();
  const { state } = useApp();
  const [expandedRows, setExpandedRows] = useState<Record<number, boolean>>({});

  const businessName = state.linkedAccounts.gstData?.lgnm || state.linkedAccounts.gstData?.tradeNam || 'Your Business';
  const gstin = state.linkedAccounts.gstData?.gstin;
  
  // Dynamic GST from accounting data
  const gstData = state.linkedAccounts.accountingData;
  const hasDynamicGST = !!gstData;
  const gstOutputTax = hasDynamicGST ? gstData!.totalOutputTax : 56000;
  const gstITC = hasDynamicGST ? gstData!.totalITC : 18000;
  const gstGrossPayable = Math.max(0, gstOutputTax - gstITC);
  const excessITC = Math.max(0, gstITC - gstOutputTax);
  const gstUnclaimedITC = hasDynamicGST ? Math.round(gstITC * 0.1) : 4200;
  const gstNetPayable = state.claimedITC ? Math.max(0, gstGrossPayable - gstUnclaimedITC) : gstGrossPayable;
  
  const finalGstAmount = hasDynamicGST ? (excessITC > 0 ? 0 : gstNetPayable) : 0;

  const toggleRow = (index: number) => {
    setExpandedRows(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const currentGstKey = `gst-${state.filingPeriod.toLowerCase().replace(/\s+/g, '-')}`;
  const currentPfKey = `pf-${state.filingPeriod.toLowerCase().replace(/\s+/g, '-')}`;
  
  const gstFiled = state.filedObligations.includes(currentGstKey);
  const pfFiled = state.filedObligations.includes(currentPfKey);
  const pcbFiled = state.filedObligations.some(o => o.startsWith('pcb-'));
  const tdsFiled = state.filedObligations.some(o => o.startsWith('tds-'));

  // ---- OVERDUE: GST January 2026 (missed deadline was 20 January 2026) ----
  const gstJanFiled = state.filedObligations.includes('gst-january-2026');
  const overdueOriginalAmount = 31600;
  // Penalty: Rs 50/day late fee (CGST) + Rs 50/day (SGST) = Rs 100/day total, capped at Rs 5000
  // Also 18% p.a. interest on tax amount from due date
  const overdueDaysLate = 26; // Filed on 16 July, was due 20 June = 26 days late
  const overdueLateFee = Math.min(overdueDaysLate * 100, 5000); // Rs 100/day, max Rs 5000
  const overdueInterest = Math.round(overdueOriginalAmount * 0.18 * (overdueDaysLate / 365)); // 18% p.a.
  const overdueTotalPenalty = overdueLateFee + overdueInterest;
  const overdueTotalPayable = overdueOriginalAmount + overdueTotalPenalty;

  // Dynamic GST from accounting data
  // (Moved logic above)
  
  const payableGST = excessITC > 0 ? '₹0' : `₹${gstNetPayable.toLocaleString()}`;
  const payablePCB = state.earlyPCBPayment ? '₹7,500' : '₹8,500';
  
  let pfAmount = "₹0";
  let pfEmployees = 0;
  if (state.linkedAccounts.epfoData && state.linkedAccounts.epfoData.length > 0) {
    const totals = calculateTotals(state.linkedAccounts.epfoData);
    pfAmount = `₹${totals.grandTotal.toLocaleString()}`;
    pfEmployees = state.linkedAccounts.epfoData.length;
  }

  // TDS dynamic calc
  const hasDynamicTDS = !!state.linkedAccounts.accountingData;
  const totalVendorPayments = state.linkedAccounts.accountingData?.totalPurchases || 450000;
  const tds194C = state.linkedAccounts.accountingData?.tds194C || Math.round(totalVendorPayments * 0.6 * 0.01);
  const tds194J = state.linkedAccounts.accountingData?.tds194J || Math.round(totalVendorPayments * 0.4 * 0.10);
  const tdsAmount = hasDynamicTDS ? (state.linkedAccounts.accountingData?.totalTDS || 0) : tds194C + tds194J;

  const unfiledCount = [!gstFiled, !pfFiled, !pcbFiled, !tdsFiled].filter(Boolean).length;
  const hasOverdue = !gstJanFiled;
  const urgentCount = (!gstFiled ? 1 : 0) + (!tdsFiled ? 1 : 0) + (hasOverdue ? 1 : 0);

  return (
    <div className="min-h-screen bg-primary p-4 md:p-8 animate-fade-in max-w-[1280px] mx-auto space-y-8">
      
      {/* OVERDUE ALERT BANNER */}
      {hasOverdue && (
        <div className="bg-urgent/10 border border-urgent/30 rounded-xl p-4 md:p-5 flex flex-col md:flex-row items-start md:items-center gap-4 animate-fade-in">
          <div className="flex items-center gap-3 flex-1">
            <div className="bg-urgent/20 p-2.5 rounded-full animate-pulse">
              <AlertTriangle className="text-urgent" size={24} />
            </div>
            <div>
              <p className="text-urgent font-bold text-base">Overdue: GST Return for January 2026</p>
              <p className="text-sm text-muted mt-0.5">
                Deadline was 20 January 2026 — {overdueDaysLate} days late — ₹{overdueTotalPenalty.toLocaleString()} in penalties accrued
              </p>
            </div>
          </div>
          <Button 
            variant="red" 
            className="whitespace-nowrap flex items-center gap-2"
            onClick={() => navigate('/gst-breakdown-overdue')}
          >
            <Clock size={16} /> File Now (with penalty)
          </Button>
        </div>
      )}

      {/* Hero Card */}
      <Card className="p-6 md:p-8 border-l-4 border-l-gold relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gold/5 rounded-full blur-3xl" />
        <h1 className="text-[28px] font-bold text-white mb-2">
          You have {unfiledCount} obligation{unfiledCount !== 1 && 's'} due this month
          {hasOverdue && <span className="text-urgent text-lg ml-2">+ 1 overdue</span>}
        </h1>
        <p className="text-sm text-muted mb-8">
          {hasOverdue 
            ? `1 OVERDUE obligation requires immediate action. Penalties are accumulating daily.`
            : urgentCount > 0 ? `${urgentCount} requires your attention in the next 4 days` : 'You are completely caught up for the week.'}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div>
            <div className="text-[24px] font-bold text-urgent border-b border-border pb-2 mb-2">₹{(hasDynamicGST ? (excessITC > 0 ? 0 : gstNetPayable) : 0) + (pfEmployees > 0 ? parseInt(pfAmount.replace(/\D/g, '')) : 0) + (tdsFiled ? 0 : tdsAmount) + (state.earlyPCBPayment ? 7500 : 8500)}</div>
            <div className="text-sm text-muted">Total due (this month)</div>
          </div>
          <div>
            <div className="text-[24px] font-bold text-teal border-b border-border pb-2 mb-2">₹{gstITC.toLocaleString()}</div>
            <div className="text-sm text-muted">ITC available</div>
          </div>
          {hasOverdue ? (
            <div>
              <div className="text-[24px] font-bold text-urgent border-b border-urgent/30 pb-2 mb-2">₹{overdueTotalPenalty.toLocaleString()}</div>
              <div className="text-sm text-urgent">Penalties accrued</div>
            </div>
          ) : (
            <div>
              <div className="text-[24px] font-bold text-success border-b border-border pb-2 mb-2">0</div>
              <div className="text-sm text-muted">Penalties this year</div>
            </div>
          )}
          {hasOverdue && (
            <div>
              <div className="text-[24px] font-bold text-amber border-b border-border pb-2 mb-2">₹100/day</div>
              <div className="text-sm text-muted">Daily penalty rate</div>
            </div>
          )}
        </div>
      </Card>

      {/* OVERDUE Card — GST January 2026 */}
      {!gstJanFiled ? (
        <Card className="p-6 border-2 border-urgent/50 bg-urgent/5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-urgent/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex justify-between items-start mb-4">
            <span className="px-3 py-1 bg-urgent/20 text-urgent text-[10px] font-bold rounded-full tracking-wider uppercase animate-pulse">
              OVERDUE — {overdueDaysLate} DAYS LATE
            </span>
            <span className="text-xs text-muted">Deadline was 20 Jan 2026</span>
          </div>
          
          <h2 className="text-[18px] font-bold text-white mb-1">GST Return (GSTR-3B) — January 2026</h2>
          <p className="text-sm text-muted mb-5">This return was due on 20 January 2026 and has not been filed.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
            {/* Original Amount */}
            <div className="bg-card border border-border rounded-lg p-3">
              <div className="text-xs text-muted mb-1">Original Tax</div>
              <div className="text-[20px] font-bold text-white">₹{overdueOriginalAmount.toLocaleString()}</div>
            </div>
            {/* Penalty Breakdown */}
            <div className="bg-card border border-urgent/20 rounded-lg p-3">
              <div className="text-xs text-urgent mb-1">Late Fee + Interest</div>
              <div className="text-[20px] font-bold text-urgent">₹{overdueTotalPenalty.toLocaleString()}</div>
              <div className="text-[11px] text-muted mt-1">
                Late fee: ₹{overdueLateFee.toLocaleString()} · Interest: ₹{overdueInterest.toLocaleString()}
              </div>
            </div>
            {/* Total Payable */}
            <div className="bg-urgent/10 border border-urgent/30 rounded-lg p-3">
              <div className="text-xs text-urgent mb-1">Total Payable Now</div>
              <div className="text-[20px] font-bold text-urgent">₹{overdueTotalPayable.toLocaleString()}</div>
              <div className="text-[11px] text-urgent/70 mt-1">Increasing by ₹100 every day</div>
            </div>
          </div>

          {/* Penalty Timeline */}
          <div className="bg-card border border-border rounded-lg p-4 mb-5">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <Clock size={14} className="text-urgent" /> Penalty Timeline
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-success" />
                <span className="text-muted w-28">20 Jan 2026</span>
                <span className="text-white">Due date — ₹31,600 payable</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-amber" />
                <span className="text-muted w-28">21 Jan 2026</span>
                <span className="text-amber">Missed! Late fee starts: ₹100/day (₹50 CGST + ₹50 SGST)</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-amber" />
                <span className="text-muted w-28">30 Jan 2026</span>
                <span className="text-muted">10 days late — ₹1,000 fee + ₹156 interest = <span className="text-amber font-medium">₹1,156</span></span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-urgent" />
                <span className="text-muted w-28">16 Feb 2026</span>
                <span className="text-white">Today — {overdueDaysLate} days late — <span className="text-urgent font-bold">₹{overdueTotalPenalty.toLocaleString()} penalty</span></span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-muted/30" />
                <span className="text-muted w-28">20 Feb 2026</span>
                <span className="text-muted">If still not filed → 30 days late → ~₹3,000 penalty</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-muted bg-card border border-border rounded-lg p-3 mb-5">
            <XCircle size={14} className="text-urgent flex-shrink-0" />
            <span>
              <strong className="text-white">GST Rule:</strong> Late fee is ₹50/day CGST + ₹50/day SGST = ₹100/day (max ₹5,000). 
              Interest at 18% p.a. on outstanding tax from the due date. Filing late also risks your compliance rating.
            </span>
          </div>

          <div className="flex gap-3">
            <Button 
              variant="red" 
              fullWidth 
              className="h-12 text-base flex items-center justify-center gap-2"
              onClick={() => navigate('/gst-breakdown-overdue')}
            >
              <AlertTriangle size={18} /> File Overdue Return Now
            </Button>
          </div>
        </Card>
      ) : (
        <Card className="p-6 flex flex-col h-full border-2 border-success/30 bg-success/5">
          <div className="flex justify-between items-start mb-4">
            <span className="px-3 py-1 bg-success/20 text-success text-[10px] font-bold rounded-full tracking-wider uppercase">FILED WITH PENALTY ✓</span>
          </div>
          <h2 className="text-[18px] font-bold text-white mb-1">GST Return (GSTR-3B) — January 2026</h2>
          <p className="text-sm text-muted mb-4">Period: January 2026</p>

          <div className="flex items-end gap-3 mb-4">
            <span className="text-[28px] font-bold leading-none text-success">
              ₹{overdueTotalPayable.toLocaleString()}
            </span>
          </div>
          <p className="text-success font-medium mb-1 flex items-center gap-2"><CheckCircle size={16} /> Submitting success</p>
          <p className="text-muted text-sm mb-4">Filed with late fee (₹{overdueLateFee.toLocaleString()}) and interest (₹{overdueInterest.toLocaleString()}) on 16 Feb 2026</p>
          
          <button className="text-gold text-sm hover:underline text-left font-medium" onClick={() => downloadReceipt('gst-overdue', businessName, gstin, overdueTotalPayable.toLocaleString(), 'GST2026061804492B')}>View Receipt →</button>
        </Card>
      )}

      {/* Obligations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* GST Card */}
        <Card className="p-6 flex flex-col h-full">
          <div className="flex justify-between items-start mb-4">
            {gstFiled ? (
              <span className="px-3 py-1 bg-success/20 text-success text-[10px] font-bold rounded-full tracking-wider uppercase">FILED ✓</span>
            ) : (
              <span className="px-3 py-1 bg-urgent/20 text-urgent text-[10px] font-bold rounded-full tracking-wider uppercase">DUE IN 4 DAYS</span>
            )}
          </div>
          <h2 className="text-[18px] font-bold text-white mb-1">GST Return (GSTR-3B) — {state.filingPeriod}</h2>
          <p className="text-sm text-muted mb-6">Period: {state.filingPeriod}</p>

          <div className="mb-6 flex-1">
            {!gstFiled ? (
              hasDynamicGST ? (
                <>
                  <div className="flex items-end gap-3 mb-2">
                    <span className={cn("text-[28px] font-bold leading-none", state.claimedITC || excessITC > 0 ? "text-gold" : "text-urgent")}>
                      {payableGST}
                    </span>
                    {state.claimedITC && excessITC === 0 && (
                      <span className="text-muted text-sm line-through mb-1">₹{gstGrossPayable.toLocaleString()}</span>
                    )}
                  </div>
                  <p className="text-sm text-muted mb-4">
                    {excessITC > 0 ? `₹${excessITC.toLocaleString()} ITC will be carried forward` : 'Monthly GST return — CGST, SGST, IGST breakdown ready'}
                  </p>
                  {!state.claimedITC && (
                    <div className="flex items-center gap-2 text-teal text-xs bg-teal/10 px-3 py-2 rounded-md">
                      <Lightbulb size={14} /> ₹{gstUnclaimedITC.toLocaleString()} unclaimed ITC detected
                    </div>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-3 py-4">
                  <p className="text-muted text-sm">Upload this month's invoices to calculate your exact GST liability and detect unclaimed ITC.</p>
                </div>
              )
            ) : (
              <div className="h-full flex flex-col justify-center">
                <p className="text-success font-medium mb-1 flex items-center gap-2"><CheckCircle size={16} /> Submitting success</p>
                <p className="text-muted text-sm">Filed on 19 Feb 2026</p>
                <button className="text-gold text-sm hover:underline mt-4 text-left font-medium" onClick={() => downloadReceipt('gst', businessName, gstin, finalGstAmount.toLocaleString(), 'GST2026072004492A')}>View Receipt →</button>
              </div>
            )}
          </div>

          {!gstFiled && (
            hasDynamicGST ? (
              <Button variant="red" fullWidth onClick={() => navigate('/gst-breakdown')}>Review & File</Button>
            ) : (
              <Button variant="outline" fullWidth onClick={() => navigate('/link-accounts')}>Upload Invoices Data</Button>
            )
          )}
        </Card>

        {/* PF Card */}
        <Card className="p-6 flex flex-col h-full">
          <div className="flex justify-between items-start mb-4">
            {pfFiled ? (
              <span className="px-3 py-1 bg-success/20 text-success text-[10px] font-bold rounded-full tracking-wider uppercase">FILED ✓</span>
            ) : (
              <span className="px-3 py-1 bg-amber/20 text-amber text-[10px] font-bold rounded-full tracking-wider uppercase">DUE IN 11 DAYS</span>
            )}
          </div>
          <h2 className="text-[18px] font-bold text-white mb-1">PF / ESI Contribution — {state.filingPeriod}</h2>
          <p className="text-sm text-muted mb-6">Period: {state.filingPeriod}</p>

          <div className="mb-6 flex-1">
            {!pfFiled ? (
              pfEmployees > 0 ? (
                <>
                  <div className="text-[28px] font-bold text-amber leading-none mb-2">{pfAmount}</div>
                  <p className="text-sm text-muted mb-4">PF & ESI for {pfEmployees} employees — ECR challan ready</p>
                  <div className="flex items-center gap-2 text-success text-xs bg-success/10 px-3 py-2 rounded-md">
                    <CheckCircle size={14} /> All employees verified — no arrears
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-3 py-4">
                  <p className="text-muted text-sm">Upload this month's attendance register to calculate PF and ESI contributions.</p>
                </div>
              )
            ) : (
              <div className="h-full flex flex-col justify-center">
                <p className="text-success font-medium mb-1 flex items-center gap-2"><CheckCircle size={16} /> Submitting success</p>
                <p className="text-muted text-sm">Filed on 14 Feb 2026</p>
                <button className="text-gold text-sm hover:underline mt-4 text-left font-medium" onClick={() => downloadReceipt('pf', businessName, gstin, parseInt(pfAmount.replace(/\D/g, '') || '0').toLocaleString(), 'EPFO-CRN-8942311')}>View Receipt →</button>
              </div>
            )}
          </div>

          {!pfFiled && (
            pfEmployees > 0 ? (
              <Button variant="amber" fullWidth onClick={() => navigate('/pf-breakdown')}>Review & File</Button>
            ) : (
              <Button variant="outline" fullWidth onClick={() => navigate('/link-accounts')}>Upload Attendance Data</Button>
            )
          )}
        </Card>

        {/* TDS Card */}
        <Card className="p-6 flex flex-col h-full border-t-4 border-t-urgent">
          <div className="flex justify-between items-start mb-4">
            {tdsFiled ? (
              <span className="px-3 py-1 bg-success/20 text-success text-[10px] font-bold rounded-full tracking-wider uppercase">FILED ✓</span>
            ) : (
              <span className="px-3 py-1 bg-urgent/20 text-urgent text-[10px] font-bold rounded-full tracking-wider uppercase animate-pulse">DUE IN 6 DAYS</span>
            )}
          </div>
          <h2 className="text-[18px] font-bold text-white mb-1">TDS Deposit (ITNS 281) — {state.filingPeriod}</h2>
          <p className="text-sm text-muted mb-6">Period: {state.filingPeriod}</p>

          <div className="mb-6 flex-1">
            {!tdsFiled ? (
              hasDynamicTDS ? (
                <>
                  <div className="text-[28px] font-bold text-urgent leading-none mb-2">₹{tdsAmount.toLocaleString()}</div>
                  <p className="text-sm text-muted mb-4">Sec 194C & 194J deductor liability calculated from vendor payments</p>
                  <div className="flex items-center gap-2 text-urgent text-xs bg-urgent/10 px-3 py-2 rounded-md">
                    <CheckCircle size={14} /> PAN verified for all deductees
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-3 py-4">
                  <p className="text-muted text-sm">Upload this month's accounts file to calculate your exact TDS liability.</p>
                </div>
              )
            ) : (
              <div className="h-full flex flex-col justify-center">
                <p className="text-success font-medium mb-1 flex items-center gap-2"><CheckCircle size={16} /> Deposited Successfully</p>
                <p className="text-muted text-sm">Challan generated</p>
              </div>
            )}
          </div>

          {!tdsFiled && (
            hasDynamicTDS ? (
              <Button variant="red" fullWidth onClick={() => navigate('/tds-breakdown')}>Review & Pay</Button>
            ) : (
              <Button variant="outline" fullWidth onClick={() => navigate('/link-accounts')}>Upload Accounts Data</Button>
            )
          )}
        </Card>

        {/* PCB Card */}
        <Card className="p-6 flex flex-col h-full">
          <div className="flex justify-between items-start mb-4">
            {pcbFiled ? (
              <span className="px-3 py-1 bg-success/20 text-success text-[10px] font-bold rounded-full tracking-wider uppercase">FILED ✓</span>
            ) : (
              <span className="px-3 py-1 bg-success/20 text-success text-[10px] font-bold rounded-full tracking-wider uppercase">DUE IN 28 DAYS</span>
            )}
          </div>
          <h2 className="text-[18px] font-bold text-white mb-1">Pollution Control Board Fee</h2>
          <p className="text-sm text-muted mb-6">Q3 2026</p>

          <div className="mb-6 flex-1">
            {!pcbFiled ? (
              <>
                <div className="text-[28px] font-bold text-success leading-none mb-2">{payablePCB}</div>
                <p className="text-sm text-muted mb-4">Karnataka PCB consent fee — Category B</p>
                <div className="flex items-center gap-2 text-success text-xs bg-success/10 px-3 py-2 rounded-md">
                  <CheckCircle size={14} /> No violations — renewal straightforward
                </div>
              </>
            ) : (
              <div className="h-full flex flex-col justify-center">
                <p className="text-success font-medium mb-1 flex items-center gap-2"><CheckCircle size={16} /> Submitting success</p>
                <p className="text-muted text-sm">Filed on 2 Feb 2026</p>
                <button className="text-gold text-sm hover:underline mt-4 text-left font-medium" onClick={() => downloadReceipt('pcb', businessName, gstin, state.earlyPCBPayment ? '7,500' : '8,500', 'KSPCB-2026-Q3-00918')}>View Receipt →</button>
              </div>
            )}
          </div>

          {!pcbFiled && (
            <Button variant="green" fullWidth onClick={() => navigate('/pcb-breakdown')}>Review & File</Button>
          )}
        </Card>

      </div>

      {/* Two Columns: Recent Activity & Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-end mb-2">
            <h3 className="text-[20px] font-bold text-white">Recent Activity</h3>
            <Link to="/audit-log" className="text-sm text-gold hover:underline font-medium">View Full Audit Trail →</Link>
          </div>
          <Card className="divide-y divide-border">
            {[
              { title: `PF Return — ${state.filingPeriod} — ${pfAmount} — Just now`, ref: `EPFO ref · hash 0x7f3a4b2c9d1e8f6a · Filed by ${state.userName ? state.userName.split(' ')[0] : 'User'} (MFA verified)` },
              { title: "GST GSTR-3B — January 2026 — ₹31,600 — 18 Jan 2026", ref: "GSTN ref GST2026061800423 · hash 0x3d...7e" },
              { title: "PCB Fee — Q2 2026 — ₹8,500 — 2 Apr 2026", ref: "KSPCB ref · renewal details · hash 0xab...f2" }
            ].map((activity, i) => (
              <div key={i} className="p-4 cursor-pointer hover:bg-white/5 transition-colors" onClick={() => toggleRow(i)}>
                <div className="flex justify-between items-center group">
                  <p className="text-sm text-white font-medium group-hover:text-gold transition-colors">{activity.title}</p>
                  <span className="text-xs text-success bg-success/10 px-2 py-1 rounded">Verified ✓</span>
                </div>
                {expandedRows[i] && (
                  <div className="mt-3 pt-3 border-t border-border/50 text-[12px] text-muted font-mono animate-fade-in">
                    {activity.ref}
                  </div>
                )}
              </div>
            ))}
          </Card>
        </div>

        <div className="space-y-4">
          <h3 className="text-[20px] font-bold text-white mb-2">Insights</h3>
          
          {/* Overdue alert insight */}
          {hasOverdue && !gstJanFiled && (
            <div 
              onClick={() => navigate('/gst-breakdown-overdue')}
              className="p-4 rounded-xl border border-urgent bg-card hover:bg-urgent/5 cursor-pointer transition-colors shadow-lg shadow-urgent/5 group"
            >
              <div className="flex items-start gap-3">
                <div className="bg-urgent/20 p-2 rounded-lg text-urgent group-hover:scale-110 transition-transform animate-pulse"><AlertTriangle size={20} /></div>
                <div>
                  <p className="text-white text-sm font-bold mb-1 group-hover:text-urgent transition-colors">Overdue GST — Act now</p>
                  <p className="text-[12px] text-muted">₹{overdueTotalPenalty.toLocaleString()} penalty — grows ₹100/day</p>
                </div>
              </div>
            </div>
          )}

          {/* Upcoming GST insight */}
          {!gstFiled && (
            <div 
              onClick={() => navigate('/gst-breakdown')}
              className="p-4 rounded-xl border border-gold bg-card hover:bg-gold/5 cursor-pointer transition-colors shadow-lg shadow-gold/5 group"
            >
              <div className="flex items-start gap-3">
                <div className="bg-gold/20 p-2 rounded-lg text-gold group-hover:scale-110 transition-transform"><BellRing size={20} /></div>
                <div>
                  <p className="text-white text-sm font-bold mb-1 group-hover:text-gold transition-colors">GST due in 4 days</p>
                  <p className="text-[12px] text-muted">
                    {hasDynamicGST ? `₹${payableGST} — Tap to review breakdown` : 'Upload invoices to calculate liability'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Unclaimed ITC insight */}
          {!gstFiled && hasDynamicGST && !state.claimedITC && gstUnclaimedITC > 0 && (
            <div 
              onClick={() => navigate('/gst-breakdown')}
              className="p-4 rounded-xl border border-teal bg-card hover:bg-teal/5 cursor-pointer transition-colors shadow-lg shadow-teal/5 group"
            >
              <div className="flex items-start gap-3">
                <div className="bg-teal/20 p-2 rounded-lg text-teal group-hover:scale-110 transition-transform"><Lightbulb size={20} /></div>
                <div>
                  <p className="text-white text-sm font-bold mb-1 group-hover:text-teal transition-colors">Unclaimed ITC</p>
                  <p className="text-[12px] text-muted">₹{gstUnclaimedITC.toLocaleString()} available — Claim before filing</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};
