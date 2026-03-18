export interface InvoiceRecord {
  invoiceNo: string;
  type: 'Sale' | 'Purchase';
  partyState: string;
  taxableAmount: number;
  taxRate: number;
  // Calculated fields
  cgst: number;
  sgst: number;
  igst: number;
  totalTax: number;
  totalAmount: number;
  // TDS fields
  tdsSection?: string;
  deducteeType?: string;
}

export interface GSTSummary {
  totalSales: number;
  totalPurchases: number;
  salesCount: number;
  purchaseCount: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalOutputTax: number;
  itcCgst: number;
  itcSgst: number;
  itcIgst: number;
  totalITC: number;
  netPayable: number;
  tds194C: number;
  tds194J: number;
  totalTDS: number;
  invoices: InvoiceRecord[];
}
/**
 * Determine the home state from GSTIN prefix (first 2 digits)
 */
function stateFromGstin(gstin: string): string {
  const codeMap: Record<string, string> = {
    '01': 'Jammu & Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab',
    '04': 'Chandigarh', '05': 'Uttarakhand', '06': 'Haryana',
    '07': 'Delhi', '08': 'Rajasthan', '09': 'Uttar Pradesh',
    '10': 'Bihar', '11': 'Sikkim', '12': 'Arunachal Pradesh',
    '13': 'Nagaland', '14': 'Manipur', '15': 'Mizoram',
    '16': 'Tripura', '17': 'Meghalaya', '18': 'Assam',
    '19': 'West Bengal', '20': 'Jharkhand', '21': 'Odisha',
    '22': 'Chhattisgarh', '23': 'Madhya Pradesh', '24': 'Gujarat',
    '27': 'Maharashtra', '29': 'Karnataka', '32': 'Kerala',
    '33': 'Tamil Nadu', '36': 'Telangana', '37': 'Andhra Pradesh'
  };
  return codeMap[gstin.substring(0, 2)] || 'Karnataka';
}

/**
 * Calculate GST components for a single invoice.
 * If partyState matches homeState → intra-state → CGST + SGST (split equally)
 * If partyState differs → inter-state → IGST (full rate)
 */
function calculateInvoiceGST(invoice: InvoiceRecord, homeState: string): InvoiceRecord {
  const rate = invoice.taxRate / 100;
  const isIntraState = invoice.partyState.toLowerCase().trim() === homeState.toLowerCase().trim();

  let cgst = 0, sgst = 0, igst = 0;

  if (isIntraState) {
    cgst = Math.round(invoice.taxableAmount * (rate / 2));
    sgst = Math.round(invoice.taxableAmount * (rate / 2));
  } else {
    igst = Math.round(invoice.taxableAmount * rate);
  }

  const totalTax = cgst + sgst + igst;

  return {
    ...invoice,
    cgst,
    sgst,
    igst,
    totalTax,
    totalAmount: invoice.taxableAmount + totalTax
  };
}

/**
 * Parse a CSV of invoices into InvoiceRecords.
 * Expected columns: Invoice No, Type (Sale/Purchase), Party State, Taxable Amount, Tax Rate
 */
export function parseInvoiceCSV(csvText: string, gstin?: string): InvoiceRecord[] {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());

  const homeState = gstin ? stateFromGstin(gstin) : 'Karnataka';

  return lines.slice(1)
    .map(line => {
      const values = line.split(',').map(v => v.trim());

      const invoiceNo = values[headers.indexOf('invoice no')] || values[0] || '';
      const typeRaw = (values[headers.indexOf('type')] || values[1] || '').trim();
      const type: 'Sale' | 'Purchase' = typeRaw.toLowerCase().startsWith('p') ? 'Purchase' : 'Sale';
      const partyState = values[headers.indexOf('party state')] || values[2] || '';
      const taxableAmount = parseFloat(values[headers.indexOf('taxable amount')] || values[3]) || 0;
      const taxRate = parseFloat(values[headers.indexOf('tax rate')] || values[4]) || 18;
      const tdsSection = values[headers.indexOf('tds section')] || values[5] || '';
      const deducteeType = values[headers.indexOf('deductee type')] || values[6] || '';

      const record: InvoiceRecord = {
        invoiceNo,
        type,
        partyState,
        taxableAmount,
        taxRate,
        tdsSection,
        deducteeType,
        cgst: 0, sgst: 0, igst: 0, totalTax: 0, totalAmount: 0
      };

      return calculateInvoiceGST(record, homeState);
    })
    .filter(inv => inv.taxableAmount > 0);
}

/**
 * Calculate full GST summary from invoice records.
 */
export function calculateGSTSummary(invoices: InvoiceRecord[]): GSTSummary {
  const sales = invoices.filter(i => i.type === 'Sale');
  const purchases = invoices.filter(i => i.type === 'Purchase');

  // Output tax (from sales)
  const cgst = sales.reduce((sum, i) => sum + i.cgst, 0);
  const sgst = sales.reduce((sum, i) => sum + i.sgst, 0);
  const igst = sales.reduce((sum, i) => sum + i.igst, 0);
  const totalOutputTax = cgst + sgst + igst;

  // Input Tax Credit (from purchases)
  const itcCgst = purchases.reduce((sum, i) => sum + i.cgst, 0);
  const itcSgst = purchases.reduce((sum, i) => sum + i.sgst, 0);
  const itcIgst = purchases.reduce((sum, i) => sum + i.igst, 0);
  const totalITC = itcCgst + itcSgst + itcIgst;

  // Calculate dynamic TDS from purchases
  let tds194C = 0;
  let tds194J = 0;

  purchases.forEach(p => {
    if (p.tdsSection === '194C') {
      const rate = p.deducteeType?.toLowerCase().includes('individual') || p.deducteeType?.toLowerCase().includes('huf') ? 0.01 : 0.02;
      tds194C += Math.round(p.taxableAmount * rate);
    } else if (p.tdsSection === '194J') {
      tds194J += Math.round(p.taxableAmount * 0.10);
    }
  });

  return {
    totalSales: sales.reduce((sum, i) => sum + i.taxableAmount, 0),
    totalPurchases: purchases.reduce((sum, i) => sum + i.taxableAmount, 0),
    salesCount: sales.length,
    purchaseCount: purchases.length,
    cgst,
    sgst,
    igst,
    totalOutputTax,
    itcCgst,
    itcSgst,
    itcIgst,
    totalITC,
    netPayable: Math.max(0, totalOutputTax - totalITC),
    tds194C,
    tds194J,
    totalTDS: tds194C + tds194J,
    invoices
  };
}
