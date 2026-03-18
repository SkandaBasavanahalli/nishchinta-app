import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/useApp';
import { useToast } from '../components/useToast';
import { Card, Button } from '../components/ui';
import { ArrowLeft, AlertTriangle, Clock, X, CheckCircle, XCircle } from 'lucide-react';
import { initiatePayment } from '../lib/razorpay';

export const GSTBreakdownOverdue = () => {
  const navigate = useNavigate();
  const { state, setState } = useApp();
  const { toast } = useToast();
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const businessName = state.linkedAccounts.gstData?.lgnm || state.linkedAccounts.gstData?.tradeNam || "Arjun's SaaS Solutions Pvt. Ltd.";
  const gstin = state.linkedAccounts.gstData?.gstin || "29AARCA1234F1Z5";

  // January 2026 GST data (previous month — missed)
  const cgst = 12640;
  const sgst = 12640;
  const igst = 6320;
  const totalITC = 0; // Simplified — no ITC claimed for overdue
  const originalTax = cgst + sgst + igst - totalITC; // = ₹31,600

  // Penalty calculation
  const dueDate = new Date('2026-01-20');
  const today = new Date(); // use real today or simulated March 18
  const daysLate = Math.ceil((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
  
  // Late fee: ₹50/day CGST + ₹50/day SGST = ₹100/day, capped at ₹5,000
  const lateFee = Math.min(daysLate * 100, 5000);
  // Interest: 18% p.a. on unpaid tax
  const interest = Math.round(originalTax * 0.18 * (daysLate / 365));
  const totalPenalty = lateFee + interest;
  const totalPayable = originalTax + totalPenalty;

  const handleFileLateReturn = async () => {
    try {
      // Step 1: Trigger the real payment popup dynamically
      await initiatePayment(
        totalPayable,
        `GST January 2026 Return (GSTR-3B) with late fee`,
        state.userEmail || '',
        state.userName || 'Founder'
      );
      
      // Step 2: Payment was successful, store the transaction
      setState(prev => ({
        ...prev,
        filedObligations: [...prev.filedObligations, 'gst-january-2026']
      }));
      toast('Payment successful and Return filed with GSTN (Late)', 'success');
      navigate('/filing-confirmation?type=gst-overdue');
      setShowConfirmModal(false);
    } catch (err: unknown) {
      // User closed the window or payment failed
      toast(err instanceof Error ? err.message : "Payment cancelled", "error");
    }
  };

  return (
    <div className="min-h-screen bg-primary p-4 md:p-8 animate-fade-in max-w-[800px] mx-auto space-y-6 relative">
      
      <div className="flex flex-col gap-2 mb-4">
        <Link to="/dashboard" className="flex items-center gap-2 text-muted hover:text-white transition-colors text-sm w-max">
          <ArrowLeft size={16} /> Dashboard &gt; GST Return &gt; January 2026 (Overdue)
        </Link>
        <h1 className="text-[28px] font-bold text-white leading-tight flex items-center gap-3">
          <AlertTriangle className="text-urgent" size={28} />
          Overdue GST Return — January 2026
        </h1>
        <p className="text-urgent text-sm font-medium">{daysLate} days past deadline — penalties are being charged daily</p>
      </div>

      {/* Status Banner */}
      <div className="bg-urgent/10 border border-urgent/30 rounded-xl p-4 flex items-start gap-3">
        <XCircle className="text-urgent flex-shrink-0 mt-0.5" size={20} />
        <div>
          <p className="text-urgent font-bold text-sm mb-1">This return was due on 20 January 2026</p>
          <p className="text-sm text-muted">
            Under GST law, late filing attracts a fee of ₹50/day under CGST + ₹50/day under SGST (total ₹100/day), 
            capped at ₹5,000. Additionally, interest at 18% per annum is charged on the outstanding tax amount 
            from the due date until the date of payment.
          </p>
        </div>
      </div>

      {/* Business Info */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2 text-sm">
            <div className="flex gap-2"><span className="text-muted w-24">Business:</span> <span className="text-white font-medium">{businessName}</span></div>
            <div className="flex gap-2"><span className="text-muted w-24">GSTIN:</span> <span className="text-white font-medium">{gstin}</span></div>
            <div className="flex gap-2"><span className="text-muted w-24">Period:</span> <span className="text-white">January 2026</span></div>
          </div>
          <div className="space-y-2 text-sm md:text-right flex flex-col items-start md:items-end">
            <div><span className="text-muted">Return:</span> <span className="text-white font-medium">GSTR-3B</span></div>
            <div><span className="text-muted">Due Date:</span> <span className="text-urgent font-medium line-through">20 January 2026</span></div>
            <span className="px-3 py-1 bg-urgent/20 text-urgent text-xs font-bold rounded-full mt-1 animate-pulse">OVERDUE</span>
          </div>
        </div>
      </Card>

      {/* Tax Breakdown */}
      <Card className="p-6 border-amber border-2 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber/5 rounded-full blur-3xl pointer-events-none" />
        <h2 className="text-[20px] font-bold text-white mb-6">Tax Breakdown — January 2026</h2>

        <div className="space-y-4">
          <div className="flex justify-between items-center bg-card border border-border p-3 rounded-lg border-l-4 border-l-[#3B82F6]">
            <div>
              <div className="text-sm font-bold text-white mb-0.5">CGST</div>
              <div className="text-xs text-muted">Central Govt share on intra-state sales</div>
            </div>
            <div className="text-base font-bold text-white">₹{cgst.toLocaleString()}</div>
          </div>
          <div className="flex justify-between items-center bg-card border border-border p-3 rounded-lg border-l-4 border-l-[#F59E0B]">
            <div>
              <div className="text-sm font-bold text-white mb-0.5">SGST</div>
              <div className="text-xs text-muted">Karnataka Govt share on intra-state sales</div>
            </div>
            <div className="text-base font-bold text-white">₹{sgst.toLocaleString()}</div>
          </div>
          <div className="flex justify-between items-center bg-card border border-border p-3 rounded-lg border-l-4 border-l-[#8B5CF6]">
            <div>
              <div className="text-sm font-bold text-white mb-0.5">IGST</div>
              <div className="text-xs text-muted">On interstate client invoices</div>
            </div>
            <div className="text-base font-bold text-white">₹{igst.toLocaleString()}</div>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-border flex justify-between items-center">
          <span className="text-sm font-bold text-white">Original Tax Liability</span>
          <span className="text-lg font-bold text-white">₹{originalTax.toLocaleString()}</span>
        </div>
      </Card>

      {/* PENALTY BREAKDOWN */}
      <Card className="p-6 border-urgent border-2 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-urgent/5 rounded-full blur-3xl pointer-events-none" />
        <h2 className="text-[20px] font-bold text-urgent mb-2 flex items-center gap-2">
          <AlertTriangle size={22} /> Penalty Breakdown
        </h2>
        <p className="text-sm text-muted mb-6">Accumulated over {daysLate} days since the due date</p>

        <div className="space-y-4">
          {/* Late Fee */}
          <div className="flex justify-between items-center bg-card border border-urgent/20 p-4 rounded-lg">
            <div className="flex-1">
              <div className="text-sm font-bold text-white mb-1">Late Filing Fee</div>
              <div className="text-xs text-muted">₹50/day (CGST) + ₹50/day (SGST) = ₹100/day</div>
              <div className="text-xs text-muted mt-1">{daysLate} days × ₹100 = ₹{(daysLate * 100).toLocaleString()} {daysLate * 100 > 5000 ? '(capped at ₹5,000)' : ''}</div>
            </div>
            <div className="text-lg font-bold text-urgent">₹{lateFee.toLocaleString()}</div>
          </div>

          {/* Interest */}
          <div className="flex justify-between items-center bg-card border border-urgent/20 p-4 rounded-lg">
            <div className="flex-1">
              <div className="text-sm font-bold text-white mb-1">Interest on Tax</div>
              <div className="text-xs text-muted">18% per annum on ₹{originalTax.toLocaleString()}</div>
              <div className="text-xs text-muted mt-1">₹{originalTax.toLocaleString()} × 18% × ({daysLate}/365)</div>
            </div>
            <div className="text-lg font-bold text-urgent">₹{interest.toLocaleString()}</div>
          </div>
        </div>

        {/* Totals */}
        <div className="mt-6 space-y-3">
          <div className="flex justify-between items-center py-2 border-t border-border">
            <span className="text-sm text-muted">Original Tax</span>
            <span className="text-base font-medium text-white">₹{originalTax.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-t border-border">
            <span className="text-sm text-urgent font-medium">Total Penalty</span>
            <span className="text-base font-bold text-urgent">+ ₹{totalPenalty.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center py-3 border-t-2 border-urgent bg-urgent/5 px-3 rounded-lg">
            <span className="text-base font-bold text-white">TOTAL PAYABLE</span>
            <span className="text-[24px] font-bold text-urgent">₹{totalPayable.toLocaleString()}</span>
          </div>
        </div>
      </Card>

      {/* What could have been avoided */}
      <Card className="p-5 border-teal bg-[#001A18]">
        <div className="flex items-start gap-3">
          <Clock className="text-teal mt-0.5 flex-shrink-0" size={20} />
          <div>
            <p className="text-base font-bold text-white mb-1">Nishchinta would have prevented this</p>
            <p className="text-xs text-muted mb-3">
              With Nishchinta's automated reminders and one-click filing, this return would have been filed on time. 
              You would have saved <span className="text-teal font-bold">₹{totalPenalty.toLocaleString()}</span> in penalties.
            </p>
            <div className="flex gap-4 text-xs">
              <div className="flex items-center gap-1.5 text-teal">
                <CheckCircle size={12} /> 7-day advance reminder
              </div>
              <div className="flex items-center gap-1.5 text-teal">
                <CheckCircle size={12} /> 1-click auto-filing
              </div>
              <div className="flex items-center gap-1.5 text-teal">
                <CheckCircle size={12} /> Penalty prevention
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Action Buttons */}
      <Card className="p-6 border-urgent mb-16">
        <h3 className="text-[22px] font-bold text-white mb-4">File this overdue return</h3>
        
        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-3 text-sm text-white">
            <CheckCircle className="text-success" size={18} /> GSTIN verified and active
          </div>
          <div className="flex items-center gap-3 text-sm text-white">
            <CheckCircle className="text-success" size={18} /> Return period: January 2026
          </div>
          <div className="flex items-center gap-3 text-sm text-white">
            <AlertTriangle className="text-urgent" size={18} /> Late fee of ₹{lateFee.toLocaleString()} will be charged
          </div>
          <div className="flex items-center gap-3 text-sm text-white">
            <AlertTriangle className="text-urgent" size={18} /> Interest of ₹{interest.toLocaleString()} will be charged
          </div>
        </div>

        <p className="text-[12px] text-muted italic mb-6">
          "By clicking File Overdue Return, you authorise Nishchinta to submit your GSTR-3B for January 2026 to the 
          GSTN portal on your behalf, along with the applicable late fee and interest. This action is irreversible."
        </p>

        <div className="grid grid-cols-2 gap-4">
          <Button variant="outline" onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
          <Button variant="red" className="text-base flex items-center justify-center gap-2" onClick={() => setShowConfirmModal(true)}>
            <AlertTriangle size={18} /> File Overdue Return
          </Button>
        </div>
      </Card>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 animate-fade-in">
          <Card className="w-full max-w-md p-6 relative">
            <button className="absolute top-4 right-4 text-muted hover:text-white" onClick={() => setShowConfirmModal(false)}>
              <X size={20} />
            </button>
            <div className="text-center mb-6">
              <AlertTriangle className="text-urgent mx-auto mb-3" size={40} />
              <h3 className="text-xl font-bold text-white mb-2">Confirm Late Filing</h3>
              <p className="text-sm text-muted">You are about to file GST for January 2026 with:</p>
            </div>
            
            <div className="bg-card border border-border rounded-lg p-4 space-y-2 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-muted">Original Tax</span>
                <span className="text-white font-medium">₹{originalTax.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-urgent">Late Fee</span>
                <span className="text-urgent font-medium">₹{lateFee.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-urgent">Interest</span>
                <span className="text-urgent font-medium">₹{interest.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-base pt-2 border-t border-border font-bold">
                <span className="text-white">Total Debit</span>
                <span className="text-urgent">₹{totalPayable.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" fullWidth onClick={() => setShowConfirmModal(false)}>Cancel</Button>
              <Button variant="red" fullWidth onClick={handleFileLateReturn}>Confirm & File</Button>
            </div>
          </Card>
        </div>
      )}

    </div>
  );
};
