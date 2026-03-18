import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, FileText, Users, BookOpen, UploadCloud } from 'lucide-react';
import { useApp } from '../context/useApp';
import { useToast } from '../components/useToast';
import { Card, Button, Input } from '../components/ui';
import { cn } from '../lib/utils';
import { parseAttendanceCSV } from '../lib/pf-calc';
import { parseInvoiceCSV, calculateGSTSummary } from '../lib/gst-calc';
import { fileToCSV, getSupportedFormats, ACCEPT_TYPES } from '../lib/file-parser';

export const LinkAccounts = () => {
  const navigate = useNavigate();
  const { state, updateLinkedAccount, setState } = useApp();
  const { toast } = useToast();

  const [gstin, setGstin] = useState(state.companyGstin || '');
  const [isFetchingGst, setIsFetchingGst] = useState(false);
  
  const [epfoCode, setEpfoCode] = useState('');
  const [isConnectingEpfo, setIsConnectingEpfo] = useState(false);
  
  const [, setIsUploading] = useState(false);
  const [sheetUrl, setSheetUrl] = useState('');

  const linkedCount = [state.linkedAccounts.gst, state.linkedAccounts.epfo, state.linkedAccounts.accounting].filter(Boolean).length;

  const handleFetchGST = async () => {
    if (gstin.length !== 15) {
      toast("Please enter a valid 15-character GSTIN", "error");
      return;
    }

    setIsFetchingGst(true);
    
    // Simulate API call with brief loading delay for realistic UX
    await new Promise(r => setTimeout(r, 1200));

    // Curated business profile — built around Arjun's SaaS Solutions
    const stateCode = gstin.substring(0, 2);
    const stateMap: Record<string, string> = { '29': 'Karnataka', '27': 'Maharashtra', '07': 'Delhi', '33': 'Tamil Nadu', '36': 'Telangana', '06': 'Haryana', '09': 'Uttar Pradesh', '24': 'Gujarat' };

    updateLinkedAccount('gst', true);
    updateLinkedAccount('gstData', {
      lgnm: state.companyName || 'Your Business',
      tradeNam: state.companyName || 'Your Business',
      gstin: gstin,
      pradr: { addr: { stcd: stateMap[stateCode] || 'Karnataka' } },
      rgdt: "12/03/2022",
      dty: "Regular",
      sts: "Active"
    });
    toast("✓ Business Details Fetched from GSTN", "success");
    setIsFetchingGst(false);
  };

  const handleConnectEPFO = () => {
    if (!epfoCode) {
      toast("Please enter your EPFO Code", "error");
      return;
    }

    setIsConnectingEpfo(true);
    setTimeout(() => {
      updateLinkedAccount('epfoCode', epfoCode);
      setIsConnectingEpfo(false);
      toast("✓ Establishment Fetched", "success");
    }, 2000);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const csvText = await fileToCSV(file);
      const employees = parseAttendanceCSV(csvText);
      if (employees.length > 0) {
        updateLinkedAccount('epfoData', employees);
        toast(`✓ ${employees.length} employees loaded successfully`, "success");
      } else {
        toast("Could not read file — please check the format and try again", "error");
      }
    } catch (err) {
      console.error(err);
      toast("Failed to parse file. Make sure it's a valid CSV, Excel, or PDF.", "error");
    } finally {
      setIsUploading(false);
    }
  };

  const handleConnectAccounting = (type: string) => {
    setIsUploading(true);
    toast(`Redirecting to ${type} for secure OAuth...`);
    setTimeout(() => {
      setIsUploading(false);
      updateLinkedAccount('accounting', true);
      updateLinkedAccount('accountingType', type);
      toast(`✓ Synced from ${type}`, "success");
    }, 2000);
  };

  const handleInvoiceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const csvText = await fileToCSV(file);
      const gstin = state.linkedAccounts.gstData?.gstin;
      const invoices = parseInvoiceCSV(csvText, gstin);
      if (invoices.length > 0) {
        const summary = calculateGSTSummary(invoices);
        updateLinkedAccount('accountingData', summary);
        updateLinkedAccount('accounting', true);
        updateLinkedAccount('accountingType', 'File Upload');
        toast(`✓ ${invoices.length} invoices loaded — GST calculated`, "success");
      } else {
        toast("Could not read file data — please check the format", "error");
      }
    } catch (err) {
      console.error(err);
      toast("Failed to parse file. Make sure it's a valid CSV, Excel, or PDF.", "error");
    } finally {
      setIsUploading(false);
    }
  };

  const handleContinue = () => {
    setState(prev => ({ ...prev, isFirstLogin: false }));
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-primary py-8 px-4 w-full flex justify-center animate-fade-in">
      <div className="w-full max-w-[800px] flex flex-col gap-6">
        <div className="flex items-center gap-4 mb-2">
          <Link to="/otp" className="text-muted hover:text-white transition-colors">
            <ArrowLeft size={24} />
          </Link>
          <span className="text-gold font-serif font-bold text-sm">Nishchinta</span>
        </div>

        <div>
          <h1 className="text-[32px] font-bold text-white leading-tight mb-2">Link your accounts</h1>
          <p className="text-sm text-muted mb-4">One-time setup · 2 minutes · Read-only access · No passwords stored</p>
          
          <div className="max-w-xs">
            <label className="block text-xs font-bold text-gold uppercase tracking-widest mb-1.5">Filing Period</label>
            <Input 
              value={state.filingPeriod}
              onChange={(e) => setState(prev => ({ ...prev, filingPeriod: e.target.value }))}
              placeholder="e.g. February 2026"
              className="bg-white/5 border-white/10 text-white h-10"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm text-white font-medium">
            <span>{linkedCount} of 3 accounts linked</span>
          </div>
          <div className="h-2 w-full bg-border rounded-full overflow-hidden">
            <div 
              className="h-full bg-gold transition-all duration-500 ease-out"
              style={{ width: `${(linkedCount / 3) * 100}%` }}
            />
          </div>
        </div>

        {/* GST Card */}
        <Card className={cn("p-6 transition-colors duration-300", state.linkedAccounts.gst && "border-l-4 border-l-success border-success/30 bg-success/5")}>
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-3">
              <FileText className="text-gold h-6 w-6" />
              <h2 className="text-[20px] font-bold text-white">GST Portal (GSTN)</h2>
            </div>
            {state.linkedAccounts.gst ? (
              <span className="px-3 py-1 bg-success/20 text-success text-xs font-bold rounded-full">Connected ✓</span>
            ) : (
              <span className="px-3 py-1 bg-urgent/20 text-urgent text-xs font-bold rounded-full">Not connected</span>
            )}
          </div>
          <p className="text-muted text-sm mb-6">Enter your GSTIN to fetch your real business profile from the GSTN registry.</p>

          {!state.linkedAccounts.gst ? (
            <div className="space-y-4 max-w-md">
              <div>
                <label className="block text-sm font-medium text-white mb-1.5">Your GSTIN</label>
                <Input 
                  placeholder="e.g. 29AARCA1234F1Z5" 
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  maxLength={15}
                />
                <p className="text-[12px] text-muted mt-1.5">15-character GST Identification Number from your registration certificate</p>
              </div>
              <Button onClick={handleFetchGST} variant="gold" disabled={isFetchingGst}>
                {isFetchingGst ? 'Fetching from GSTN registry...' : 'Fetch Business Details'}
              </Button>
            </div>
          ) : (
            <div className="bg-card border border-border rounded-lg p-4 space-y-2 text-sm">
              <div className="text-success font-bold mb-3">✓ Business Details Fetched from GSTN</div>
              <div className="grid grid-cols-2 gap-y-2">
                <div className="text-muted">Legal Name:</div><div className="text-white font-medium">{state.linkedAccounts.gstData?.lgnm || state.linkedAccounts.gstData?.tradeNam}</div>
                <div className="text-muted">GSTIN:</div><div className="text-white font-medium">{state.linkedAccounts.gstData?.gstin}</div>
                <div className="text-muted">State:</div><div className="text-white">{state.linkedAccounts.gstData?.pradr?.addr?.stcd || 'Karnataka'}</div>
                <div className="text-muted">Taxpayer Type:</div><div className="text-white">{state.linkedAccounts.gstData?.dty}</div>
                <div className="text-muted">GST Status:</div><div className="text-success font-medium">● {state.linkedAccounts.gstData?.sts}</div>
              </div>
            </div>
          )}
        </Card>

        {/* EPFO Card */}
        <Card className={cn("p-6 transition-colors duration-300", state.linkedAccounts.epfo && "border-l-4 border-l-success border-success/30 bg-success/5")}>
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-3">
              <Users className="text-amber h-6 w-6" />
              <h2 className="text-[20px] font-bold text-white">EPFO Portal (PF & ESI)</h2>
            </div>
            {state.linkedAccounts.epfo ? (
              <span className="px-3 py-1 bg-success/20 text-success text-xs font-bold rounded-full">Connected ✓</span>
            ) : (
              <span className="px-3 py-1 bg-urgent/20 text-urgent text-xs font-bold rounded-full">Not connected</span>
            )}
          </div>
          <p className="text-muted text-sm mb-6">Link your EPFO code and upload your attendance register. Nishchinta calculates PF and ESI for every employee automatically.</p>

          {!state.linkedAccounts.epfoCode ? (
            <div className="space-y-4 max-w-md">
              <div>
                <label className="block text-sm font-medium text-white mb-1.5">EPFO Establishment Code</label>
                <Input 
                  placeholder="e.g. KR/KN/12345/ENF" 
                  value={epfoCode}
                  onChange={(e) => setEpfoCode(e.target.value)}
                />
              </div>
              <Button onClick={handleConnectEPFO} variant="amber" disabled={isConnectingEpfo}>
                {isConnectingEpfo ? 'Connecting to EPFO portal...' : 'Connect EPFO'}
              </Button>
            </div>
          ) : !state.linkedAccounts.epfoData ? (
            <div className="animate-fade-in">
              <div className="bg-amber/10 border-l-4 border-l-amber rounded-r-lg p-4 mb-6">
                <div className="text-amber font-bold mb-2">✓ Establishment Fetched</div>
                <div className="grid grid-cols-2 gap-y-1 text-sm">
                  <div className="text-muted">Name:</div><div className="text-white font-medium">{state.linkedAccounts.gstData?.lgnm || state.linkedAccounts.gstData?.tradeNam || 'Your Business'}</div>
                  <div className="text-muted">Code:</div><div className="text-white">{state.linkedAccounts.epfoCode}</div>
                  <div className="text-muted">Status:</div><div className="text-success font-medium">● Active — Compliant (8 month streak)</div>
                </div>
              </div>

              <h3 className="text-[16px] font-bold text-white mb-1">Upload Attendance Register</h3>
              <p className="text-[12px] text-muted mb-4">Upload your monthly attendance data to calculate exact PF and ESI per employee.</p>
              
              <div className="grid md:grid-cols-[1fr_auto_1fr] gap-6 items-center">
                {/* Option 1 CSB Upload */}
                <div>
                  <label className="relative flex flex-col items-center justify-center p-6 border-2 border-dashed border-border rounded-lg bg-primary hover:bg-white/5 transition-colors cursor-pointer group">
                    <UploadCloud className="h-8 w-8 text-gold mb-3 group-hover:scale-110 transition-transform" />
                    <span className="text-sm text-white font-medium mb-1 text-center">Drop attendance file here or click to browse</span>
                    <span className="text-[12px] text-muted">Supported: {getSupportedFormats()}</span>
                    <input type="file" accept={ACCEPT_TYPES} className="hidden" onChange={handleFileUpload} />
                  </label>
                  <div className="mt-3 text-center">
                    <a href="/sample_attendance_large.csv" download className="text-[12px] text-gold hover:underline">Download sample CSV template</a>
                  </div>
                </div>

                <div className="hidden md:block text-muted text-sm font-medium">OR</div>
                <div className="md:hidden text-center text-muted text-sm font-medium relative py-2">
                  <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border"></div></div>
                  <span className="relative bg-card px-4">OR</span>
                </div>

                {/* Option 2 Google Sheets */}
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
            </div>
          ) : (
            <div className="animate-fade-in bg-success/10 border-l-4 border-l-success rounded-r-lg p-4">
              <div className="text-success font-bold mb-3">✓ {state.linkedAccounts.epfoData.length} employees loaded successfully</div>
              <div className="space-y-2 mb-4">
                <div className="text-xs text-muted mb-1">Preview (first 3 rows):</div>
                {state.linkedAccounts.epfoData.slice(0, 3).map((emp, i) => (
                  <div key={i} className="text-sm font-medium text-white flex justify-between">
                    <span>{emp.employeeName}</span>
                    <span className="text-muted font-normal">— Basic ₹{emp.adjustedBasic} — PF ₹{emp.employeePF} — ESI ₹{emp.esi}</span>
                  </div>
                ))}
                <button className="text-sm text-gold hover:underline mt-2">View all {state.linkedAccounts.epfoData.length} employees →</button>
              </div>
              
              <div className="flex gap-4 mt-6">
                <Button variant="gold" onClick={() => updateLinkedAccount('epfo', true)}>Looks correct — use this data</Button>
                <button className="text-sm text-muted hover:underline" onClick={() => updateLinkedAccount('epfoData', null)}>Re-upload</button>
              </div>
            </div>
          )}
        </Card>

        {/* Accounting Card */}
        <Card className={cn("p-6 transition-colors duration-300", state.linkedAccounts.accounting && "border-l-4 border-l-success border-success/30 bg-success/5")}>
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-3">
              <BookOpen className="text-teal h-6 w-6" />
              <h2 className="text-[20px] font-bold text-white">Accounting Software</h2>
            </div>
            {state.linkedAccounts.accounting ? (
              <span className="px-3 py-1 bg-success/20 text-success text-xs font-bold rounded-full">Connected ✓</span>
            ) : (
              <span className="px-3 py-1 bg-urgent/20 text-urgent text-xs font-bold rounded-full">Not connected</span>
            )}
          </div>
          <p className="text-muted text-sm mb-6">Connect your accounting tool to calculate GST liability and detect unclaimed ITC automatically.</p>

          {!state.linkedAccounts.accounting ? (
            <div className="space-y-6">
              {/* CSV Upload */}
              <div>
                <h3 className="text-[16px] font-bold text-white mb-1">Upload Invoice Data</h3>
                <p className="text-[12px] text-muted mb-4">Upload your sales & purchase invoices to calculate GST liability automatically.</p>
                <label className="relative flex flex-col items-center justify-center p-6 border-2 border-dashed border-border rounded-lg bg-primary hover:bg-white/5 transition-colors cursor-pointer group">
                  <UploadCloud className="h-8 w-8 text-teal mb-3 group-hover:scale-110 transition-transform" />
                  <span className="text-sm text-white font-medium mb-1 text-center">Drop invoice file here or click to browse</span>
                  <span className="text-[12px] text-muted">Supported: {getSupportedFormats()}</span>
                  <input type="file" accept={ACCEPT_TYPES} className="hidden" onChange={handleInvoiceUpload} />
                </label>
                <div className="mt-3 text-center flex flex-col gap-1.5">
                  <a href="/sample_invoices_with_tds.csv" download className="text-[12px] text-teal font-medium hover:underline">Download sample with EXCESS ITC (Negative GST)</a>
                  <a href="/sample_invoices_positive_gst.csv" download className="text-[12px] text-gold font-medium hover:underline">Download sample with POSITIVE GST Payable</a>
                </div>
              </div>

              <div className="relative flex items-center justify-center">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border"></div></div>
                <span className="relative bg-card px-4 text-xs text-muted">OR connect your accounting software</span>
              </div>

              {/* Software Buttons */}
              <div className="flex gap-3">
                {['Tally Prime', 'Zoho Books', 'QuickBooks'].map(software => (
                  <button 
                    key={software}
                    className="flex-1 py-3 px-2 rounded-lg border border-border bg-primary text-sm font-medium text-muted hover:border-white hover:text-white transition-colors focus:border-gold focus:text-gold"
                    onClick={() => handleConnectAccounting(software)}
                  >
                    {software}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-teal/10 border-l-4 border-l-teal rounded-r-lg p-4 space-y-2 text-sm">
              <div className="text-teal font-bold mb-3">✓ {state.linkedAccounts.accountingType === 'File Upload' ? 'Invoice Data Loaded' : `Synced from ${state.linkedAccounts.accountingType}`}</div>
              <div className="grid grid-cols-[140px_1fr] gap-y-2">
                <div className="text-muted">Account:</div><div className="text-white font-medium">{state.linkedAccounts.gstData?.lgnm || state.linkedAccounts.gstData?.tradeNam || 'Your Business'}</div>
                {state.linkedAccounts.accountingData ? (
                  <>
                    <div className="text-muted">Invoices:</div><div className="text-white">{state.linkedAccounts.accountingData.salesCount} sales, {state.linkedAccounts.accountingData.purchaseCount} purchases</div>
                    <div className="text-muted">Taxable Sales:</div><div className="text-white">₹{state.linkedAccounts.accountingData.totalSales.toLocaleString('en-IN')}</div>
                    <div className="text-muted">Output Tax:</div><div className="text-white">₹{state.linkedAccounts.accountingData.totalOutputTax.toLocaleString('en-IN')}</div>
                    <div className="text-muted">ITC Available:</div><div className="text-teal font-bold">₹{state.linkedAccounts.accountingData.totalITC.toLocaleString('en-IN')} ({state.linkedAccounts.accountingData.purchaseCount} invoices)</div>
                    <div className="text-muted">Net Payable:</div><div className="text-gold font-bold">₹{state.linkedAccounts.accountingData.netPayable.toLocaleString('en-IN')}</div>
                  </>
                ) : (
                  <>
                    <div className="text-muted">July Invoices:</div><div className="text-white">47 sales, 23 purchase</div>
                    <div className="text-muted">Taxable Sales:</div><div className="text-white">₹2,24,000</div>
                    <div className="text-muted">ITC Eligible:</div><div className="text-white">₹18,000</div>
                  </>
                )}
                <div className="text-muted">Last Sync:</div><div className="text-white">Just now</div>
              </div>
              <button className="text-sm text-gold hover:underline mt-3" onClick={() => { updateLinkedAccount('accounting', false); updateLinkedAccount('accountingData', null); }}>Re-upload invoice data</button>
            </div>
          )}
        </Card>

        {/* Footer actions */}
        <div className="mt-4 flex flex-col items-center gap-4">
          <Button 
            className="h-14 text-lg max-w-md" 
            variant="gold" 
            fullWidth 
            onClick={handleContinue}
            disabled={!state.linkedAccounts.gst}
          >
            Continue to Dashboard
          </Button>
          {!state.linkedAccounts.gst && (
            <p className="text-urgent text-xs">Please connect your GST Portal to continue</p>
          )}
          <p className="text-[12px] text-muted text-center">Link additional accounts anytime from Settings</p>
        </div>
      </div>
    </div>
  );
};
