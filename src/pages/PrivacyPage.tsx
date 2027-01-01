import { NavBar } from '@/components/NavBar';
import { Footer } from '@/components/Footer';
import { PageHeader } from '@/components/PageHeader';

export default function PrivacyPage() {
  return (
    <>
      <NavBar />
      <main id="main-content">
        <PageHeader
          h1="Privacy Policy"
          lead="Last updated: January 2026. The short version: your calculations never leave your device."
        />

        <article className="mx-auto max-w-3xl px-4 py-12">
          <div className="flex flex-col gap-6 text-sm leading-relaxed text-muted">
            <section>
              <h2 className="text-xl font-bold text-ink">1. Who We Are</h2>
              <p className="mt-2">
                iLoveMyProfit ("we", "us") operates the website ilovemyprofit.com, a free suite of business calculators.
                For any privacy questions, contact us at{' '}
                <a href="mailto:contact@ilovemyprofit.com" className="font-semibold text-accent hover:underline">
                  contact@ilovemyprofit.com
                </a>
                .
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-ink">2. Data We Do NOT Collect</h2>
              <p className="mt-2">
                We do not require accounts, we do not ask for your name, and we do not receive the numbers you enter
                into our calculators. Profit figures, break-even inputs, client names and invoice amounts are processed
                entirely inside your browser and are never transmitted to our servers.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-ink">3. Browser Local Storage</h2>
              <p className="mt-2">
                To make the tools useful, we store small pieces of data in your browser's local storage: your selected
                currency, your light/dark theme preference, your cookie-consent choice, and your last 5 calculations
                (the "Recent Calculations" list). This data stays on your device, is not accessible to us, and you can
                erase it at any time by clearing your browser data or clicking "Clear All History" in the Recent
                Calculations panel.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-ink">4. Cookies</h2>
              <p className="mt-2">
                iLoveMyProfit itself sets no tracking cookies. Third parties described below may set cookies when their
                services load. Your consent choice is stored in local storage and honoured on every visit.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-ink">5. Analytics</h2>
              <p className="mt-2">
                We may use privacy-respecting, aggregate analytics to understand overall tool usage (page views, button
                clicks). Analytics never see the values you type — only that a tool was used. Where required by law, we
                request consent before loading analytics scripts.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-ink">6. Third-Party Advertising</h2>
              <p className="mt-2">
                We display advertising through networks such as Google AdSense and/or Adsterra. These networks may use
                cookies or similar technologies to serve and measure ads, including personalised ads in some regions.
                Each ad slot on our site is clearly labelled "Advertisement". You can opt out of personalised
                advertising through your Google Ads Settings or your device's advertising controls.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-ink">7. Affiliate Links</h2>
              <p className="mt-2">
                Some outbound links to partner tools (store builders, payment providers, hosting) are affiliate links,
                meaning we may earn a commission if you sign up. These partners have their own privacy policies, which
                apply once you leave our site. See our Affiliate Disclosure for details.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-ink">8. Children's Privacy</h2>
              <p className="mt-2">
                iLoveMyProfit is a business tooling site and is not directed at children under 13. We do not knowingly
                collect personal information from children.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-ink">9. Your Rights</h2>
              <p className="mt-2">
                Under regulations such as the GDPR, you have rights to access, correct or delete personal data. Since we
                hold almost none, most rights are exercised by simply clearing your browser storage. For anything else,
                email us at contact@ilovemyprofit.com.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-ink">10. Changes to This Policy</h2>
              <p className="mt-2">
                We may update this policy as the site evolves. Material changes will be reflected by a new "last
                updated" date at the top of this page.
              </p>
            </section>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
