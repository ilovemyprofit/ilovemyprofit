import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { NavBar } from '@/components/NavBar';
import { Footer } from '@/components/Footer';
import { CookieBanner } from '@/components/CookieBanner';
import { AdSlot } from '@/components/AdSlot';
import { AffiliateDirectory } from '@/components/AffiliateShowcase';
import { FreeInvoiceGenerator } from '@/components/tools/FreeInvoiceGenerator';
import { Faq, type FaqItem } from '@/components/Faq';

const TITLE = 'Free Simple PDF Invoice Generator — No Login Required (2027) | iLoveMyProfit';
const DESCRIPTION =
  'Create and download clean, white-label PDF invoices in seconds with zero signup. Upload your logo, auto-save business details locally, and export watermark-free client invoices.';
const H1 = 'Free Simple PDF Invoice Generator — No Login Required (2027)';
const PAGE_URL = 'https://ilovemyprofit.com/free-invoice-generator';

const FAQS: FaqItem[] = [
  {
    q: 'Do I need to create an account or sign in to use this invoice generator?',
    a: 'No. There is no login, no email confirmation and no account of any kind. Your business details, logo and invoice history are saved in your own browser storage on your own device — nothing is uploaded to a server, and clearing your browser data is all it takes to erase everything.',
  },
  {
    q: 'What does white-label branding mean on the PDF invoice?',
    a: 'The invoice PDF carries your logo and your business or freelancer name in the header, so it looks like it came from your own studio — not from a tool. The only reference to the generator is a single small credit line at the bottom of the page; everything the client reads is yours.',
  },
  {
    q: 'Can I invoice international clients in other currencies?',
    a: 'Yes. Choose USD, GBP, EUR, PKR, INR, AED, CAD or AUD and every amount — line totals, tax, discount and balance due — formats with that currency symbol. If you bill across borders often, it is worth comparing what payment rails take before the money lands: see our Payoneer & Wise fee calculator.',
  },
  {
    q: 'How should I handle tax, VAT or GST on a freelance invoice?',
    a: 'Enter the percentage that applies to your registration status and your client\u2019s location — every field is editable. Reverse-charge VAT, exemption notes and country-specific rules are your responsibility to confirm; the invoice simply applies the rate you type and shows the calculation plainly on the PDF.',
  },
  {
    q: 'What should I do when a client pays late?',
    a: 'Start with a friendly nudge the day after the due date, escalate to a firm reminder with a specific deadline after a week, and send a final notice after 30 days. Our free payment reminder generator writes all three tones for you, and you can add an agreed late fee to the total before you send it.',
  },
];

const PAYMENT_TERMS_ROWS: string[][] = [
  ['Due on Receipt', 'Deposits, trial projects, first-time clients or urgent one-off work', 'Fastest — you are paid immediately, but clients expect a reason'],
  ['Net 7', 'Small deliverables, retainers with long-standing clients', 'Very fast — about a week, gentle on the relationship'],
  ['Net 15', 'The freelance default: milestone or project invoices', 'Balanced — predictable mid-month cash flow'],
  ['Net 30', 'Larger agencies and corporate clients with procurement cycles', 'Slowest — often 30–45 days in practice; price for the wait'],
];

function breadcrumbJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://ilovemyprofit.com/' },
      { '@type': 'ListItem', position: 2, name: 'Tools & Guides', item: 'https://ilovemyprofit.com/guides' },
      { '@type': 'ListItem', position: 3, name: 'Free PDF Invoice Generator', item: PAGE_URL },
    ],
  };
}

function faqJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

function appJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Free Simple PDF Invoice Generator',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: PAGE_URL,
    description: DESCRIPTION,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };
}

export default function FreeInvoiceGeneratorPage() {
  useEffect(() => {
    document.title = TITLE;

    const setMeta = (key: string, content: string) => {
      let el = document.head.querySelector('meta[name="description"]');
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute('name', 'description');
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };
    setMeta('description', DESCRIPTION);

    let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = PAGE_URL;

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'ilmp-jsonld';
    script.text = JSON.stringify([appJsonLd(), faqJsonLd(), breadcrumbJsonLd()]);
    document.head.appendChild(script);

    return () => {
      document.getElementById('ilmp-jsonld')?.remove();
    };
  }, []);

  return (
    <>
      <NavBar />
      <main id="main-content">
        <nav aria-label="Breadcrumb" className="mx-auto max-w-7xl px-4 pt-6">
          <ol className="flex flex-wrap items-center gap-1 text-xs text-muted">
            <li>
              <Link to="/" className="transition-colors hover:text-accent">Home</Link>
            </li>
            <li aria-hidden="true"><ChevronRight size={12} /></li>
            <li>
              <Link to="/guides" className="transition-colors hover:text-accent">Tools & Guides</Link>
            </li>
            <li aria-hidden="true"><ChevronRight size={12} /></li>
            <li aria-current="page" className="font-semibold text-ink">Free PDF Invoice Generator</li>
          </ol>
        </nav>

        <section aria-label="Invoice generator" className="mx-auto max-w-7xl px-4 pt-6 sm:pt-8">
          <header className="mx-auto max-w-3xl text-center">
            <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{H1}</h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">{DESCRIPTION}</p>
          </header>

          <div className="mt-8">
            <FreeInvoiceGenerator />
          </div>
        </section>

        <article className="mx-auto max-w-3xl px-4 py-12">
          <p className="text-sm leading-relaxed text-muted sm:text-base">
            A clear invoice is not paperwork — it is the last step of the sales process, and the one that decides when
            the money actually arrives. Freelancers, contractors and consultants who structure invoices well get paid
            days or weeks earlier than those who send a bare total with a due date. This guide walks through how to
            structure an invoice that clients pay quickly, how to choose between Net 7, Net 15 and Net 30, and exactly
            what payment instructions belong at the bottom of the page.
          </p>

          <section className="mt-8">
            <h2 className="text-xl font-bold text-ink sm:text-2xl">How to structure a freelance invoice clients pay fast</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Every professional invoice carries the same skeleton: your business identity at the top (name, email and
              address), a "Bill To" block naming the person or company that owes you money, a unique invoice number, an
              issue date, a due date, and an itemised list of the services delivered. Each line should describe the work
              in the client's own vocabulary — "Landing page concept and mockups" gets approved faster than "Design
              work, phase 1" because whoever approves it instantly recognises the deliverable.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Itemisation is your audit trail. Quantity and rate per line lets a client's accounts team match the
              invoice to a purchase order without emailing you, and every point of friction you remove shortens the
              payment cycle. Add the amounts already paid — a deposit or upfront instalment — as a visible deduction so
              the balance due is unambiguous, and finish with the payment reference details so the client never has to
              ask where to send the money.
            </p>

            <h3 className="mt-6 text-base font-bold text-ink">The details that prevent payment delays</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Most late payments are not disputes — they are logistics. The invoice went to a generic inbox, the
              approver could not match it to a PO, or the payer did not know which account to use. Three habits prevent
              all three: send the invoice to a named person and cc the accounts address, put the PO or project reference
              in the notes, and spell out the full payment route — bank, IBAN, Wise or Payoneer link — on the invoice
              itself. If a client pays through a cross-border rail, model what that rail costs you first with our
              Payoneer &amp; Wise fee calculator so the amount you invoice is the amount that lands.
            </p>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-bold text-ink sm:text-2xl">Choosing payment terms: Due on Receipt vs Net 7 vs Net 15 vs Net 30</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              "Net 30" means the full balance is due 30 days after the invoice date; Net 15 and Net 7 compress that to
              two weeks and one. The right term depends on who the client is and how the project is structured, not on
              what feels politely safe. The comparison below shows when each term earns its place.
            </p>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
              <table className="w-full border-collapse text-sm">
                <caption className="sr-only">2027 comparison of standard freelance payment terms</caption>
                <thead>
                  <tr className="bg-app">
                    {['Payment term', 'Best use case', 'Typical cashflow speed'].map((h) => (
                      <th key={h} scope="col" className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wide text-ink">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {PAYMENT_TERMS_ROWS.map((row) => (
                    <tr key={row[0]} className="border-t border-line bg-card">
                      {row.map((cell, j) => (
                        <td key={j} className={`px-4 py-3 ${j === 0 ? 'font-semibold text-ink' : 'text-muted'}`}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              A practical default for consultants: deposits and small deliverables on Due on Receipt or Net 7, project
              milestones on Net 15, and Net 30 only for large corporate clients whose payment cycles genuinely demand
              it — and price that wait into the quote. Whatever term you choose, put the due date on the invoice
              itself. An invoice that says "payable on receipt" with no date ages badly; a date creates a deadline the
              client's system can chase.
            </p>
          </section>

          <section aria-labelledby="worked-example-heading" className="mt-10">
            <h2 id="worked-example-heading" className="text-xl font-bold text-ink sm:text-2xl">Real-World Worked Example</h2>
            <div className="mt-4 rounded-2xl border border-accent/30 bg-accent/10 p-5 shadow-soft sm:p-6">
              <h3 className="text-base font-bold text-ink sm:text-lg">$1,800 web design project with a 10% tax and a $500 deposit</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                You deliver a web design project for $1,800 and invoice it on Net 15 terms. The client paid a $500
                upfront deposit when the contract started, and 10% sales tax applies to the service.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                The invoice shows a subtotal of $1,800, tax of $180 (10% × $1,800), and a total of $1,980. The $500
                deposit appears as Amount Paid, so the balance due is $1,480 — the single number the client's accounts
                team needs. Because the deposit is itemised rather than silently netted, the client can reconcile the
                invoice against the original contract without emailing you, and you get paid on the first pass.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-ink sm:text-base">
                <strong>Calculation:</strong> $1,800 subtotal + 10% tax ($180) = $1,980 total − $500 deposit paid = $1,480 balance due.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ink sm:text-base">
                <strong>What this tells you:</strong> show the deposit on the invoice, don't just subtract it. Transparent
                maths gets approved faster, and a clean balance-due figure is what a payment chase refers to if the
                deadline passes.
              </p>
            </div>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-bold text-ink sm:text-2xl">When invoices slip: the follow-up system</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Even clean invoices go unpaid sometimes, and the follow-up matters as much as the invoice. Nudge politely
              a day after the due date, firm up with a specific deadline after a week, and send a written final notice
              after 30. The free{' '}
              <Link to="/payment-reminder-generator" className="font-semibold text-accent underline underline-offset-2 transition-colors hover:opacity-80">
                payment reminder generator
              </Link>{' '}
              writes all three tones for you, and if late payments are a recurring leak, the{' '}
              <Link to="/late-fee-calculator-invoices" className="font-semibold text-accent underline underline-offset-2 transition-colors hover:opacity-80">
                invoice late fee calculator
              </Link>{' '}
              shows exactly what an agreed late fee adds to an overdue balance before you claim it.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              For international clients, remember the fee conversation cuts both ways: the invoice is what they owe you,
              but the payout rail is what you actually receive. Run both sides through the{' '}
              <Link to="/payoneer-wise-fee-calculator" className="font-semibold text-accent underline underline-offset-2 transition-colors hover:opacity-80">
                Payoneer &amp; Wise fee calculator
              </Link>{' '}
              before your next cross-border quote, so the rate you agree survives the conversion.
            </p>
          </section>

          <Faq items={FAQS} className="mt-12 pt-2" headingClassName="text-left mb-5" listClassName="mt-0" />
        </article>

        <div className="mx-auto max-w-7xl px-4 pb-4">
          <AffiliateDirectory />
        </div>
      </main>

      <div className="mx-auto max-w-7xl px-4 pb-8">
        <AdSlot id="ad-slot-2" label="Advertisement" />
      </div>

      <Footer />
      <CookieBanner />
    </>
  );
}
