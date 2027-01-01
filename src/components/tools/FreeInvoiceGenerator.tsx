import { useEffect, useMemo, useState } from 'react';
import { Eraser, FileText, Plus, Sparkles, Trash2 } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { Card } from '@/components/Card';
import { NumField, num } from './NumField';
import { AdvisoryNote } from './AdvisoryNote';
import { BrandBar, useBrandProfile } from './BrandBar';
import { PdfPreviewModal } from './PdfPreviewModal';
import { useToast } from '@/components/Toast';
import { formatMoney, todayISO } from '@/lib/format';
import { CURRENCIES, useApp } from '@/context/AppContext';
import { generateFreeInvoicePdf } from '@/lib/pdfFreeInvoice';
import { brandFileName } from '@/lib/pdfBrand';

interface LineItem {
  description: string;
  qty: string;
  rate: string;
}

export interface FreeInvoiceLineRow {
  description: string;
  qty: number;
  rate: number;
  lineTotal: number;
}

export interface FreeInvoiceData {
  businessName: string;
  fromEmail: string;
  fromAddress: string;
  clientName: string;
  clientEmail: string;
  clientAddress: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  currencyCode: string;
  items: FreeInvoiceLineRow[];
  subtotal: number;
  discountPct: number;
  discountAmount: number;
  taxPct: number;
  taxAmount: number;
  amountPaid: number;
  balanceDue: number;
  paymentDetails: string;
  notes: string;
}

interface CurrencyOption {
  code: string;
  symbol: string;
}

// The six invoice currencies the page promises, mapped to their symbols.
const INVOICE_CURRENCIES: CurrencyOption[] = [
  { code: 'USD', symbol: '$' },
  { code: 'GBP', symbol: '£' },
  { code: 'EUR', symbol: '€' },
  { code: 'PKR', symbol: 'Rs ' },
  { code: 'INR', symbol: '₹' },
  { code: 'AED', symbol: 'AED ' },
  { code: 'CAD', symbol: 'C$' },
  { code: 'AUD', symbol: 'A$' },
];

const PAYMENT_TERMS = ['Due on Receipt', 'Net 7', 'Net 15', 'Net 30'] as const;

const SAMPLE_ITEMS: LineItem[] = [
  { description: 'Web design — landing page concept & mockups', qty: '1', rate: '900' },
  { description: 'Front-end development (responsive build)', qty: '12', rate: '75' },
];

export function FreeInvoiceGenerator() {
  const { showToast } = useToast();
  const { brand, updateBrand } = useBrandProfile();
  const [fromEmail, setFromEmail] = useState('');
  const [fromAddress, setFromAddress] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('INV-1001');
  const [issueDate, setIssueDate] = useState(() => todayISO());
  const [dueDate, setDueDate] = useState('');
  const [paymentTerms, setPaymentTerms] = useState<(typeof PAYMENT_TERMS)[number]>('Net 15');
  const [items, setItems] = useState<LineItem[]>([{ description: '', qty: '1', rate: '' }]);
  const [discountPct, setDiscountPct] = useState('');
  const [taxPct, setTaxPct] = useState('');
  const [amountPaid, setAmountPaid] = useState('');
  const [paymentDetails, setPaymentDetails] = useState('');
  const [notes, setNotes] = useState('');
  const [previewDoc, setPreviewDoc] = useState<jsPDF | null>(null);

  const { currency: globalCurrency, setCurrency } = useApp();

  // The invoice selector and the top-navbar currency stay in sync: either one
  // updates the same global currency. Show the global currency in the list if
  // the user picked something outside the 8 invoice presets.
  const currencyCode = globalCurrency.code;
  const currencyOptions = INVOICE_CURRENCIES.some((c) => c.code === currencyCode)
    ? INVOICE_CURRENCIES
    : [...INVOICE_CURRENCIES, { code: currencyCode, symbol: globalCurrency.symbol }];
  const symbol = INVOICE_CURRENCIES.find((c) => c.code === currencyCode)?.symbol ?? globalCurrency.symbol;

  // Due date auto-follows issue date + payment terms (Due on Receipt = same
  // day, Net 7/15/30 = +N days). Picking a custom date still works — it just
  // gets recomputed the next time issue date or terms change.
  useEffect(() => {
    const days = paymentTerms === 'Net 7' ? 7 : paymentTerms === 'Net 15' ? 15 : paymentTerms === 'Net 30' ? 30 : 0;
    const d = new Date(`${issueDate || todayISO()}T00:00:00`);
    d.setDate(d.getDate() + days);
    const pad = (n: number) => String(n).padStart(2, '0');
    setDueDate(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`);
  }, [issueDate, paymentTerms]);

  const computed = useMemo(() => {
    const lineRows = items.map((item) => {
      const qty = num(item.qty) || 0;
      const rate = num(item.rate) || 0;
      return { ...item, qty, rate, lineTotal: qty * rate };
    });
    const subtotal = lineRows.reduce((sum, r) => sum + r.lineTotal, 0);
    const discountAmount = (subtotal * (num(discountPct) || 0)) / 100;
    const taxable = subtotal - discountAmount;
    const taxAmount = (taxable * (num(taxPct) || 0)) / 100;
    const balanceDue = taxable + taxAmount - (num(amountPaid) || 0);
    return { lineRows, subtotal, discountAmount, taxAmount, balanceDue };
  }, [items, discountPct, taxPct, amountPaid]);

  const setItem = (idx: number, patch: Partial<LineItem>) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  const addItem = () => setItems((prev) => [...prev, { description: '', qty: '1', rate: '' }]);

  const removeItem = (idx: number) => {
    setItems((prev) => (prev.length === 1 ? [{ description: '', qty: '1', rate: '' }] : prev.filter((_, i) => i !== idx)));
  };

  const buildData = (): FreeInvoiceData => ({
    businessName: brand.businessName,
    fromEmail,
    fromAddress,
    clientName,
    clientEmail,
    clientAddress,
    invoiceNumber,
    issueDate,
    dueDate,
    currencyCode: currencyCode,
    items: computed.lineRows,
    subtotal: computed.subtotal,
    discountPct: num(discountPct) || 0,
    discountAmount: computed.discountAmount,
    taxPct: num(taxPct) || 0,
    taxAmount: computed.taxAmount,
    amountPaid: num(amountPaid) || 0,
    balanceDue: computed.balanceDue,
    paymentDetails,
    notes,
  });

  const loadSample = () => {
    updateBrand({
      businessName: brand.businessName || 'Studio Nova Design',
      email: brand.email || 'hello@studionova.design',
    });
    setFromEmail(fromEmail || 'hello@studionova.design');
    setFromAddress('12 Creative Lane, Suite 4\nLiverpool L1 8HJ, United Kingdom');
    setClientName('Northwind Coffee Ltd.');
    setClientEmail('accounts@northwindcoffee.co.uk');
    setClientAddress('88 High Street\nManchester M1 2AB, United Kingdom');
    setInvoiceNumber('INV-1001');
    setIssueDate(todayISO());
    setPaymentTerms('Net 15');
    setCurrency(CURRENCIES.find((c) => c.code === 'USD')!);
    setItems(SAMPLE_ITEMS.map((i) => ({ ...i })));
    setDiscountPct('');
    setTaxPct('10');
    setAmountPaid('500');
    setPaymentDetails('Bank: Starling Bank · Account: 12345678 · Sort Code: 04-00-04\nWise: wise.com/pay/studionova · Payoneer: payoneer.com/studionova');
    setNotes('Thank you for your business — please quote the invoice number with your payment.');
  };

  const clearAll = () => {
    setFromEmail('');
    setFromAddress('');
    setClientName('');
    setClientEmail('');
    setClientAddress('');
    setInvoiceNumber('INV-1001');
    setIssueDate(todayISO());
    setPaymentTerms('Net 15');
    setCurrency(CURRENCIES.find((c) => c.code === 'USD')!);
    setItems([{ description: '', qty: '1', rate: '' }]);
    setDiscountPct('');
    setTaxPct('');
    setAmountPaid('');
    setPaymentDetails('');
    setNotes('');
  };

  const handlePreview = () => {
    const hasService = computed.lineRows.some((r) => r.lineTotal > 0);
    if (!hasService) {
      showToast('Add at least one service line with a quantity and rate before downloading the PDF.', 'info');
      return;
    }
    setPreviewDoc(buildPdfDoc());
  };

  const buildPdfDoc = (): jsPDF => {
    const doc = new jsPDF();
    generateFreeInvoicePdf(doc, buildData(), symbol);
    return doc;
  };

  const invoiceFileName = () => {
    const name = brand.businessName.trim().replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '');
    const invNo = invoiceNumber.trim().replace(/[^a-z0-9-]+/gi, '-') || 'INV-1001';
    return name ? `${name}-Invoice-${invNo}.pdf` : `Invoice-${invNo}.pdf`;
  };

  const inputCls =
    'w-full rounded-xl border border-line bg-app px-3.5 py-2.5 text-sm font-semibold text-ink outline-none transition-colors duration-200 placeholder:font-normal placeholder:text-muted/70 focus:border-accent focus:ring-2 focus:ring-accent/20';

  const labelCls = 'text-sm font-medium text-ink';

  const summaryRows: Array<{ label: string; value: string; accent?: boolean }> = [
    { label: 'Subtotal', value: formatMoney(computed.subtotal, symbol) },
    ...(computed.discountAmount > 0
      ? [{ label: `Discount (${num(discountPct) || 0}%)`, value: `- ${formatMoney(computed.discountAmount, symbol)}` }]
      : []),
    ...(computed.taxAmount > 0
      ? [{ label: `Tax / VAT / GST (${num(taxPct) || 0}%)`, value: `+ ${formatMoney(computed.taxAmount, symbol)}` }]
      : []),
    ...(num(amountPaid) > 0 ? [{ label: 'Amount Paid', value: `- ${formatMoney(num(amountPaid) || 0, symbol)}` }] : []),
    { label: 'Balance Due', value: formatMoney(computed.balanceDue, symbol), accent: true },
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* ============ LEFT: INPUTS ============ */}
      <Card as="section" ariaLabel="Invoice generator inputs" className="p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-ink">Invoice Details</h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={loadSample}
              className="flex items-center gap-1.5 rounded-lg border border-line bg-app px-3 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-accent hover:text-accent"
            >
              <Sparkles size={13} aria-hidden="true" />
              Load Sample Invoice
            </button>
            <button
              type="button"
              onClick={clearAll}
              className="flex items-center gap-1.5 rounded-lg border border-line bg-app px-3 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-red-400 hover:text-red-500"
            >
              <Eraser size={13} aria-hidden="true" />
              Clear
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {/* 1-line inline branding bar (shared) + your email & address */}
          <BrandBar brand={brand} updateBrand={updateBrand} />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="fi-your-email" className={labelCls}>Your Email</label>
              <input
                id="fi-your-email"
                type="email"
                value={fromEmail}
                onChange={(e) => setFromEmail(e.target.value)}
                placeholder="you@yourbusiness.com"
                className={inputCls}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="fi-your-address" className={labelCls}>Your Address</label>
              <input
                id="fi-your-address"
                type="text"
                value={fromAddress}
                onChange={(e) => setFromAddress(e.target.value)}
                placeholder="Street, City, Country"
                className={inputCls}
              />
            </div>
          </div>

          <div className="h-px bg-line" aria-hidden="true" />

          {/* Bill To */}
          <p className="text-xs font-bold uppercase tracking-wider text-muted">Bill To (Client)</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="fi-client-name" className={labelCls}>Client Name</label>
              <input
                id="fi-client-name"
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Acme Ltd."
                className={inputCls}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="fi-client-email" className={labelCls}>Client Email</label>
              <input
                id="fi-client-email"
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="accounts@acme.com"
                className={inputCls}
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="fi-client-address" className={labelCls}>Client Address</label>
            <input
              id="fi-client-address"
              type="text"
              value={clientAddress}
              onChange={(e) => setClientAddress(e.target.value)}
              placeholder="Street, City, Country"
              className={inputCls}
            />
          </div>

          <div className="h-px bg-line" aria-hidden="true" />

          {/* Invoice meta */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="fi-invoice-number" className={labelCls}>Invoice Number</label>
              <input
                id="fi-invoice-number"
                type="text"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className={inputCls}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="fi-issue-date" className={labelCls}>Issue Date</label>
              <input
                id="fi-issue-date"
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className={inputCls}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="fi-due-date" className={labelCls}>Due Date</label>
              <input
                id="fi-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="fi-terms" className={labelCls}>Payment Terms</label>
              <select
                id="fi-terms"
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value as (typeof PAYMENT_TERMS)[number])}
                className={inputCls}
              >
                {PAYMENT_TERMS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="fi-currency" className={labelCls}>Currency</label>
              <select
                id="fi-currency"
                value={currencyCode}
                onChange={(e) => {
                  const c = CURRENCIES.find((x) => x.code === e.target.value);
                  if (c) setCurrency(c);
                }}
                className={inputCls}
              >
                {currencyOptions.map((c) => (
                  <option key={c.code} value={c.code}>{c.code} {c.symbol.trim()}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="h-px bg-line" aria-hidden="true" />

          {/* Line items */}
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">Service Line Items</p>
            <button
              type="button"
              onClick={addItem}
              className="flex items-center gap-1.5 rounded-lg border border-line bg-app px-3 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-accent hover:text-accent"
            >
              <Plus size={13} aria-hidden="true" />
              Add Line
            </button>
          </div>
          <div className="flex flex-col gap-3">
            {computed.lineRows.map((row, idx) => (
              <div key={idx} className="rounded-xl border border-line bg-app p-3">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                  <div className="flex flex-1 flex-col gap-1">
                    <label htmlFor={`fi-item-desc-${idx}`} className="text-xs font-medium text-muted">Service Description</label>
                    <input
                      id={`fi-item-desc-${idx}`}
                      type="text"
                      value={row.description}
                      onChange={(e) => setItem(idx, { description: e.target.value })}
                      placeholder="e.g. Logo design — 3 concepts"
                      className={inputCls}
                    />
                  </div>
                  <div className="flex gap-2">
                    <div className="flex flex-col gap-1">
                      <label htmlFor={`fi-item-qty-${idx}`} className="text-xs font-medium text-muted">Qty / Hours</label>
                      <input
                        id={`fi-item-qty-${idx}`}
                        type="text"
                        inputMode="decimal"
                        value={row.qty}
                        onChange={(e) => setItem(idx, { qty: e.target.value })}
                        className={`${inputCls} tnum w-16 sm:w-20`}
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label htmlFor={`fi-item-rate-${idx}`} className="text-xs font-medium text-muted">Rate</label>
                      <input
                        id={`fi-item-rate-${idx}`}
                        type="text"
                        inputMode="decimal"
                        value={row.rate}
                        onChange={(e) => setItem(idx, { rate: e.target.value })}
                        className={`${inputCls} tnum w-24 sm:w-28`}
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-muted">Line Total</span>
                      <span className="tnum rounded-xl border border-line bg-card px-3 py-2.5 text-sm font-bold text-ink">
                        {formatMoney(row.lineTotal, symbol)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      aria-label={`Remove line ${idx + 1}`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center self-end rounded-lg text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Discount, tax, amount paid */}
          <div className="grid gap-4 sm:grid-cols-3">
            <NumField id="fi-discount" label="Discount %" value={discountPct} onChange={setDiscountPct} suffix="%" />
            <NumField id="fi-tax" label="Tax / VAT / GST %" value={taxPct} onChange={setTaxPct} suffix="%" />
            <NumField id="fi-paid" label="Amount Paid" value={amountPaid} onChange={setAmountPaid} symbol={symbol} />
          </div>
          <AdvisoryNote>
            Tax / VAT / GST rules vary by country and client location — every percentage on this invoice is editable, so enter the rate that applies to you and confirm it with your accountant.
          </AdvisoryNote>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="fi-payment-details" className={labelCls}>Bank / IBAN / Wise / Payoneer Payment Details</label>
            <textarea
              id="fi-payment-details"
              value={paymentDetails}
              onChange={(e) => setPaymentDetails(e.target.value)}
              rows={3}
              placeholder={'Bank name, IBAN / account number\nWise or Payoneer payment link'}
              className={`${inputCls} resize-y font-normal`}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="fi-notes" className={labelCls}>Notes (optional)</label>
            <input
              id="fi-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Thank-you line, purchase-order reference, anything else"
              className={inputCls}
            />
          </div>
        </div>
      </Card>

      {/* ============ RIGHT: LIVE SUMMARY ============ */}
      <Card as="section" ariaLabel="Invoice summary" className="flex flex-col p-5 sm:p-6">
        <div className="rounded-xl border border-line bg-app p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-muted">Balance Due</p>
          <p className="tnum mt-1 text-3xl font-extrabold text-accent">{formatMoney(computed.balanceDue, symbol)}</p>
          <p className="tnum mt-1 text-xs text-muted">
            {clientName.trim() ? `Payable by ${clientName.trim()}` : 'Add a client to personalise the invoice'}
            {dueDate ? ` · due ${dueDate}` : ''}
          </p>
        </div>

        <div className="mt-4 flex flex-col gap-1.5">
          {summaryRows.map((r) => (
            <div
              key={r.label}
              className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm ${
                r.accent ? 'bg-accent/10 font-bold text-ink' : 'text-muted'
              }`}
            >
              <span>{r.label}</span>
              <span className="tnum font-semibold">{r.value}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-xl border border-line bg-app p-4 text-xs leading-relaxed text-muted">
          <p className="font-semibold text-ink">White-label PDF preview</p>
          <p className="mt-1">
            Your logo and business name appear in the PDF header exactly as saved here — the client sees your brand, never ours. Everything is stored locally on your device.
          </p>
        </div>

        <div className="mt-auto flex flex-col gap-2 pt-6">
          <button
            type="button"
            onClick={handlePreview}
            className="flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-white transition-all duration-200 hover:brightness-110"
          >
            <FileText size={16} aria-hidden="true" />
            Preview / Download PDF
          </button>
        </div>
      </Card>

      {previewDoc && (
        <PdfPreviewModal doc={previewDoc} filename={invoiceFileName()} onClose={() => setPreviewDoc(null)} />
      )}
    </div>
  );
}
