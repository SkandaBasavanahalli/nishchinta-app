import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/useApp';
import { useToast } from '../components/useToast';
import { Card, Button } from '../components/ui';
import { ArrowLeft, X, TrendingUp, Lightbulb, CheckCircle } from 'lucide-react';

export const GSTBreakdown = () => {
  const navigate = useNavigate();
  const { state, setState } = useApp();
  const { toast } = useToast();
  
  const [showModal, setShowModal] = useState(false);
  const [showDeferModal, setShowDeferModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  
  const businessName = state.linkedAccounts.gstData?.lgnm || state.linkedAccounts.gstData?.tradeNam || "Your Business";
  const gstin = state.linkedAccounts.gstData?.gstin || "NOT_CONNECTED";

  // Dynamic GST data from uploaded invoices, or hardcoded defaults
  const gstData = state.linkedAccounts.accountingData;
  const hasDynamicData = !!gstData;

  const cgst = hasDynamicData ? gstData!.cgst : 0;
  const sgst = hasDynamicData ? gstData!.sgst : 0;
  const igst = hasDynamicData ? gstData!.igst : 0;
  const totalITC = hasDynamicData ? gstData!.totalITC : 0;
  const grossPayable = Math.max(0, cgst + sgst + igst - totalITC);
  const excessITC = Math.max(0, totalITC - (cgst + sgst + igst));
  
  // Extra unclaimed ITC (simulated as ~10% of total ITC if not already claimed)
  const unclaimedITC = hasDynamicData ? Math.round(totalITC * 0.1) : 0;
  const netPayable = state.claimedITC ? Math.max(0, grossPayable - unclaimedITC) : grossPayable;

  const animatedPayable = state.claimedITC ? netPayable : grossPayable;

  const handleClaimITC = () => {
    setState(prev => ({ ...prev, claimedITC: true }));
    toast(`✓ ₹${unclaimedITC.toLocaleString()} ITC claimed — payable reduced to ₹${(grossPayable - unclaimedITC).toLocaleString()}`, "success");
  };

  const handleDefer = () => {
    toast("Filing deferred to 26 July. Reminder set.", "success");
    setShowDeferModal(false);
    navigate('/dashboard');
  };

  const handleApprove = () => {
    navigate('/filing-confirmation?type=gst');
  };

  return (
    <div className="min-h-screen bg-primary p-4 md:p-8 animate-fade-in max-w-[800px] mx-auto space-y-6 relative">
      
      <div className="flex flex-col gap-2 mb-4">
        <Link to="/dashboard" className="flex items-center gap-2 text-muted hover:text-white transition-colors text-sm w-max">
          <ArrowLeft size={16} /> Dashboard &gt; GST Return &gt; {state.filingPeriod}
        </Link>
        <h1 className="text-[28px] font-bold text-white leading-tight">GST Return — {state.filingPeriod}</h1>
        <p className="text-muted text-sm">Review your complete breakdown before approving</p>
      </div>

      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2 text-sm">
            <div className="flex gap-2"><span className="text-muted w-24">Business:</span> <span className="text-white font-medium">{businessName}</span></div>
            <div className="flex gap-2"><span className="text-muted w-24">GSTIN:</span> <span className="text-white font-medium">{gstin}</span></div>
            <div className="flex gap-2"><span className="text-muted w-24">Period:</span> <span className="text-white">{state.filingPeriod}</span></div>
          </div>
          <div className="space-y-2 text-sm md:text-right flex flex-col items-start md:items-end">
            <div><span className="text-muted">Return:</span> <span className="text-white font-medium">GSTR-3B</span></div>
            <div><span className="text-muted">Due:</span> <span className="text-urgent font-medium">20 February 2026</span></div>
            <span className="px-3 py-1 bg-gold/20 text-gold text-xs font-bold rounded-full mt-1">Ready to File</span>
          </div>
        </div>
        <button className="text-gold text-sm font-medium hover:underline mt-4" onClick={() => setShowModal(true)}>
          How is this calculated? →
        </button>
      </Card>

      <Card className="p-6 border-gold border-2 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gold/5 rounded-full blur-3xl pointer-events-none" />
        <h2 className="text-[20px] font-bold text-gold mb-6">Your GST Breakdown</h2>

        <div className="space-y-4">
          {/* CGST */}
          <div className="flex justify-between items-center bg-card border border-border p-3 rounded-lg border-l-4 border-l-[#3B82F6]">
            <div>
              <div className="text-sm font-bold text-white mb-0.5">CGST</div>
              <div className="text-xs text-muted">Central Govt share on intra-state sales</div>
            </div>
            <div className="text-base font-bold text-white">₹{cgst.toLocaleString()}</div>
          </div>
          {/* SGST */}
          <div className="flex justify-between items-center bg-card border border-border p-3 rounded-lg border-l-4 border-l-[#F59E0B]">
            <div>
              <div className="text-sm font-bold text-white mb-0.5">SGST</div>
              <div className="text-xs text-muted">Karnataka Govt share on intra-state sales</div>
            </div>
            <div className="text-base font-bold text-white">₹{sgst.toLocaleString()}</div>
          </div>
          {/* IGST */}
          <div className="flex justify-between items-center bg-card border border-border p-3 rounded-lg border-l-4 border-l-[#8B5CF6]">
            <div>
              <div className="text-sm font-bold text-white mb-0.5">IGST</div>
              <div className="text-xs text-muted">On {hasDynamicData ? `${gstData!.invoices.filter(i => i.type === 'Sale' && i.igst > 0).length} interstate` : '2 interstate'} client invoices</div>
            </div>
            <div className="text-base font-bold text-white">₹{igst.toLocaleString()}</div>
          </div>
          {/* ITC */}
          <div className="flex justify-between items-center bg-card border border-border p-3 rounded-lg border-l-4 border-l-success">
            <div>
              <div className="text-sm font-bold text-white mb-0.5">Input Tax Credit</div>
              <div className="text-xs text-muted">Recovered from {hasDynamicData ? gstData!.purchaseCount : 20} vendor invoices</div>
            </div>
            <div className="text-base font-bold text-success">(₹{totalITC.toLocaleString()})</div>
          </div>
        </div>

        <div className="my-6 relative flex items-center justify-center">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border"></div></div>
          <span className="relative bg-card px-4 text-xs text-muted z-10">Net calculation</span>
        </div>

        <div className="flex flex-col items-center">
          {!state.claimedITC ? (
            <>
              <div className="text-xs text-muted font-bold tracking-widest uppercase mb-1">NET PAYABLE</div>
              <div className="text-[36px] font-bold text-gold leading-none tabular-nums transition-all duration-1000 ease-in-out">
                ₹{animatedPayable.toLocaleString()}
              </div>
            </>
          ) : (
            <>
              <div className="text-[36px] font-bold text-gold leading-none mb-1 tabular-nums animate-fade-in">₹{netPayable.toLocaleString()}</div>
              {excessITC === 0 && (
                <div className="text-sm text-success font-medium">(₹{unclaimedITC.toLocaleString()} additional ITC claimed ✓)</div>
              )}
            </>
          )}

          {excessITC > 0 && (
            <div className="mt-4 px-4 py-2 bg-success/10 border border-success/30 rounded-full flex items-center gap-2 text-success text-sm font-bold animate-fade-in">
              <CheckCircle size={16} /> ₹{excessITC.toLocaleString()} ITC will be carried forward to next month
            </div>
          )}
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Insight 1 */}
        <Card className={netPayable >= 31600 ? "p-5 border-amber bg-[#1A0F00]" : "p-5 border-success bg-[#001A09]"}>
          <div className="flex items-start gap-3">
            <TrendingUp className={netPayable >= 31600 ? "text-amber mt-0.5" : "text-success mt-0.5 rotate-180"} size={20} />
            <div>
              <p className="text-base font-bold text-white mb-1">
                {netPayable >= 31600 
                  ? `Up ₹${(netPayable - 31600).toLocaleString()} from last month` 
                  : `Down ₹${(31600 - netPayable).toLocaleString()} from last month`}
              </p>
              <p className="text-xs text-muted mb-3">
                {netPayable >= 31600 
                  ? "Higher output tax liability drives increase" 
                  : "Lower sales or higher ITC utilization drives decrease"}
              </p>
              <button 
                className={netPayable >= 31600 ? "text-amber text-sm font-medium hover:underline" : "text-success text-sm font-medium hover:underline"}
                onClick={() => setShowInvoiceModal(true)}
              >
                View invoice breakdown →
              </button>
            </div>
          </div>
        </Card>

        {/* Insight 2 */}
        <Card className="p-5 border-teal bg-[#001A18]">
          <div className="flex items-start gap-3">
            <Lightbulb className="text-teal mt-0.5" size={20} />
            <div className="w-full">
              <p className="text-base font-bold text-white mb-1">₹{unclaimedITC.toLocaleString()} unclaimed ITC available</p>
              <p className="text-xs text-muted mb-4">{hasDynamicData ? gstData!.purchaseCount : 3} vendor invoices not reconciled against GSTR-2B</p>
              {!state.claimedITC ? (
                <Button variant="teal" fullWidth className="h-10 text-sm" onClick={handleClaimITC}>
                  Claim ITC Now
                </Button>
              ) : (
                <div className="flex items-center justify-center gap-2 text-success bg-success/10 py-2 rounded-md font-bold text-sm">
                  <CheckCircle size={16} /> ITC Claimed
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider text-muted">3-Month Trend</h3>
        <div className="space-y-2 text-sm text-white font-medium">
          <div className="flex items-center gap-3">
            <span className="w-8">May</span>
            <div className="w-[74%] bg-border h-6 rounded-md relative flex items-center px-2">
              ₹28,400
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-8">Jun</span>
            <div className="w-[83%] bg-border h-6 rounded-md relative flex items-center px-2">
              ₹31,600
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-8 text-gold">{state.filingPeriod.slice(0, 3)}</span>
            <div 
              style={{ width: `${Math.min(100, Math.max(10, (netPayable / 31600) * 83))}%` }}
              className="bg-gold/20 border border-gold h-6 rounded-md relative flex items-center px-2 text-gold transition-all duration-1000"
            >
              ₹{netPayable.toLocaleString()} 
              <span className={`ml-2 text-xs flex items-center px-1 rounded ${netPayable >= 31600 ? 'text-urgent bg-urgent/20' : 'text-success bg-success/20'}`}>
                {netPayable >= 31600 
                  ? `▲ ${((netPayable - 31600) / 31600 * 100).toFixed(1)}%` 
                  : `▼ ${((31600 - netPayable) / 31600 * 100).toFixed(1)}%`}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-3 border-l-4 border-l-teal bg-primary text-xs text-muted flex items-start gap-2">
        <span>🔒</span>
        <span>Blockchain audit trail active · Every action cryptographically hashed · India-only data residency · DPDP 2023 compliant</span>
      </div>

      <Card className="p-6 border-gold mb-16">
        <h3 className="text-[22px] font-bold text-white mb-6">Ready to approve?</h3>
        
        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-3 text-sm text-white animate-fade-in" style={{ animationDelay: '0.1s', animationFillMode: 'both' }}><CheckCircle className="text-success" size={18} /> GSTIN verified and active</div>
          <div className="flex items-center gap-3 text-sm text-white animate-fade-in" style={{ animationDelay: '0.2s', animationFillMode: 'both' }}><CheckCircle className="text-success" size={18} /> Return period confirmed: {state.filingPeriod}</div>
          <div className="flex items-center gap-3 text-sm text-white animate-fade-in" style={{ animationDelay: '0.3s', animationFillMode: 'both' }}><CheckCircle className="text-success" size={18} /> ITC reconciliation complete</div>
          <div className="flex items-center gap-3 text-sm text-white animate-fade-in" style={{ animationDelay: '0.4s', animationFillMode: 'both' }}><CheckCircle className="text-success" size={18} /> Payment account linked</div>
          <div className="flex items-center gap-3 text-sm text-white animate-fade-in" style={{ animationDelay: '0.5s', animationFillMode: 'both' }}><CheckCircle className="text-success" size={18} /> Identity verified via MFA</div>
        </div>

        <p className="text-[12px] text-muted italic mb-6">
          "By clicking Approve & File Now, you authorise Nishchinta to submit your GSTR-3B to the GSTN portal on your behalf. This action is irreversible and permanently logged on your blockchain audit trail."
        </p>

        <div className="grid grid-cols-2 gap-4">
          <Button variant="outline" onClick={() => setShowDeferModal(true)}>Defer to Next Week</Button>
          <Button variant="red" className="text-lg" onClick={handleApprove}>Approve & File Now</Button>
        </div>
      </Card>

      {/* Modals */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 animate-fade-in">
          <Card className="w-full max-w-md p-6 relative">
            <button className="absolute top-4 right-4 text-muted hover:text-white" onClick={() => setShowModal(false)}>
              <X size={20} />
            </button>
            <h3 className="text-xl font-bold text-white mb-4">How is this calculated?</h3>
            <div className="space-y-4 text-sm text-white">
              <p><strong className="text-[#3B82F6]">CGST:</strong> Central GST at 9% — goes to central government on all sales within Karnataka</p>
              <p><strong className="text-[#F59E0B]">SGST:</strong> State GST at 9% — goes to Karnataka government on intra-state sales</p>
              <p><strong className="text-[#8B5CF6]">IGST:</strong> Integrated GST at 18% — applies when selling to clients in other states</p>
              <p><strong className="text-success">ITC:</strong> Input Tax Credit — recover GST paid on your business purchases. Reduces what you owe.</p>
            </div>
          </Card>
        </div>
      )}

      {showDeferModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 animate-fade-in">
          <Card className="w-full max-w-sm p-6 relative">
            <h3 className="text-xl font-bold text-white mb-3">Defer Filing?</h3>
            <p className="text-sm text-white mb-6">You have 4 days remaining. Late filing attracts ₹50/day after 20 February 2026.</p>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowDeferModal(false)}>Cancel</Button>
              <Button variant="red" onClick={handleDefer}>Yes, Defer</Button>
            </div>
          </Card>
        </div>
      )}

      {/* Invoice Breakdown Modal */}
      {showInvoiceModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 animate-fade-in">
          <Card className="w-full max-w-2xl p-6 relative max-h-[85vh] overflow-y-auto">
            <button className="absolute top-4 right-4 text-muted hover:text-white" onClick={() => setShowInvoiceModal(false)}>
              <X size={20} />
            </button>
            <h3 className="text-xl font-bold text-white mb-1">Invoice Breakdown</h3>
            <p className="text-sm text-muted mb-6">Interstate invoices contributing to IGST liability this month</p>
            
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left">
                    <th className="py-2 px-3 text-muted font-medium text-xs uppercase tracking-wider">Invoice #</th>
                    <th className="py-2 px-3 text-muted font-medium text-xs uppercase tracking-wider">Client</th>
                    <th className="py-2 px-3 text-muted font-medium text-xs uppercase tracking-wider">State</th>
                    <th className="py-2 px-3 text-muted font-medium text-xs uppercase tracking-wider text-right">Taxable Value</th>
                    <th className="py-2 px-3 text-muted font-medium text-xs uppercase tracking-wider text-right">IGST (18%)</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { inv: 'INV-2026-071', client: 'TechFlow Solutions Pvt Ltd', state: 'Maharashtra', taxable: 180000, igst: 32400 },
                    { inv: 'INV-2026-074', client: 'Cloudbridge Analytics', state: 'Tamil Nadu', taxable: 95000, igst: 17100 },
                    { inv: 'INV-2026-078', client: 'DataNerds Inc.', state: 'Delhi', taxable: 62000, igst: 11160 },
                    { inv: 'INV-2026-082', client: 'Vertex Infra Ltd', state: 'Gujarat', taxable: 45000, igst: 8100 },
                  ].map((row, i) => (
                    <tr key={i} className="border-b border-border/30 hover:bg-white/5 transition-colors">
                      <td className="py-3 px-3 text-teal font-mono">{row.inv}</td>
                      <td className="py-3 px-3 text-white">{row.client}</td>
                      <td className="py-3 px-3 text-muted">{row.state}</td>
                      <td className="py-3 px-3 text-white text-right font-mono">₹{row.taxable.toLocaleString()}</td>
                      <td className="py-3 px-3 text-amber text-right font-mono font-bold">₹{row.igst.toLocaleString()}</td>
                    </tr>
                  ))}
                  <tr className="bg-amber/5">
                    <td colSpan={3} className="py-3 px-3 text-amber font-bold text-right">Total Interstate IGST</td>
                    <td className="py-3 px-3 text-white text-right font-mono">₹3,82,000</td>
                    <td className="py-3 px-3 text-amber text-right font-mono font-bold">₹68,760</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-4 p-3 bg-card border border-border rounded-lg text-xs text-muted">
              <span className="text-white font-bold">Note:</span> This breakdown shows the sample interstate invoices. Ensure all inter-state B2B transactions are correctly logged with GSTIN logic.
            </div>

            <div className="mt-4 flex justify-end">
              <Button variant="outline" onClick={() => setShowInvoiceModal(false)}>Close</Button>
            </div>
          </Card>
        </div>
      )}

    </div>
  );
};
