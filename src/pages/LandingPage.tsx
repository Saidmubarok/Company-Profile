import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Compass, ShieldCheck } from 'lucide-react';
import { useLocale } from '../context/LocaleContext';
import { LocaleToggle } from '../components/common/LocaleToggle';
import { CreditsDialog } from '../components/tour/CreditsDialog';
import { companyInfo } from '../data/company';
import { tourManifest } from '../data/tour/manifest';

/**
 * Minimal Phase 2 entry page focused solely on launching and previewing the
 * 360° Virtual Tour prototype. The full 8-section Company Profile is scoped to Phase 3.
 */
export default function LandingPage() {
  const { t, pick } = useLocale();
  const [creditsOpen, setCreditsOpen] = useState(false);

  return (
    <div className="min-h-[100dvh] bg-[var(--surface-paper)] text-[var(--ink-primary)]">
      {/* Slim Header */}
      <header className="border-b border-[var(--border-subtle)] bg-[var(--surface-paper)]/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
          <div className="min-w-0">
            <p className="truncate font-semibold tracking-tight text-[var(--brand-teal)]">
              {companyInfo.legalName}
            </p>
            <p className="text-xs text-[var(--ink-secondary)]">{t.prototypeNotice}</p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <LocaleToggle variant="light" />
            <Link
              to={`/virtual-tour/${tourManifest.startNodeId}`}
              className="hidden items-center gap-1.5 rounded-full bg-[var(--brand-teal)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--brand-teal-muted)] sm:inline-flex"
            >
              <span>{t.enterTour}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 sm:py-14">
        {/* Hero Intro */}
        <section className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="font-mono-tabular text-xs font-medium uppercase tracking-wider text-[var(--brand-accent)]">
              {t.demoModeTag}
            </p>
            <h1 className="mt-3 text-[clamp(1.85rem,1.1rem+2.5vw,3rem)] font-bold leading-[1.12] tracking-tight text-[var(--brand-teal-deep)]">
              {t.landingTitle}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              {t.landingDescription}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to={`/virtual-tour/${tourManifest.startNodeId}`}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-teal)] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-teal-muted)]"
              >
                <Compass className="h-4 w-4 text-[var(--brand-accent)]" aria-hidden="true" />
                <span>{t.enterTour}</span>
              </Link>
              <button
                type="button"
                onClick={() => setCreditsOpen(true)}
                className="rounded-full border border-[var(--border-subtle)] bg-white px-5 py-3 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--brand-teal)] cursor-pointer"
              >
                {t.viewCreditsLink}
              </button>
            </div>

            <p className="mt-5 max-w-xl border-l-2 border-[var(--brand-accent)] pl-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {t.landingDisclaimer}
            </p>
          </div>

          <div className="lg:col-span-6">
            <Link
              to={`/virtual-tour/${tourManifest.startNodeId}`}
              className="group relative block overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[#0f1d20] shadow-lg"
            >
              <img
                src="/panoramas/demo/thumbs/finished-goods-warehouse.webp"
                alt={t.simulationBadge}
                width={480}
                height={240}
                className="aspect-[16/9] w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-5 text-white">
                <div>
                  <p className="text-[11px] font-medium text-[var(--brand-accent)]">{t.simulationBadge}</p>
                  <p className="mt-0.5 text-sm font-semibold">{t.enterTour}</p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm transition-colors group-hover:bg-[var(--brand-accent)] group-hover:text-[#111517]">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </Link>
          </div>
        </section>

        {/* 9 Simulated Areas Grid */}
        <section className="mt-14" aria-labelledby="areas-heading">
          <div className="flex items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-3">
            <h2 id="areas-heading" className="text-lg font-semibold text-[var(--brand-teal-deep)]">
              {t.viewAreasLabel}
            </h2>
            <span className="font-mono-tabular text-xs text-[var(--ink-secondary)]">
              01 — 09
            </span>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tourManifest.nodes.map((node) => (
              <Link
                key={node.id}
                to={`/virtual-tour/${node.id}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-white transition-colors hover:border-[var(--brand-teal)]"
              >
                <div className="relative aspect-[2/1] overflow-hidden bg-[var(--surface-stone)]">
                  <img
                    src={node.assets.thumbnailUrl}
                    alt={pick(node.name)}
                    width={480}
                    height={240}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="font-mono-tabular absolute left-3 top-3 rounded-md bg-black/65 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
                    {String(node.order).padStart(2, '0')}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-[11px] font-medium text-[var(--brand-accent)]">
                    {pick(node.category)}
                  </p>
                  <h3 className="mt-1 text-sm font-semibold text-[var(--ink-primary)]">
                    {pick(node.name)}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {pick(node.summary)}
                  </p>
                  <div className="mt-3 flex items-center gap-1 pt-1 text-xs font-medium text-[var(--brand-teal)]">
                    <span>{t.openArea360}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Tier 1 Verified Certifications Footer Note */}
        <section className="mt-12 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-stone)]/60 p-5 sm:flex sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--brand-teal-deep)]">
            <ShieldCheck className="h-4 w-4 text-[var(--brand-teal)]" aria-hidden="true" />
            <span>{t.verifiedFactsLabel}</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2 sm:mt-0">
            {companyInfo.certifications.map((cert) => (
              <span
                key={cert.name}
                className="rounded-full border border-[var(--border-subtle)] bg-white px-3 py-1 text-xs font-medium text-[var(--ink-primary)]"
              >
                {cert.name}
              </span>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border-subtle)] py-6 text-center text-xs text-[var(--ink-secondary)]">
        <p>
          {companyInfo.legalName} · {companyInfo.address}
        </p>
      </footer>

      <CreditsDialog open={creditsOpen} onClose={() => setCreditsOpen(false)} />
    </div>
  );
}
