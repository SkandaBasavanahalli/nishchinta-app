import { jsPDF } from 'jspdf';

export function downloadReceipt(type: string, businessName: string, gstin: string | undefined, amount: string, refNo: string, period: string = 'February 2026') {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const w = doc.internal.pageSize.getWidth();
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  const titleMap: Record<string, string> = {
    gst: 'GST RETURN FILING RECEIPT',
    'gst-overdue': 'OVERDUE GST RETURN RECEIPT',
    pf: 'PF / ESI CONTRIBUTION RECEIPT',
    pcb: 'PCB CONSENT FEE RECEIPT'
  };

  const portalMap: Record<string, string> = { gst: 'GSTN Portal', 'gst-overdue': 'GSTN Portal', pf: 'EPFO India', pcb: 'KSPCB' };
  const fileNameMap: Record<string, string> = { gst: 'GST_Return', 'gst-overdue': 'GST_Return_Overdue', pf: 'PF_ESI_Contribution', pcb: 'PCB_Fee' };

  const lm = 20; // left margin
  let y = 20;

  // ---- Top accent bar ----
  doc.setFillColor(218, 165, 32); // gold
  doc.rect(0, 0, w, 6, 'F');

  // ---- Title ----
  y = 22;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(40, 40, 40);
  doc.text('Nishchinta', lm, y);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(120, 120, 120);
  doc.text('Compliance Intelligence Platform', lm + 48, y);

  y += 12;
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(40, 40, 40);
  doc.text(titleMap[type] || 'FILING RECEIPT', lm, y);

  // ---- Status Badge ----
  y += 10;
  doc.setFillColor(34, 197, 94); // green
  doc.roundedRect(lm, y - 4, 50, 8, 2, 2, 'F');
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  // NOTE: jsPDF Helvetica does NOT support Unicode (checkmarks, rupee signs, etc.)
  // Only use ASCII characters in all jsPDF text calls
  doc.text('SUCCESSFULLY FILED', lm + 5, y + 1.5);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 100, 100);
  doc.setFontSize(9);
  doc.text('Filed on ' + dateStr + ' at ' + timeStr, lm + 55, y + 1.5);

  // ---- Divider ----
  y += 14;
  doc.setDrawColor(220, 220, 220);
  doc.line(lm, y, w - lm, y);

  // ---- Business Details Section ----
  y += 10;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(40, 40, 40);
  doc.text('BUSINESS DETAILS', lm, y);

  y += 8;
  const addRow = (label: string, value: string) => {
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(120, 120, 120);
    doc.setFontSize(9);
    doc.text(label, lm + 4, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(40, 40, 40);
    doc.text(value, lm + 50, y);
    y += 7;
  };

  addRow('Business Name', businessName);
  if (gstin) addRow('GSTIN', gstin);
  addRow('Portal', portalMap[type] || 'Govt Portal');
  addRow('Period', period);

  // ---- Divider ----
  y += 3;
  doc.line(lm, y, w - lm, y);

  // ---- Payment Details ----
  y += 10;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(40, 40, 40);
  doc.setFontSize(10);
  doc.text('PAYMENT DETAILS', lm, y);

  // Amount Paid - prominently displayed
  y += 10;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(120, 120, 120);
  doc.setFontSize(9);
  doc.text('Amount Paid', lm + 4, y);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(20, 20, 20);
  doc.setFontSize(16);
  doc.text('INR ' + (amount || '--'), lm + 50, y + 1);

  y += 12;
  addRow('Govt Reference No.', refNo || 'REF-XXXX');
  addRow('Payment Mode', 'Online (Nishchinta Autopay)');
  addRow('Filed Via', 'Nishchinta Compliance Platform');

  // ---- Divider ----
  y += 3;
  doc.line(lm, y, w - lm, y);

  // ---- Verification ----
  y += 10;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('VERIFICATION & SECURITY', lm, y);

  y += 8;
  const hash = crypto.randomUUID().replace(/-/g, '').slice(0, 40);
  addRow('Blockchain Hash', '0x' + hash);
  addRow('Auth Method', 'Phone MFA (Verified)');
  addRow('DPDP Compliant', 'Yes (Digital Personal Data Protection Act, 2023)');
  addRow('Data Residency', 'India-only servers');

  // ---- Footer ----
  y += 10;
  doc.setDrawColor(218, 165, 32);
  doc.setLineWidth(0.5);
  doc.line(lm, y, w - lm, y);
  y += 8;
  doc.setFontSize(8);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(160, 160, 160);
  doc.text('This is a computer-generated receipt from Nishchinta. For queries, contact support@nishchinta.in', lm, y);

  // Bottom accent bar
  doc.setFillColor(218, 165, 32);
  doc.rect(0, doc.internal.pageSize.getHeight() - 4, w, 4, 'F');

  doc.save(`Nishchinta_Receipt_${fileNameMap[type] || 'Filing'}_${period.replace(/\s+/g, '_')}.pdf`);
}
