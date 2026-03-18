import * as XLSX from 'xlsx';

/**
 * Convert any supported file (CSV, XLSX, XLS, PDF) to CSV text.
 * Returns a Promise that resolves to CSV string.
 */
export async function fileToCSV(file: File): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';

  if (ext === 'csv') {
    return readFileAsText(file);
  }

  if (ext === 'xlsx' || ext === 'xls') {
    return excelToCSV(file);
  }

  if (ext === 'pdf') {
    return pdfToCSV(file);
  }

  throw new Error(`Unsupported file type: .${ext}`);
}

function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

async function excelToCSV(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  
  // Use the first sheet
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  
  // Convert to CSV
  return XLSX.utils.sheet_to_csv(sheet);
}

async function pdfToCSV(file: File): Promise<string> {
  // Dynamic import to keep the bundle smaller
  const pdfjsLib = await import('pdfjs-dist');
  
  // Set worker source
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;
  
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  
  const lines: string[] = [];
  
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();
    
    // Group text items by their Y position (same row)
    const rows = new Map<number, string[]>();
    
    for (const item of textContent.items) {
      if ('str' in item && item.str.trim()) {
        // Round Y position to group items on the same line
        const y = Math.round(('transform' in item ? item.transform[5] : 0) / 2) * 2;
        if (!rows.has(y)) rows.set(y, []);
        rows.get(y)!.push(item.str.trim());
      }
    }
    
    // Sort rows by Y position (top to bottom = descending Y) and join with commas
    const sortedRows = Array.from(rows.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([, cells]) => cells.join(','));
    
    lines.push(...sortedRows);
  }
  
  return lines.join('\n');
}

/**
 * Get a user-friendly description of supported file types
 */
export function getSupportedFormats(): string {
  return '.csv, .xlsx, .xls, .pdf';
}

/**
 * MIME types for the file input accept attribute
 */
export const ACCEPT_TYPES = '.csv,.xlsx,.xls,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv';
