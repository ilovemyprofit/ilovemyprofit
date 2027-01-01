import { formatDate } from '@/lib/format';
import { loadBrandProfile } from '@/lib/brandProfile';
import type { FreeInvoiceData } from '@/components/tools/FreeInvoiceGenerator';

type jsPDF = any;

const FOOTER_LINE = 'Generated via iLoveMyProfit.com';
const MARGIN = 14;
const FOOTER_H = 14;

const INK = [15, 23, 42] as const; // #0F172A
const SLATE = [51, 65, 85] as const; // #334155
const MUTED = [100, 116, 139] as const;
const LINE_GRAY = [203, 213, 225] as const; // #CBD5E1
const EMERALD = [5, 150, 105] as const; // #059669

/** Strict 2-decimal currency figure: $50.00, -$2.50, +$2.38. */
function money2(v: number, symbol: string): string {
  const fixed = Math.abs(v) < 0.005 ? 0 : v;
  return `${symbol}${fixed.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * White-label invoice PDF built to international invoice layout standards:
 * single header (sender identity left, INVOICE wordmark + meta right), a
 * divider with an emerald accent, BILL TO on the left, strictly right-aligned
 * 2-decimal money figures with ASCII minus signs, and the standard footer.
 */
export function generateFreeInvoicePdf(doc: jsPDF, data: FreeInvoiceData, symbol: string) {
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const pageBottom = () => pageH - FOOTER_H - 6;
  const w = pageW - MARGIN * 2;

  const brand = loadBrandProfile();
  const logo = brand.logoDataUrl;
  const businessName = data.businessName || brand.businessName || 'Your Business';

  // --- Footer chrome on every page (kept identical across the app) ---
  let pageNum = 1;
  const drawFooter = (n: number) => {
    doc.setDrawColor(241, 245, 249);
    doc.setLineWidth(0.3);
    doc.line(MARGIN, pageH - FOOTER_H, pageW - MARGIN, pageH - FOOTER_H);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(FOOTER_LINE, pageW / 2, pageH - FOOTER_H + 8, { align: 'center' });
    doc.text(`Page ${n}`, pageW - MARGIN, pageH - FOOTER_H + 8, { align: 'right' });
  };
  drawFooter(1);
  doc.internal.events.subscribe('addPage', () => {
    pageNum += 1;
    drawFooter(pageNum);
  });

  // --- SINGLE header: sender identity left, invoice wordmark + meta right ---
  const topY = 7;
  let textX = MARGIN;
  let logoH = 0;
  if (logo) {
    try {
      const props = doc.getImageProperties(logo);
      const maxLogoH = 9;
      const ratio = Math.min(maxLogoH / props.height, 1);
      logoH = props.height * ratio;
      const logoW = props.width * ratio;
      doc.addImage(logo, 'PNG', MARGIN, topY, logoW, logoH, undefined, 'FAST');
      textX = MARGIN + logoW + 3;
    } catch {
      // Undecodable logo data — fall back to a text-only header.
    }
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(INK[0], INK[1], INK[2]);
  const maxNameW = pageW - MARGIN - textX - 55;
  let name = businessName;
  if (doc.getTextWidth(name) > maxNameW) {
    while (name.length > 1 && doc.getTextWidth(`${name}\u2026`) > maxNameW) name = name.slice(0, -1);
    name = `${name.trimEnd()}\u2026`;
  }
  // Vertically centered beside the logo; text baseline alone when no logo.
  const nameY = logoH > 0 ? topY + logoH / 2 + 1.5 : topY + 5;
  doc.text(name, textX, nameY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(SLATE[0], SLATE[1], SLATE[2]);
  let contactY = nameY + 5.5;
  const senderLines = [data.fromEmail, ...data.fromAddress.split('\n')].filter((l) => l.trim());
  senderLines.forEach((line) => {
    doc.text(line, textX, contactY);
    contactY += 5;
  });
  const leftBottom = Math.max(contactY - 5, topY + Math.max(logoH, 9)); // sender text or logo bottom

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(INK[0], INK[1], INK[2]);
  doc.text('INVOICE', pageW - MARGIN, topY + 5, { align: 'right' });

  const metaRows: Array<[string, string]> = [
    ['Invoice No:', data.invoiceNumber || '-'],
    ['Issue Date:', data.issueDate ? formatDate(data.issueDate) : '-'],
    ['Due Date:', data.dueDate ? formatDate(data.dueDate) : '-'],
  ];
  const labelX = pageW - MARGIN - 36;
  let metaY = 18.5;
  metaRows.forEach(([label, value]) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    doc.text(label, labelX, metaY);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(INK[0], INK[1], INK[2]);
    doc.text(value, pageW - MARGIN, metaY, { align: 'right' });
    metaY += 5.5;
  });

  // --- Divider with emerald accent ---
  const dividerY = Math.max(leftBottom, metaY - 5.5) + 4;
  doc.setDrawColor(LINE_GRAY[0], LINE_GRAY[1], LINE_GRAY[2]);
  doc.setLineWidth(0.4);
  doc.line(MARGIN, dividerY, pageW - MARGIN, dividerY);
  doc.setDrawColor(EMERALD[0], EMERALD[1], EMERALD[2]);
  doc.setLineWidth(1);
  doc.line(MARGIN, dividerY, MARGIN + 20, dividerY);

  // --- BILL TO on the standard left column ---
  let y = dividerY + 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
  doc.text('BILL TO', MARGIN, y);
  y += 6;
  doc.setFontSize(11);
  doc.setTextColor(INK[0], INK[1], INK[2]);
  doc.text(data.clientName || 'Client', MARGIN, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(SLATE[0], SLATE[1], SLATE[2]);
  const clientLines = [data.clientEmail, ...data.clientAddress.split('\n')].filter((l) => l.trim());
  clientLines.forEach((line) => {
    y += 5;
    doc.text(line, MARGIN, y);
  });
  y += 8;

  // --- Line items table ---
  const tableTop = y;
  const colDesc = MARGIN + 4;
  const colQtyR = MARGIN + w * 0.55;
  const colRateR = MARGIN + w * 0.75;
  const colTotalR = MARGIN + w - 4;

  doc.setFillColor(INK[0], INK[1], INK[2]);
  doc.rect(MARGIN, tableTop, w, 9, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.text('SERVICE DESCRIPTION', colDesc, tableTop + 6);
  doc.text('QTY', colQtyR, tableTop + 6, { align: 'right' });
  doc.text('RATE', colRateR, tableTop + 6, { align: 'right' });
  doc.text('AMOUNT', colTotalR, tableTop + 6, { align: 'right' });

  let rowY = tableTop + 9;
  data.items.forEach((item, i) => {
    const descLines = doc.splitTextToSize(item.description || 'Service', w * 0.5) as string[];
    const rowH = Math.max(9, descLines.length * 4.5 + 4.5);
    if (rowY + rowH > pageBottom()) {
      doc.addPage();
      rowY = MARGIN + 6;
    }
    if (i % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(MARGIN, rowY, w, rowH, 'F');
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    descLines.forEach((line, li) => {
      doc.text(line, colDesc, rowY + 6 + li * 4.5);
    });
    doc.text(String(item.qty), colQtyR, rowY + 6, { align: 'right' });
    doc.text(money2(item.rate, symbol), colRateR, rowY + 6, { align: 'right' });
    doc.setFont('helvetica', 'bold');
    doc.text(money2(item.lineTotal, symbol), colTotalR, rowY + 6, { align: 'right' });
    rowY += rowH;
  });
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.line(MARGIN, rowY, MARGIN + w, rowY);
  y = rowY + 6;

  // --- Totals block: ASCII minus, strict 2 decimals, right-aligned ---
  const totals: Array<{ label: string; value: string; bold?: boolean }> = [
    { label: 'Subtotal', value: money2(data.subtotal, symbol) },
  ];
  if (data.discountAmount > 0) totals.push({ label: `Discount (${data.discountPct}%)`, value: `- ${money2(data.discountAmount, symbol)}` });
  if (data.taxAmount > 0) totals.push({ label: `Tax / VAT / GST (${data.taxPct}%)`, value: `+ ${money2(data.taxAmount, symbol)}` });
  if (data.amountPaid > 0) totals.push({ label: 'Amount Paid (deposit)', value: `- ${money2(data.amountPaid, symbol)}` });
  totals.push({ label: 'Balance Due', value: money2(data.balanceDue, symbol), bold: true });

  const totalsX = MARGIN + w * 0.5;
  totals.forEach((t) => {
    if (y + 8 > pageBottom()) {
      doc.addPage();
      y = MARGIN + 6;
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    doc.text(t.label, totalsX, y + 5);
    doc.setFont('helvetica', 'bold');
    if (t.bold) doc.setTextColor(EMERALD[0], EMERALD[1], EMERALD[2]);
    else doc.setTextColor(INK[0], INK[1], INK[2]);
    doc.text(t.value, MARGIN + w - 4, y + 5, { align: 'right' });
    y += 7;
  });

  // --- Payment details box ---
  if (data.paymentDetails.trim()) {
    y += 4;
    const detailLines = doc.splitTextToSize(data.paymentDetails.trim(), w - 12) as string[];
    const boxH = detailLines.length * 4.5 + 10;
    if (y + boxH > pageBottom()) {
      doc.addPage();
      y = MARGIN + 6;
    }
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(MARGIN, y, w, boxH, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
    doc.text('PAYMENT DETAILS', MARGIN + 6, y + 6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    detailLines.forEach((line, i) => {
      doc.text(line, MARGIN + 6, y + 12 + i * 4.5);
    });
    y += boxH;
  }

  // --- Optional notes line ---
  if (data.notes.trim()) {
    y += 4;
    const noteLines = doc.splitTextToSize(`Notes: ${data.notes.trim()}`, w - 8) as string[];
    if (y + noteLines.length * 4.5 > pageBottom()) {
      doc.addPage();
      y = MARGIN + 6;
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    noteLines.forEach((line, i) => {
      doc.text(line, MARGIN, y + 4 + i * 4.5);
    });
  }

  return { y };
}
