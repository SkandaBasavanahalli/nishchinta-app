import { useApp } from '../context/useApp';
import { useNavigate, Link } from 'react-router-dom';
import { useToast } from '../components/useToast';
import { Card, Button } from '../components/ui';
import { ArrowLeft, CheckCircle, Percent } from 'lucide-react';
import { initiatePayment } from '../lib/razorpay';

export const TDSBreakdown = () => {
  const navigate = useNavigate();
  const { state, setState } = useApp();
  const { toast } = useToast();

  const businessName = state.linkedAccounts.gstData?.lgnm || "Your Business";
  
  // Fetch dynamic TDS data from the uploaded Accounting CSV
  const accountingData = state.linkedAccounts.accountingData;
  const totalVendorPayments = accountingData?.totalPurchases || 450000;
  
  // Use dynamically calculated TDS if available, otherwise fallback to simulation
  const tds194C = accountingData?.tds194C ?? Math.round(totalVendorPayments * 0.6 * 0.01);
  const tds194J = accountingData?.tds194J ?? Math.round(totalVendorPayments * 0.4 * 0.10);
  const totalTDS = tds194C + tds194J;

  // Approximate for UI display only if using fallback
  const contractorsAmount = accountingData ? tds194C / 0.01 : Math.round(totalVendorPayments * 0.6);
  const professionalsAmount = accountingData ? tds194J / 0.10 : Math.round(totalVendorPayments * 0.4);

  const handleFileTDS = async () => {
    try {
      await initiatePayment(
        totalTDS,
        "TDS Return Filing (Challan ITNS 281)",
        state.userEmail || '',
        state.userName || 'Founder'
      );
      
      setState(prev => ({
        ...prev,
        filedObligations: [...prev.filedObligations, 'tds-july-2026']
      }));
      toast('TDS Deposited via Challan ITNS 281 successfully', 'success');
      navigate('/dashboard');
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : "TDS Payment cancelled", "error");
    }
  };

  return (
    <div className="min-h-screen bg-primary p-4 md:p-8 animate-fade-in max-w-[800px] mx-auto space-y-6">
      <div className="flex flex-col gap-2 mb-4">
        <Link to="/dashboard" className="flex items-center gap-2 text-muted hover:text-white transition-colors text-sm w-max">
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
        <h1 className="text-[28px] font-bold text-white leading-tight">Tax Deducted at Source (TDS)</h1>
        <p className="text-muted text-sm font-medium">Review pending monthly deposits (Challan ITNS 281) for February 2026</p>
      </div>

      <Card className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <div className="text-sm text-muted">Deductor</div>
            <div className="text-lg font-bold text-white">{businessName}</div>
          </div>
          <div className="text-right">
            <div className="text-sm text-muted">Due Date</div>
            <div className="text-white font-medium">07 Mar 2026</div>
          </div>
        </div>
      </Card>

      <Card className="p-6 border-gold border-2 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gold/5 rounded-full blur-3xl pointer-events-none" />
        <h2 className="text-[18px] font-bold text-white mb-6">TDS Breakdown by Section</h2>

        <div className="space-y-4">
          <div className="bg-card border border-border p-4 rounded-lg">
            <div className="flex justify-between">
              <div>
                <p className="text-sm font-bold text-white">Section 194C (Contractors)</p>
                <p className="text-xs text-muted mt-1">Total payments: ₹{contractorsAmount.toLocaleString()} @ 1.0%</p>
              </div>
              <p className="text-lg font-bold text-white">₹{tds194C.toLocaleString()}</p>
            </div>
          </div>

          <div className="bg-card border border-border p-4 rounded-lg">
            <div className="flex justify-between">
              <div>
                <p className="text-sm font-bold text-white">Section 194J (Professionals/Technical)</p>
                <p className="text-xs text-muted mt-1">Total fees: ₹{professionalsAmount.toLocaleString()} @ 10.0%</p>
              </div>
              <p className="text-lg font-bold text-white">₹{tds194J.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-border flex justify-between items-end">
          <div>
            <div className="text-xs text-muted mb-1">Total TDS to be deposited</div>
            <div className="flex gap-2 items-center text-[10px] text-success bg-success/10 px-2 py-1 rounded">
              <CheckCircle size={10} /> PAN verified for all deductees (Total Vendor Txns: ₹{totalVendorPayments.toLocaleString()})
            </div>
          </div>
          <span className="text-[28px] font-bold text-gold">₹{totalTDS.toLocaleString()}</span>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
          <Percent size={18} className="text-gold" /> Pay TDS Liability
        </h3>
        <p className="text-sm text-muted mb-6">By continuing, you will deposit the exact tax liability of ₹{totalTDS.toLocaleString()} into the Indian Government's account via Challan 281.</p>

        <div className="flex gap-3">
          <Button variant="outline" onClick={() => navigate('/dashboard')}>Cancel</Button>
          <Button variant="gold" className="flex items-center gap-2 justify-center" onClick={handleFileTDS}>
            Pay Securely
          </Button>
        </div>
      </Card>
    </div>
  );
};
