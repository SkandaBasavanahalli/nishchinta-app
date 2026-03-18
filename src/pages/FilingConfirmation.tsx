import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/useApp';
import { useToast } from '../components/useToast';
import { Card, Button } from '../components/ui';
import { cn } from '../lib/utils';
import { CheckCircle, ShieldCheck, Download, ArrowRight } from 'lucide-react';
import { downloadReceipt } from '../lib/receipt';
import { calculateTotals } from '../lib/pf-calc';
import logo from '../assets/logo.png';

export const FilingConfirmation = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const type = searchParams.get('type');
  const { state, setState } = useApp();
  const { toast } = useToast();
  const businessName = state.linkedAccounts.gstData?.lgnm || state.linkedAccounts.gstData?.tradeNam || 'Your Business';
  const gstin = state.linkedAccounts.gstData?.gstin;

  const handleDownloadReceipt = () => {
    if (type) {
      downloadReceipt(type, businessName, gstin, details.amountNumeric.toLocaleString(), details.ref, state.filingPeriod);
      toast('✓ Receipt downloaded', 'success');
    }
  };
  const [step, setStep] = useState(0);

  useEffect(() => {
    // Record the filing in global state when component mounts
    const currentGstKey = `gst-${state.filingPeriod.toLowerCase().replace(/\s+/g, '-')}`;
    const currentPfKey = `pf-${state.filingPeriod.toLowerCase().replace(/\s+/g, '-')}`;
    
    if (type === 'gst') {
      setState(prev => {
        if (prev.filedObligations.includes(currentGstKey)) return prev;
        return { ...prev, filedObligations: [...prev.filedObligations, currentGstKey] };
      });
    } else if (type === 'pf') {
      setState(prev => {
        if (prev.filedObligations.includes(currentPfKey)) return prev;
        return { ...prev, filedObligations: [...prev.filedObligations, currentPfKey] };
      });
    } else if (type === 'pcb') {
      setState(prev => {
        const pcbKey = 'pcb-q3-2026';
        if (prev.filedObligations.includes(pcbKey)) return prev;
        return { ...prev, filedObligations: [...prev.filedObligations, pcbKey] };
      });
    }

    // Progression animation — fast sequential checkmarks
    const timer1 = setTimeout(() => setStep(1), 400);
    const timer2 = setTimeout(() => setStep(2), 800);
    const timer3 = setTimeout(() => setStep(3), 1200);

    return () => { clearTimeout(timer1); clearTimeout(timer2); clearTimeout(timer3); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getDetails = () => {
    // Dynamic GST calc
    const gstData = state.linkedAccounts.accountingData;
    const hasDynamicGST = !!gstData;
    const gstOutputTax = hasDynamicGST ? gstData!.totalOutputTax : 0;
    const gstITC = hasDynamicGST ? gstData!.totalITC : 0;
    const gstGrossPayable = Math.max(0, gstOutputTax - gstITC);
    const gstUnclaimedITC = hasDynamicGST ? Math.round(gstITC * 0.1) : 0;
    const gstNetPayable = state.claimedITC ? Math.max(0, gstGrossPayable - gstUnclaimedITC) : gstGrossPayable;
    const excessITC = Math.max(0, gstITC - gstOutputTax);
    const finalGstAmount = hasDynamicGST ? (excessITC > 0 ? 0 : gstNetPayable) : 0;
    
    // Dynamic PF calc
    let finalPfAmount = 0;
    if (state.linkedAccounts.epfoData && state.linkedAccounts.epfoData.length > 0) {
      const totals = calculateTotals(state.linkedAccounts.epfoData);
      finalPfAmount = totals.grandTotal;
    }
    
    // Dynamic PCB calc
    const finalPcbAmount = state.earlyPCBPayment ? 7500 : 8500;
    
    // GST Overdue calc
    const overdueOriginalAmount = 31600;
    const overdueDaysLate = 57; 
    const overdueLateFee = Math.min(overdueDaysLate * 100, 5000); 
    const overdueInterest = Math.round(overdueOriginalAmount * 0.18 * (overdueDaysLate / 365)); 
    const overdueTotalPayable = overdueOriginalAmount + overdueLateFee + overdueInterest;

    switch (type) {
      case 'gst':
        return {
          title: `GST Return — ${state.filingPeriod}`,
          amount: `₹${finalGstAmount.toLocaleString()}`,
          amountNumeric: finalGstAmount,
          ref: 'GST2026072004492A',
          portal: 'GSTN Portal',
          color: 'text-gold',
          bgColor: 'bg-gold/10',
          borderColor: 'border-gold'
        };
      case 'gst-overdue':
        return {
          title: 'OVERDUE GST Return — January 2026',
          amount: `₹${overdueTotalPayable.toLocaleString()}`,
          amountNumeric: overdueTotalPayable,
          ref: 'GST2026011804492B',
          portal: 'GSTN Portal',
          color: 'text-urgent',
          bgColor: 'bg-urgent/10',
          borderColor: 'border-urgent'
        };
      case 'pf':
        return {
          title: `PF / ESI Contribution — ${state.filingPeriod}`,
          amount: `₹${finalPfAmount.toLocaleString()}`,
          amountNumeric: finalPfAmount,
          ref: 'EPFO-CRN-8942311',
          portal: 'EPFO India',
          color: 'text-amber',
          bgColor: 'bg-amber/10',
          borderColor: 'border-amber'
        };
      case 'pcb':
        return {
          title: 'PCB Fee — Q3 2026',
          amount: `₹${finalPcbAmount.toLocaleString()}`,
          amountNumeric: finalPcbAmount,
          ref: 'KSPCB-2026-Q3-00918',
          portal: 'KSPCB',
          color: 'text-success',
          bgColor: 'bg-success/10',
          borderColor: 'border-success'
        };
      default:
        return {
          title: 'Form Filed successfully',
          amount: '₹--',
          amountNumeric: 0,
          ref: 'REF-XXXX',
          portal: 'Govt Portal',
          color: 'text-white',
          bgColor: 'bg-white/10',
          borderColor: 'border-white'
        };
    }
  };

  const details = getDetails();

  return (
    <div className="min-h-screen bg-primary p-4 flex items-center justify-center animate-fade-in">
      <div className="w-full max-w-md">
        
        <Card className="p-8 text-center border-t-4 mb-6 relative overflow-hidden" style={{ borderTopColor: details.borderColor.replace('border-', '') }}>
          <div className={`absolute top-0 right-0 w-full h-32 ${details.bgColor} blur-3xl pointer-events-none opacity-50`} />

          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center border-2 border-success/30 relative">
              {step >= 3 ? (
                <CheckCircle className="text-success w-10 h-10 animate-fade-in" />
              ) : (
                <div className="w-8 h-8 border-4 border-success/30 border-t-success rounded-full animate-spin" />
              )}
            </div>
          </div>

          <div className="flex justify-center mb-4 opacity-50">
            <img src={logo} alt="Nishchinta" className="h-6 w-auto" />
          </div>

          <h1 className="text-2xl font-bold text-white mb-2">
            {step >= 3 ? 'Successfully Filed' : 'Processing Filing'}
          </h1>
          <p className="text-muted text-sm mb-8">
            {step >= 3 
              ? `Your return has been legally submitted to ${details.portal}.` 
              : 'Connecting securely to government servers...'}
          </p>

          <div className="space-y-4 text-left mb-8">
            <div className="flex items-center gap-3">
              <div className={cn("w-5 flex justify-center", step >= 1 ? "text-success" : "text-muted/50")}>
                {step >= 1 ? <CheckCircle size={18} /> : <div className="w-2 h-2 rounded-full bg-muted/50" />}
              </div>
              <span className={cn("text-sm", step >= 1 ? "text-white" : "text-muted")}>Payment validated</span>
            </div>
            
            <div className="flex items-center gap-3">
              <div className={cn("w-5 flex justify-center", step >= 2 ? "text-success" : "text-muted/50")}>
                {step >= 2 ? <CheckCircle size={18} /> : <div className="w-2 h-2 rounded-full bg-muted/50" />}
              </div>
              <span className={cn("text-sm", step >= 2 ? "text-white" : "text-muted")}>API payload accepted by {details.portal}</span>
            </div>
            
            <div className="flex items-center gap-3">
              <div className={cn("w-5 flex justify-center", step >= 3 ? "text-success" : "text-muted/50")}>
                {step >= 3 ? <CheckCircle size={18} /> : <div className="w-2 h-2 rounded-full bg-muted/50" />}
              </div>
              <span className={cn("text-sm", step >= 3 ? "text-white" : "text-muted")}>Blockchain receipt generated</span>
            </div>
          </div>

          {step >= 3 && (
            <div className="bg-card border border-border rounded-lg p-4 text-left animate-fade-in">
              <div className="text-xs text-muted mb-1">{details.title}</div>
              <div className={cn("text-xl font-bold mb-3", details.color)}>{details.amount}</div>
              
              <div className="flex justify-between items-center py-2 border-t border-border/50 text-sm">
                <span className="text-muted">Govt Ref No.</span>
                <span className="text-white font-mono">{details.ref}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-t border-border/50 text-sm">
                <span className="text-muted">Timestamp</span>
                <span className="text-white font-mono">{new Date().toLocaleString()}</span>
              </div>
            </div>
          )}
        </Card>

        {step >= 3 && (
          <div className="space-y-4 animate-fade-in" style={{ animationDelay: '0.2s', animationFillMode: 'both' }}>
            <div className="flex items-center justify-center gap-2 text-xs text-muted">
              <ShieldCheck size={14} className="text-success" />
              This filing is permanently logged and DPDP compliant.
            </div>

            <Button variant="outline" fullWidth className="flex items-center justify-center gap-2" onClick={handleDownloadReceipt}>
              <Download size={18} /> Download Receipt
            </Button>
            
            <Button variant={details.color === 'text-gold' ? 'gold' : details.color === 'text-amber' ? 'amber' : 'green'} fullWidth className="flex items-center justify-center gap-2 h-12 text-lg" onClick={() => navigate('/dashboard')}>
              Return to Dashboard <ArrowRight size={18} />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
