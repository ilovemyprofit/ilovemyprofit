import type { jsPDF } from 'jspdf';
import { buildPdf } from '@/lib/pdfBrand';
import { formatMoney, formatDate } from '@/lib/format';
import type { FreeInvoiceData } from '@/components/tools/FreeInvoiceGenerator';

/**
 * White-label invoice PDF: corporate header with the user's logo and business
 * name (from the shared brand profile), high-contrast ink on white, itemized
 * line rows, and the standard single-line site credit in the footer.
 */
export function generateFreeInvoicePdf(doc: jsPDF, data: FreeInvoiceData, symbol: string) {
  buildPdf(doc, { code: data.currencyCode, name: data.currencyCode, symbol }, 'Invoice', (ctx) => {
    const { doc: d, margin, pageW, pageH, footerH } = ctx;
    const w = pageW - margin * 2;
    const pageBottom = () => pageH - footerH - 6;

    // --- Identity block: sender (left) vs client + invoice meta (right) ---
    let y = ctx.headerH + 14;

    const rightX = margin + w / 2 + 8;

    // LEFT: business identity (logo lives in the shared chrome header)
    const fromAddrLines = data.fromAddress.split('\n').filter(Boolean);
    const fromLines = [data.businessName || 'Your Business', ...(data.fromEmail ? [data.fromEmail] : []), ...fromAddrLines];
    d.setFont('helvetica', 'bold');
    d.setFontSize(12);
    d.setTextColor(15, 23, 42);
    d.text(fromLines[0], margin, y);
    d.setFont('helvetica', 'normal');
    d.setFontSize(9);
    d.setTextColor(71, 85, 105);
    fromLines.slice(1).forEach((line, i) => {
      d.text(line, margin, y + 5 + i * 4.5);
    });

    // RIGHT: INVOICE wordmark, then meta stack
    d.setFont('helvetica', 'bold');
    d.setFontSize(16);
    d.setTextColor(15, 23, 42);
    d.text('INVOICE', margin + w, y, { align: 'right' });

    const metaRows: Array<[string, string]> = [
      ['INVOICE NO.', data.invoiceNumber || '-'],
      ['ISSUE DATE', data.issueDate ? formatDate(data.issueDate) : '-'],
      ['DUE DATE', data.dueDate ? formatDate(data.dueDate) : '-'],
    ];
    metaRows.forEach(([label, value], i) => {
      const rowY = y + 10 + i * 6;
      d.setFont('helvetica', 'bold');
      d.setFontSize(8);
      d.setTextColor(100, 116, 139);
      d.text(label, rightX, rowY);
      d.setFont('helvetica', 'normal');
      d.setFontSize(9);
      d.setTextColor(15, 23, 42);
      d.text(value, margin + w, rowY, { align: 'right' });
    });

    // "BILL TO" client block on the right, under the meta stack
    let clientY = y + 10 + metaRows.length * 6 + 6;
    d.setFont('helvetica', 'bold');
    d.setFontSize(8);
    d.setTextColor(100, 116, 139);
    d.text('BILL TO', rightX, clientY);
    clientY += 5;
    d.setFont('helvetica', 'bold');
    d.setFontSize(10);
    d.setTextColor(15, 23, 42);
    d.text(data.clientName || 'Client', rightX, clientY);
    d.setFont('helvetica', 'normal');
    d.setFontSize(9);
    d.setTextColor(71, 85, 105);
    const clientLines = [...(data.clientEmail ? [data.clientEmail] : []), ...data.clientAddress.split('\n').filter(Boolean)];
    clientLines.forEach((line, i) => {
      d.text(line, rightX, clientY + 5 + i * 4.5);
    });

    // Move past the taller of the two identity columns
    const leftBottom = y + (fromLines.length - 1) * 4.5 + 5;
    const rightBottom = clientY + 5 + clientLines.length * 4.5;
    y = Math.max(leftBottom, rightBottom) + 8;

    // --- Line items table ---
    const tableTop = y;
    const colDesc = margin + 4;
    const colQtyR = margin + w * 0.55;
    const colRateR = margin + w * 0.75;
    const colTotalR = margin + w - 4;

    d.setFillColor(15, 23, 42);
    d.rect(margin, tableTop, w, 9, 'F');
    d.setFont('helvetica', 'bold');
    d.setFontSize(8);
    d.setTextColor(255, 255, 255);
    d.text('SERVICE DESCRIPTION', colDesc, tableTop + 6);
    d.text('QTY', colQtyR, tableTop + 6, { align: 'right' });
    d.text('RATE', colRateR, tableTop + 6, { align: 'right' });
    d.text('AMOUNT', colTotalR, tableTop + 6, { align: 'right' });

    let rowY = tableTop + 9;
    data.items.forEach((item, i) => {
      const descLines = d.splitTextToSize(item.description || 'Service', w * 0.5) as string[];
      const rowH = Math.max(9, descLines.length * 4.5 + 4.5);
      if (rowY + rowH > pageBottom()) {
        d.addPage();
        rowY = ctx.headerH + 10;
      }
      if (i % 2 === 0) {
        d.setFillColor(248, 250, 252);
        d.rect(margin, rowY, w, rowH, 'F');
      }
      d.setFont('helvetica', 'normal');
      d.setFontSize(9);
      d.setTextColor(30, 41, 59);
      descLines.forEach((line, li) => {
        d.text(line, colDesc, rowY + 6 + li * 4.5);
      });
      d.text(String(item.qty), colQtyR, rowY + 6, { align: 'right' });
      d.text(formatMoney(item.rate, symbol), colRateR, rowY + 6, { align: 'right' });
      d.setFont('helvetica', 'bold');
      d.text(formatMoney(item.lineTotal, symbol), colTotalR, rowY + 6, { align: 'right' });
      rowY += rowH;
    });
    // Bottom border under the items table
    d.setDrawColor(226, 232, 240);
    d.setLineWidth(0.3);
    d.line(margin, rowY, margin + w, rowY);
    y = rowY + 6;

    // --- Totals block (right-aligned) ---
    const totals: Array<{ label: string; value: string; bold?: boolean }> = [
      { label: 'Subtotal', value: formatMoney(data.subtotal, symbol) },
    ];
    if (data.discountAmount > 0) totals.push({ label: `Discount (${data.discountPct}%)`, value: `− ${formatMoney(data.discountAmount, symbol)}` });
    if (data.taxAmount > 0) totals.push({ label: `Tax / VAT / GST (${data.taxPct}%)`, value: `+ ${formatMoney(data.taxAmount, symbol)}` });
    totals.push({ label: 'Amount Paid (deposit)', value: `− ${formatMoney(data.amountPaid, symbol)}` });
    totals.push({ label: 'Balance Due', value: formatMoney(data.balanceDue, symbol), bold: true });

    const totalsX = margin + w * 0.5;
    totals.forEach((t) => {
      if (y + 8 > pageBottom()) {
        d.addPage();
        y = ctx.headerH + 10;
        d.setFont('helvetica', 'bold');
        d.setFontSize(10);
        d.setTextColor(15, 23, 42);
      }
      d.setFont('helvetica', 'normal');
      d.setFontSize(9.5);
      d.setTextColor(71, 85, 105);
      d.text(t.label, totalsX, y + 5);
      d.setFont('helvetica', 'bold');
      d.setTextColor(t.bold ? 5 : 15, t.bold ? 150 : 23, t.bold ? 105 : 42);
      d.text(t.value, margin + w - 4, y + 5, { align: 'right' });
      y += 7;
    });

    // --- Payment details box ---
    if (data.paymentDetails.trim()) {
      y += 4;
      const detailLines = d.splitTextToSize(data.paymentDetails.trim(), w - 12) as string[];
      const boxH = detailLines.length * 4.5 + 10;
      if (y + boxH > pageBottom()) {
        d.addPage();
        y = ctx.headerH + 10;
      }
      d.setFillColor(248, 250, 252);
      d.roundedRect(margin, y, w, boxH, 2, 2, 'F');
      d.setFont('helvetica', 'bold');
      d.setFontSize(8);
      d.setTextColor(100, 116, 139);
      d.text('PAYMENT DETAILS', margin + 6, y + 6);
      d.setFont('helvetica', 'normal');
      d.setFontSize(9);
      d.setTextColor(30, 41, 59);
      detailLines.forEach((line, i) => {
        d.text(line, margin + 6, y + 12 + i * 4.5);
      });
      y += boxH;
    }

    // --- Optional notes line ---
    if (data.notes.trim()) {
      y += 4;
      const noteLines = d.splitTextToSize(`Notes: ${data.notes.trim()}`, w - 8) as string[];
      if (y + noteLines.length * 4.5 > pageBottom()) {
        d.addPage();
        y = ctx.headerH + 10;
      }
      d.setFont('helvetica', 'normal');
      d.setFontSize(8.5);
      d.setTextColor(71, 85, 105);
      noteLines.forEach((line, i) => {
        d.text(line, margin, y + 4 + i * 4.5);
      });
      y += noteLines.length * 4.5;
    }

    return { y };
  });
}
