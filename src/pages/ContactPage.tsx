import { useState } from 'react';
import { Mail, Send, CheckCircle2, MessageSquare, HelpCircle, Briefcase } from 'lucide-react';
import { NavBar } from '@/components/NavBar';
import { Footer } from '@/components/Footer';
import { PageHeader } from '@/components/PageHeader';

const REASONS = [
  { id: 'support', label: 'Product Support', icon: MessageSquare },
  { id: 'feedback', label: 'Feedback / Feature Idea', icon: HelpCircle },
  { id: 'business', label: 'Business / Partnership', icon: Briefcase },
];

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', reason: 'support', message: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <>
      <NavBar />
      <main id="main-content">
        <PageHeader
          h1="Contact Us"
          lead="Questions, feedback or partnership inquiries — we read every message and typically reply within 2 business days."
        />

        <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 lg:grid-cols-5">
          <aside aria-label="Contact information" className="lg:col-span-2">
            <div className="flex flex-col gap-4">
              <div className="rounded-2xl border border-line bg-card p-5 shadow-soft">
                <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
                  <Mail size={16} className="text-accent" aria-hidden="true" />
                  Email Us Directly
                </h2>
                <a
                  href="mailto:contact@ilovemyprofit.com"
                  className="mt-2 block break-all text-sm font-semibold text-accent hover:underline"
                >
                  contact@ilovemyprofit.com
                </a>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  Best for support questions, billing issues with partners, and legal or privacy requests.
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-card p-5 shadow-soft">
                <h2 className="text-sm font-bold text-ink">What to include</h2>
                <ul className="mt-2 flex list-disc flex-col gap-1 pl-4 text-xs leading-relaxed text-muted">
                  <li>Which tool you were using (Profit Check, Break-Even, Payment Reminder)</li>
                  <li>Your browser or device if something looked broken</li>
                  <li>For partnerships: your audience size and channel</li>
                </ul>
              </div>

              <div className="rounded-2xl bg-accent/10 p-5">
                <h2 className="text-sm font-bold text-ink">No accounts, ever</h2>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  There is no user database on iLoveMyProfit, so we cannot look up your past calculations — they live
                  only in your browser. If you deleted them, they are gone.
                </p>
              </div>
            </div>
          </aside>

          <section aria-label="Contact form" className="lg:col-span-3">
            <div className="rounded-2xl border border-line bg-card p-6 shadow-soft sm:p-8">
              {sent ? (
                <div className="flex flex-col items-center gap-3 py-10 text-center animate-pop-in" role="status">
                  <CheckCircle2 size={48} className="text-accent" aria-hidden="true" />
                  <h2 className="text-xl font-bold text-ink">Message Ready to Send</h2>
                  <p className="max-w-sm text-sm text-muted">
                    Thanks, {form.name || 'friend'}! Your mail client should have opened with your message. If not,
                    email us directly at contact@ilovemyprofit.com.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSent(false);
                      setForm({ name: '', email: '', reason: 'support', message: '' });
                    }}
                    className="mt-2 rounded-lg border border-line px-4 py-2 text-sm font-semibold text-muted transition-colors hover:border-accent hover:text-accent"
                  >
                    Write another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="c-name" className="text-sm font-medium text-ink">
                      Your Name <span className="text-red-500" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="c-name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="rounded-xl border border-line bg-app px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20"
                      placeholder="e.g. Sara Ahmed"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="c-email" className="text-sm font-medium text-ink">
                      Your Email <span className="text-red-500" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="rounded-xl border border-line bg-app px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20"
                      placeholder="you@example.com"
                    />
                  </div>

                  <fieldset>
                    <legend className="mb-2 text-sm font-medium text-ink">What is this about?</legend>
                    <div className="flex flex-wrap gap-2">
                      {REASONS.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          aria-pressed={form.reason === r.id}
                          onClick={() => setForm({ ...form, reason: r.id })}
                          className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all duration-200 ${
                            form.reason === r.id
                              ? 'bg-accent text-white'
                              : 'border border-line bg-app text-muted hover:border-accent hover:text-accent'
                          }`}
                        >
                          <r.icon size={13} aria-hidden="true" />
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="c-message" className="text-sm font-medium text-ink">
                      Message <span className="text-red-500" aria-hidden="true">*</span>
                    </label>
                    <textarea
                      id="c-message"
                      required
                      rows={6}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="rounded-xl border border-line bg-app px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20"
                      placeholder="Tell us what's on your mind..."
                    />
                  </div>

                  <button
                    type="submit"
                    className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-bold text-white transition-all duration-200 hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <Send size={15} aria-hidden="true" />
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
