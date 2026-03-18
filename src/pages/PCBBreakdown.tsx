import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/useApp';
import { useToast } from '../components/useToast';
import { Card, Button } from '../components/ui';
import { ArrowLeft, X, Lightbulb, CheckCircle } from 'lucide-react';

export const PCBBreakdown = () => {
  const navigate = useNavigate();
  const { state, setState } = useApp();
  const { toast } = useToast();
  
  const [showModal, setShowModal] = useState(false);
  const [showDeferModal, setShowDeferModal] = useState(false);
  
  const businessName = state.linkedAccounts.gstData?.lgnm || state.linkedAccounts.gstData?.tradeNam || "Arjun's SaaS Solutions Pvt. Ltd.";

  const handlePayEarly = () => {
    setState(prev => ({ ...prev, earlyPCBPayment: true }));
    toast("✓ ₹500 early payment discount applied", "success");
  };

  const handleApprove = () => {
    navigate('/filing-confirmation?type=pcb');
  };

  return (
    <div className="min-h-screen bg-primary p-4 md:p-8 animate-fade-in max-w-[800px] mx-auto space-y-6 relative">
      
      <div className="flex flex-col gap-2 mb-4">
        <Link to="/dashboard" className="flex items-center gap-2 text-muted hover:text-white transition-colors text-sm w-max">
          <ArrowLeft size={16} /> Dashboard &gt; PCB Fee &gt; Q3 2026
        </Link>
        <h1 className="text-[28px] font-bold text-white leading-tight">Pollution Control Board Fee — Q3 2026</h1>
        <span className="w-max px-3 py-1 bg-success/20 text-success text-xs font-bold rounded-full mt-1 tracking-wider uppercase">Due 15 March 2026</span>
      </div>

      <Card className="p-6 border-success">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2 text-sm">
            <div className="flex gap-2"><span className="text-muted w-24">Business:</span> <span className="text-white font-medium">{businessName}</span></div>
            <div className="flex gap-2"><span className="text-muted w-24">PCB Consent:</span> <span className="text-white font-medium">KAR-PCB-2019-00847</span></div>
            <div className="flex gap-2"><span className="text-muted w-24">Category:</span> <span className="text-white">B (Software / IT Services — low pollution risk)</span></div>
          </div>
          <div className="space-y-2 text-sm md:text-right flex flex-col items-start md:items-end">
            <div><span className="text-muted">Authority:</span> <span className="text-white font-medium">Karnataka State Pollution Control Board</span></div>
            <span className="px-3 py-1 bg-success/20 text-success text-xs font-bold rounded-full mt-1">Consent Valid — Renewal Due</span>
          </div>
        </div>
        <button className="text-success text-sm font-medium hover:underline mt-4" onClick={() => setShowModal(true)}>
          What is PCB consent? →
        </button>
      </Card>

      <Card className="p-6 border-success border-2 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-success/5 rounded-full blur-3xl pointer-events-none" />
        <h2 className="text-[20px] font-bold text-success mb-6">Your PCB Fee Breakdown</h2>

        <div className="space-y-4">
          {/* Base Fee */}
          <div className="flex justify-between items-center bg-card border border-border p-3 rounded-lg border-l-4 border-l-success">
            <div>
              <div className="text-sm font-bold text-white mb-0.5">Base Consent Fee</div>
              <div className="text-xs text-muted">Category B — Karnataka</div>
            </div>
            <div className="text-base font-bold text-white">₹6,000</div>
          </div>
          {/* Processing Fee */}
          <div className="flex justify-between items-center bg-card border border-border p-3 rounded-lg border-l-4 border-l-teal">
            <div>
              <div className="text-sm font-bold text-white mb-0.5">Processing Fee</div>
              <div className="text-xs text-muted">Administrative charges</div>
            </div>
            <div className="text-base font-bold text-white">₹1,500</div>
          </div>
          {/* Online Portal Fee */}
          <div className="flex justify-between items-center bg-card border border-border p-3 rounded-lg border-l-4 border-l-[#3B82F6]">
            <div>
              <div className="text-sm font-bold text-white mb-0.5">Online Portal Fee</div>
              <div className="text-xs text-muted">KSPCB online submission</div>
            </div>
            <div className="text-base font-bold text-white">₹500</div>
          </div>
          {/* Late Fee */}
          <div className="flex justify-between items-center bg-card border border-border p-3 rounded-lg border-l-4 border-l-muted">
            <div>
              <div className="text-sm font-bold text-white mb-0.5">Late Fee</div>
              <div className="text-xs text-success">Filing on time ✓</div>
            </div>
            <div className="text-base font-bold text-success">₹0</div>
          </div>
        </div>

        <div className="my-6 relative flex items-center justify-center">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border"></div></div>
          <span className="relative bg-card px-4 text-xs text-muted z-10">Net calculation</span>
        </div>

        <div className="flex flex-col items-center">
          <div className="text-xs text-muted font-bold tracking-widest uppercase mb-1">NET PAYABLE</div>
          
          {!state.earlyPCBPayment ? (
            <>
              <div className="text-[36px] font-bold text-success leading-none tabular-nums transition-all duration-1000 ease-in-out">
                ₹8,000
              </div>
              <div className="flex items-center gap-2 text-teal text-xs mt-3 bg-teal/10 px-3 py-2 rounded-md">
                <Lightbulb size={14} /> Pay before 1 Mar 2026 — portal fee waived — save ₹500
              </div>
            </>
          ) : (
            <>
              <div className="text-[36px] font-bold text-gold leading-none tabular-nums animate-fade-in">
                ₹7,500
              </div>
              <div className="text-sm text-success font-medium mt-2">₹500 early payment discount ✓</div>
            </>
          )}
        </div>
      </Card>

      {/* Compliance History and Documents */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-[16px] font-bold text-white mb-4">KSPCB Compliance History</h3>
          <div className="space-y-4 relative before:absolute before:inset-y-0 before:left-[11px] before:w-[2px] before:bg-border mb-4">
            {[
              { q: 'Q2 2026', amt: '₹8,500', date: '2 Apr' },
              { q: 'Q1 2026', amt: '₹8,500', date: '3 Jan' },
              { q: 'Q4 2024', amt: '₹8,500', date: '5 Oct' },
              { q: 'Q3 2024', amt: '₹8,500', date: '1 Jul' },
            ].map((h, i) => (
              <div key={i} className="relative flex items-center gap-4 pl-8">
                <div className="absolute left-0 w-6 h-6 rounded-full bg-primary border-2 border-border flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-success"></div>
                </div>
                <div className="text-sm text-white font-medium">{h.q}</div>
                <div className="text-sm text-muted">{h.amt} — {h.date}</div>
                <div className="text-xs text-success ml-auto">✓ On time</div>
              </div>
            ))}
          </div>
          <div className="inline-block px-3 py-1 bg-gold/10 text-gold text-xs font-bold rounded-full">🎯 4 consecutive on-time payments</div>
        </Card>

        <Card className="p-6">
          <h3 className="text-[16px] font-bold text-white mb-4">Auto-fetched Documents</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm text-white">
              <CheckCircle className="text-success" size={18} /> Form 4A (Consent application)
              <span className="ml-auto px-2 py-0.5 bg-teal/20 text-teal text-[10px] uppercase font-bold rounded">Auto-filled</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-white">
              <CheckCircle className="text-success" size={18} /> Previous consent cert <span className="ml-auto text-xs text-muted">From vault</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-white">
              <CheckCircle className="text-success" size={18} /> Site plan and layout <span className="ml-auto text-xs text-muted">On file</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-white">
              <CheckCircle className="text-success" size={18} /> Process flow chart <span className="ml-auto text-xs text-muted">On file</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-white">
              <CheckCircle className="text-success" size={18} /> Utility bills <span className="ml-auto text-xs text-muted">From linked accounts</span>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-5 border-success bg-success/10">
          <div className="flex items-start gap-3">
            <div>
              <p className="text-sm font-bold text-success mb-1">Category B confirmed — lowest fee tier for IT</p>
              <p className="text-xs text-white">₹3,200 savings vs Category A</p>
            </div>
          </div>
        </Card>

        <Card className="p-5 border-teal bg-teal/10">
          <div className="flex items-start gap-3">
            <div className="w-full">
              <p className="text-sm font-bold text-teal mb-3">💡 Early payment available — save ₹500</p>
              {!state.earlyPCBPayment ? (
                <Button variant="teal" fullWidth className="h-8 text-xs font-bold" onClick={handlePayEarly}>
                  Pay Early — Save ₹500
                </Button>
              ) : (
                <div className="flex items-center justify-center gap-2 text-successfont-bold text-xs bg-success/20 py-1.5 rounded text-success">
                  <CheckCircle size={14} /> Early Payment Selected
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider text-muted">Trend</h3>
        <div className="space-y-2 text-sm text-white font-medium flex items-center justify-between mx-auto flex-wrap">
          <div className="text-muted">Q1: ₹8,500</div>
          <div className="text-muted">Q2: ₹8,500</div>
          <div className={state.earlyPCBPayment ? "text-gold flex items-center gap-2 font-bold" : "text-white flex items-center gap-2"}>
            Q3: {state.earlyPCBPayment ? '₹7,500' : '₹8,000'}
            {state.earlyPCBPayment && <span className="text-xs bg-gold/20 px-1 rounded">▼ Early discount</span>}
          </div>
        </div>
      </div>

      <Card className="p-6 border-success mb-16 mt-8">
        <h3 className="text-[22px] font-bold text-white mb-6">Ready to approve?</h3>
        
        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-3 text-sm text-white animate-fade-in"><CheckCircle className="text-success" size={18} /> KSPCB establishment verified</div>
          <div className="flex items-center gap-3 text-sm text-white animate-fade-in"><CheckCircle className="text-success" size={18} /> Category B confirmed</div>
          <div className="flex items-center gap-3 text-sm text-white animate-fade-in"><CheckCircle className="text-success" size={18} /> All documents auto-fetched</div>
          <div className="flex items-center gap-3 text-sm text-white animate-fade-in"><CheckCircle className="text-success" size={18} /> No violations on record</div>
          <div className="flex items-center gap-3 text-sm text-white animate-fade-in"><CheckCircle className="text-success" size={18} /> Identity verified via MFA</div>
        </div>

        <p className="text-[12px] text-muted italic mb-6">
          "By clicking Approve & File Now, you authorise Nishchinta to submit your PCB consent renewal to KSPCB on your behalf. Permanently logged on your blockchain audit trail."
        </p>

        <div className="grid grid-cols-2 gap-4">
          <Button variant="outline" onClick={() => setShowDeferModal(true)}>Defer Filing</Button>
          <Button variant="green" className="text-lg bg-[#10B981] hover:bg-[#059669]" onClick={handleApprove}>Approve & File Now</Button>
        </div>
      </Card>

      {/* Modals */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 animate-fade-in">
          <Card className="w-full max-w-sm p-6 relative">
            <button className="absolute top-4 right-4 text-muted hover:text-white" onClick={() => setShowModal(false)}><X size={20} /></button>
            <h3 className="text-xl font-bold text-white mb-4">What is PCB consent?</h3>
            <p className="text-sm text-muted">
              Even IT and SaaS companies require a Consent to Operate from the Pollution Control Board. Category B businesses pay a quarterly consent fee. Nishchinta tracks and files this automatically.
            </p>
          </Card>
        </div>
      )}

      {showDeferModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 animate-fade-in">
          <Card className="w-full max-w-sm p-6 relative">
            <h3 className="text-xl font-bold text-white mb-3">Defer Filing?</h3>
            <p className="text-sm text-white mb-6">You have 28 days remaining before KSPCB late fees apply.</p>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowDeferModal(false)}>Cancel</Button>
              <Button variant="green" onClick={() => { setShowDeferModal(false); navigate('/dashboard'); }}>Yes, Defer</Button>
            </div>
          </Card>
        </div>
      )}

    </div>
  );
};
