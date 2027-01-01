import { Link } from 'react-router-dom';
import { NavBar } from '@/components/NavBar';
import { Footer } from '@/components/Footer';
import { PageHeader } from '@/components/PageHeader';

export default function DisclosurePage() {
  return (
    <>
      <NavBar />
      <main id="main-content">
        <PageHeader
          h1="Affiliate Disclosure"
          lead="Full transparency about how iLoveMyProfit stays free. Last updated: January 2026."
        />

        <article className="mx-auto max-w-3xl px-4 py-12">
          <div className="flex flex-col gap-6 text-sm leading-relaxed text-muted">
            <section>
              <h2 className="text-xl font-bold text-ink">Our Commitment</h2>
              <p className="mt-2">
                iLoveMyProfit is free to use, and we intend to keep it that way. To fund hosting and development, we
                participate in affiliate programmes and display advertising. This page explains exactly what that means,
                in line with the U.S. Federal Trade Commission (FTC) endorsement guidelines and similar international
                transparency rules.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-ink">What Is an Affiliate Link?</h2>
              <p className="mt-2">
                An affiliate link is a special URL that tracks whether you signed up for a service after clicking from
                our site. If you do, we may receive a commission from the partner — sometimes a flat fee, sometimes a
                percentage, sometimes a bonus credit to our own account. The tracking is handled by the partner; we
                never see your personal or payment details.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-ink">It Never Costs You More</h2>
              <p className="mt-2">
                Commissions are paid by the partner company out of its own marketing budget. You pay the same price —
                and through our offers, you often pay <em>less</em>, since several of our partner deals include free
                trials, bonuses or discounts you would not get going directly.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-ink">Where Affiliate Links Appear</h2>
              <p className="mt-2">
                Currently, affiliate links appear only in the "Recommended Business Stack — Exclusive Partner Offers"
                section on our home page. Each card is clearly labelled as a partner offer. They do not appear inside
                calculators, guides, or PDF reports, and partner offers never influence calculation results.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-ink">How We Choose Partners</h2>
              <p className="mt-2">
                We only feature tools we consider genuinely useful for the same audience our calculators serve: online
                sellers, freelancers and small businesses. Rankings and inclusion are our editorial choice; partners
                cannot pay to alter calculation results or guide content.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-ink">Advertising</h2>
              <p className="mt-2">
                In addition to affiliate offers, we display ads through third-party networks such as Google AdSense
                and/or Adsterra in clearly-labelled "Advertisement" containers. We do not control the specific ads
                shown, and an ad's appearance is not an endorsement.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-ink">Questions?</h2>
              <p className="mt-2">
                Want to know more about our partnerships, or propose one? Contact us at{' '}
                <a href="mailto:contact@ilovemyprofit.com" className="font-semibold text-accent hover:underline">
                  contact@ilovemyprofit.com
                </a>
                . See also our <Link to="/privacy-policy" className="font-semibold text-accent hover:underline">Privacy Policy</Link> and{' '}
                <Link to="/terms" className="font-semibold text-accent hover:underline">Terms of Service</Link>.
              </p>
            </section>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
