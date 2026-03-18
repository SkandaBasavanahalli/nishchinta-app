import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/useApp';
import { Card } from '../components/ui';
import { ShieldCheck, ArrowLeft, Download, FileText, Hash, Link as LinkIcon } from 'lucide-react';
import { jsPDF } from 'jspdf';

export const AuditLog = () => {
  const { state } = useApp();
  const [expandedLog, setExpandedLog] = useState<string | null>(null);

  const authUser = state.userName ? `${state.userName} (Founder)` : 'Authorized User';

  const logs = [
    {
      id: 'log-10',
      action: 'GST GSTR-3B Filed',
      period: state.filingPeriod,
      user: authUser,
      authMethod: 'MFA (Device + Push)',
      timestamp: '2026-07-19 14:32:01 IST',
      status: 'Success',
      hash: '0x3d...7e9c',
      details: {
        payloadSize: '24 KB',
        apiEndpoint: 'api.gstn.org.in/v2/returns/gstr3b',
        responseCode: '200 OK',
        receiptNo: 'GST2026072004492A',
        amount: state.linkedAccounts.accountingData ? `₹${state.linkedAccounts.accountingData.netPayable.toLocaleString()}` : '₹0',
        blockchainTx: '0x7a2b9c71...8f32c10a'
      }
    },
    {
      id: 'log-09',
      action: 'PF / ESI Attendance Uploaded',
      period: state.filingPeriod,
      user: authUser,
      authMethod: 'Session Valid',
      timestamp: '2026-07-14 09:12:44 IST',
      status: 'Success',
      hash: '0x1f...4a2b',
      details: {
        payloadSize: '1.2 KB',
        recordsDetected: '14',
        validation: 'Passed — Schema v2.1',
        blockchainTx: '0x4c8a2b1f...9d3e8c7a'
      }
    },
    {
      id: 'log-08',
      action: 'PCB Consent Fee Paid',
      period: 'Q3 2026',
      user: authUser,
      authMethod: 'MFA (Device + OTP)',
      timestamp: '2026-07-02 11:05:22 IST',
      status: 'Success',
      hash: '0x9a...2f1b',
      details: {
        payloadSize: '4 KB',
        apiEndpoint: 'kspcb.karnataka.gov.in/api/v1/payment',
        responseCode: '200 OK',
        receiptNo: 'KSPCB-2026-Q3-00918',
        amount: '₹7,500'
      }
    },
    {
      id: 'log-07',
      action: 'Authentication Failed',
      period: 'N/A',
      user: 'Unknown IP (103.45.xx.xx)',
      authMethod: 'Password',
      timestamp: '2026-06-28 22:14:05 IST',
      status: 'Failed (Blocked)',
      hash: '0x...", "...", "..."',
      details: {
        reason: 'Invalid Credentials',
        action: 'IP Blocked for 15 mins'
      }
    },
    {
      id: 'log-06',
      action: 'GST GSTR-3B Filed',
      period: 'January 2026',
      user: authUser,
      authMethod: 'MFA (Device + Push)',
      timestamp: '2026-06-18 16:45:10 IST',
      status: 'Success',
      hash: '0x2b...8a1c',
      details: {
        payloadSize: '21 KB',
        receiptNo: 'GST2026061800423',
        amount: '₹31,600'
      }
    }
  ];

  const exportCSV = () => {
    const headers = ['Timestamp', 'Action', 'Period', 'User', 'Auth Method', 'Status', 'Hash', 'Details'];
    const rows = logs.map(log => [
      log.timestamp,
      log.action,
      log.period,
      log.user,
      log.authMethod,
      log.status,
      log.hash,
      Object.entries(log.details).map(([k, v]) => `${k}: ${v}`).join(' | ')
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Nishchinta_Audit_Ledger.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportPDF = () => {
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const w = doc.internal.pageSize.getWidth();
    const lm = 15;
    let y = 10;

    // Gold accent bar
    doc.setFillColor(218, 165, 32);
    doc.rect(0, 0, w, 5, 'F');

    // Title
    y = 18;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(40, 40, 40);
    doc.text('Nishchinta - Immutable Audit Ledger', lm, y);

    y += 8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(120, 120, 120);
    doc.text(`Generated on ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} at ${new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`, lm, y);
    doc.text('DPDP Act 2023 Compliant  |  Cryptographically Verified  |  India-only Data Residency', lm, y + 5);

    y += 14;
    doc.setDrawColor(218, 165, 32);
    doc.setLineWidth(0.5);
    doc.line(lm, y, w - lm, y);

    // Table header
    y += 8;
    const colWidths = [38, 42, 25, 30, 22, 30];
    const headers = ['Timestamp', 'Action', 'Period', 'User', 'Status', 'Hash'];
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(80, 80, 80);

    let x = lm;
    headers.forEach((h, i) => {
      doc.text(h.toUpperCase(), x, y);
      x += colWidths[i];
    });

    y += 2;
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.3);
    doc.line(lm, y, w - lm, y);

    // Table rows
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(40, 40, 40);

    logs.forEach((log) => {
      y += 6;
      // Check if we need a new page
      if (y > 260) {
        doc.addPage();
        y = 20;
      }

      x = lm;
      const rowData = [log.timestamp, log.action, log.period, log.user, log.status, log.hash];
      rowData.forEach((cell, i) => {
        const txt = cell.length > (colWidths[i] / 2) ? cell.substring(0, Math.floor(colWidths[i] / 2) - 1) + '...' : cell;
        if (headers[i] === 'Status') {
          doc.setTextColor(cell.includes('Success') ? 34 : 220, cell.includes('Success') ? 197 : 38, cell.includes('Success') ? 94 : 38);
        } else {
          doc.setTextColor(40, 40, 40);
        }
        doc.text(txt, x, y);
        x += colWidths[i];
      });

      // Details sub-row
      y += 5;
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7);
      doc.setTextColor(130, 130, 130);
      const detailStr = Object.entries(log.details).map(([k, v]) => k + ': ' + String(v).replace(/\u20b9/g, 'INR ')).join('  |  ');
      const maxLen = 120;
      doc.text(detailStr.length > maxLen ? detailStr.substring(0, maxLen) + '...' : detailStr, lm + 2, y);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);

      y += 3;
      doc.setDrawColor(230, 230, 230);
      doc.line(lm, y, w - lm, y);
    });

    // Footer
    y += 12;
    doc.setDrawColor(218, 165, 32);
    doc.setLineWidth(0.5);
    doc.line(lm, y, w - lm, y);
    y += 6;
    doc.setFontSize(7);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(160, 160, 160);
    doc.text('This is a computer-generated audit ledger from Nishchinta. Every entry is cryptographically hashed and permanently recorded.', lm, y);
    doc.text('For queries, contact support@nishchinta.in', lm, y + 4);

    // Bottom accent bar
    doc.setFillColor(218, 165, 32);
    doc.rect(0, doc.internal.pageSize.getHeight() - 4, w, 4, 'F');

    doc.save('Nishchinta_Audit_Ledger.pdf');
  };

  return (
    <div className="min-h-screen bg-primary p-4 md:p-8 animate-fade-in max-w-[1000px] mx-auto space-y-6">
      
      <div className="flex flex-col gap-2 mb-4">
        <Link to="/dashboard" className="flex items-center gap-2 text-muted hover:text-white transition-colors text-sm w-max">
          <ArrowLeft size={16} /> Dashboard
        </Link>
        <div className="flex items-center gap-3">
          <ShieldCheck className="text-teal" size={32} />
          <div>
            <h1 className="text-[28px] font-bold text-white leading-tight">Immutable Audit Log</h1>
            <p className="text-sm text-teal">DPDP Act 2023 Compliant · Cryptographically Verified</p>
          </div>
        </div>
      </div>

      <Card className="p-6 border-teal/50 bg-teal/5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-[18px] font-bold text-white">Why is this important?</h2>
          <p className="text-sm text-muted">Every action taken on Nishchinta is hashed and permanently recorded. In the event of a government audit, this log provides undisputed proof of filing intent, timestamps, and data integrity.</p>
        </div>
        <div className="flex gap-2">
          <button 
            className="flex items-center gap-2 px-4 py-2 border border-border bg-card rounded-lg text-sm text-white hover:bg-white/5 transition-colors whitespace-nowrap"
            onClick={exportCSV}
          >
            <Download size={16} /> CSV
          </button>
          <button 
            className="flex items-center gap-2 px-4 py-2 border border-gold/50 bg-gold/10 rounded-lg text-sm text-gold hover:bg-gold/20 transition-colors whitespace-nowrap font-medium"
            onClick={exportPDF}
          >
            <FileText size={16} /> Download PDF
          </button>
        </div>
      </Card>

      <div className="space-y-4">
        {logs.map((log) => (
          <Card 
            key={log.id} 
            className="overflow-hidden border-border/50 hover:border-border transition-colors cursor-pointer"
            onClick={() => setExpandedLog(expandedLog === log.id ? null : log.id)}
          >
            <div className="p-4 md:p-5 flex flex-col md:flex-row md:items-center gap-4">
              <div className="md:w-1/4">
                <div className="text-xs text-muted mb-1">{log.timestamp}</div>
                <div className="text-[15px] font-bold text-white">{log.action}</div>
              </div>
              
              <div className="md:w-1/4">
                <div className="text-xs text-muted mb-1">User & Auth</div>
                <div className="text-[14px] text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-success"></span> {log.user}
                </div>
                <div className="text-[11px] text-muted mt-0.5">{log.authMethod}</div>
              </div>
              
              <div className="flex-1">
                <div className="text-xs text-muted mb-1">Cryptographic Hash Signature</div>
                <div className="text-[13px] text-mono text-teal font-mono bg-teal/10 px-2 py-0.5 rounded inline-block">
                  {log.hash}
                </div>
              </div>
              
              <div className="md:w-auto flex justify-between md:flex-col items-center md:items-end">
                <div className={`text-xs font-bold px-2 py-1 rounded mb-1 ${
                  log.status.includes('Success') ? 'bg-success/20 text-success' : 'bg-urgent/20 text-urgent'
                }`}>
                  {log.status}
                </div>
              </div>
            </div>

            {expandedLog === log.id && (
              <div className="bg-[#0A0D15] border-t border-border/50 p-4 font-mono text-xs animate-fade-in relative">
                <div className="absolute top-4 right-4 text-muted/30">
                  <Hash size={40} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 z-10 relative">
                  {Object.entries(log.details).map(([key, value]) => (
                    <div key={key} className="flex flex-col">
                      <span className="text-muted/70 uppercase tracking-wider text-[10px] mb-0.5">{key.replace(/([A-Z])/g, ' $1')}</span>
                      <span className="text-white break-all">{value}</span>
                    </div>
                  ))}
                  
                  {log.details.blockchainTx && (
                    <div className="col-span-1 md:col-span-2 mt-2 pt-3 border-t border-border/20 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-gold">
                        <LinkIcon size={14} /> View on Polygon Blockchain Explorer
                      </div>
                      <span className="text-xs bg-card px-2 py-1 rounded border border-border text-muted">Coming Soon</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </Card>
        ))}
      </div>

    </div>
  );
};
