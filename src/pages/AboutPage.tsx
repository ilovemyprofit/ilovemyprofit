import { Link } from 'react-router-dom';
import { Lock, Zap, HeartHandshake } from 'lucide-react';
import { NavBar } from '@/components/NavBar';
import { Footer } from '@/components/Footer';
import { PageHeader } from '@/components/PageHeader';

const VALUES = [
  {
    icon: Lock,
    title: 'Privacy by Design',
    desc: 'Your numbers stay in your browser. No accounts, no uploads, no tracking of your business data.',
  },
  {
    icon: Zap,
    title: 'Speed Above All',
    desc: 'Every tool answers live as you type. No submit buttons, no loading spinners, no signup walls.',
  },
  {
    icon: HeartHandshake,
    title: 'Free Forever',
    desc: 'Supported by clearly-labelled partner offers and ad slots — never by charging the people we built this for.',
  },
];

export default function AboutPage() {
  return (
    <>
      <NavBar />
      <main id="main-content">
        <PageHeader
          h1="About iLoveMyProfit"
          lead="A free, independent toolkit built for the millions of sellers, freelancers and small businesses pricing blind."
        />

        <div className="mx-auto max-w-3xl px-4 py-12">
          <article className="flex flex-col gap-6 text-sm leading-relaxed text-muted">
            <h2 className="text-xl font-bold text-ink">Why we exist</h2>
            <p>
              iLoveMyProfit started with a simple observation: small online businesses work incredibly hard on sales, yet
              most have no clear picture of what they actually earn. Platform commissions, gateway fees, COD handling,
              delivery surcharges and ad spend quietly erode revenue — and traditional accounting tools are built for
              accountants, not for a seller checking one product at 11pm.
            </p>

            <h2 className="text-xl font-bold text-ink">What we build</h2>
            <p>
              We build focused, effortless tools in the spirit of the utilities people already love: pick a tool, enter
              your numbers, get an answer. True profit after fees. Break-even points translated into daily order
              targets. Overdue invoice reminders that get you paid without damaging the relationship. Every result is
              exportable as a clean, branded PDF you can share with partners, accountants or clients.
            </p>

            <h2 className="text-xl font-bold text-ink">Our principles</h2>
            <ul className="grid gap-4 sm:grid-cols-3">
              {VALUES.map((v) => (
                <li key={v.title} className="card-lift rounded-xl border border-line bg-card p-5 shadow-soft">
                  <v.icon size={22} className="mb-2 text-accent" aria-hidden="true" />
                  <h3 className="text-sm font-bold text-ink">{v.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed">{v.desc}</p>
                </li>
              ))}
            </ul>

            <h2 className="text-xl font-bold text-ink">How we stay free</h2>
            <p>
              Every core tool is and always will be free. The site is supported by clearly-labelled advertising slots and
              a small set of hand-picked partner offers — tools like store builders and payment accounts we believe
              genuinely help sellers grow. We never sell your data, because your calculations never leave your device.
              Read our <Link to="/disclosure" className="font-semibold text-accent hover:underline">affiliate disclosure</Link> and{' '}
              <Link to="/privacy-policy" className="font-semibold text-accent hover:underline">privacy policy</Link> for the details.
            </p>

            <h2 className="text-xl font-bold text-ink">Get in touch</h2>
            <p>
              Questions, ideas, or a fee you think we should highlight? We read everything. Reach us at{' '}
              <a href="mailto:contact@ilovemyprofit.com" className="font-semibold text-accent hover:underline">
                contact@ilovemyprofit.com
              </a>{' '}
              or through the <Link to="/contact" className="font-semibold text-accent hover:underline">contact page</Link>.
            </p>
          </article>
        </div>
      </main>
      <Footer />
    </>
  );
}
