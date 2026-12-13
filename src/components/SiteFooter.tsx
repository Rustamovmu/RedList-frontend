import Form from 'next/form';
import Link from 'next/link';
import { HomeLink } from '@/components/shell/HomeLink';
import { Mark, Wordmark } from '@/components/shell/Mark';
import { RisingLines } from '@/components/shell/RisingLines';

/** The middle column's large links: where a visitor goes next. */
const PAGES = [
  { href: '/species', label: 'Explore species' },
  { href: '/map', label: 'Map' },
  { href: '/compare', label: 'Compare' },
  { href: '/support', label: 'Support directory' },
  { href: '/about', label: 'About' },
];

/**
 * The pages that show how the site knows what it says. Their heading is not "How do we know?": every profile already has a
 * section by that name (PLAN §4), and two headings with one name would be ambiguous there.
 */
const PROOF = [
  { href: '/methodology', label: 'Methodology' },
  { href: '/sources', label: 'Sources' },
  { href: '/credits', label: 'Photo credits' },
];

/**
 * A navy footer in three centred columns divided by hairlines, after the owner's reference (D-084): the logo as a seal
 * with what the site is, large page links over our sources and methods, and a species search that leads to
 * the reviewed ways to help. The rising lines (D-036) draw the horizon above the bottom row.
 * Nothing in it is invented: no address, badges or social accounts, which Wildward does not have.
 */
export function SiteFooter() {
  return (
    <footer className="overflow-hidden bg-panel">
      <div className="wrap grid divide-y divide-white/15 text-center lg:grid-cols-3 lg:divide-x lg:divide-y-0 lg:pt-16 lg:pb-8">
        <section aria-labelledby="footer-about" className="flex flex-col items-center gap-6 py-12 lg:py-0 lg:pr-8 xl:pr-10">
          <h2 id="footer-about" className="sr-only">About Wildward</h2>
          {/* The logo links home, like the header's: on the home page it scrolls back up to the hero (D-056). */}
          <HomeLink className="flex flex-col items-center text-white hover:[&_.seal-words]:text-lime">
            <Seal />
            <Wordmark className="text-[clamp(2.5rem,3.5vw,3rem)] leading-none" />
          </HomeLink>
          <p className="max-w-[40ch] text-[0.9375rem] leading-relaxed text-balance text-fog">
            Wildward is an independent educational catalogue. It is not affiliated with the IUCN or any organization listed on it.
          </p>
          <p className="max-w-[34ch] text-[0.9375rem] leading-relaxed font-semibold text-balance text-white lg:mt-auto">
            Catalogue figures describe this site&apos;s coverage, not global biodiversity totals.
          </p>
        </section>

        <div className="flex flex-col items-center justify-between gap-10 py-12 lg:px-6 lg:py-0 xl:px-10">
          <nav aria-labelledby="footer-pages">
            <h2 id="footer-pages" className="sr-only">Footer</h2>
            <ul className="flex flex-col items-center">
              {PAGES.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="inline-flex min-h-12 items-center text-[clamp(1.5rem,2vw,1.8125rem)] font-bold tracking-[-0.02em] text-white decoration-2 underline-offset-[0.3em] hover:text-lime hover:underline"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {/* One row where the three fit (19.5rem; a phone at 360 px gives 20rem), a stack otherwise: never a lone pill on a second row. */}
          <nav aria-labelledby="footer-proof" className="@container w-full">
            <h2 id="footer-proof" className="text-[0.9375rem] font-semibold text-muted">Our sources and methods</h2>
            <ul className="mt-4 flex flex-col items-center gap-1.5 @[20rem]:flex-row @[20rem]:justify-center">
              {PROOF.map((l) => (
                <li key={l.href} className="w-full max-w-[15rem] @[20rem]:w-auto">
                  <Link
                    href={l.href}
                    className="flex min-h-11 w-full items-center justify-center rounded-full border border-white/35 px-3 text-[0.8125rem] font-semibold whitespace-nowrap text-white hover:border-lime hover:text-lime"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <section aria-labelledby="footer-help" className="flex flex-col items-center justify-between gap-8 py-12 lg:py-0 lg:pl-8 xl:pl-10">
          <div>
            <h2 id="footer-help" className="type-display text-[clamp(1.875rem,2.5vw,2.375rem)] text-balance text-white">Find an animal to help</h2>
            <p className="mx-auto mt-4 max-w-[40ch] text-base leading-relaxed text-balance text-fog">
              Every profile ends with reviewed links to organizations working for that species. Each link names the organization and
              the website it opens before you click.
            </p>
          </div>
          {/* A plain GET form, so it works before JavaScript loads; next/form makes it a client-side navigation after. */}
          <Form action="/species" role="search" aria-labelledby="footer-help" className="flex w-full max-w-[26rem] flex-col gap-3">
            <label htmlFor="footer-q" className="sr-only">Species name</label>
            <input
              id="footer-q"
              name="q"
              type="search"
              autoComplete="off"
              enterKeyHint="search"
              placeholder="Common or scientific name"
              className="h-13 w-full rounded-full bg-white px-6 text-base text-black placeholder:text-status-dd"
            />
            <button type="submit" className="h-13 w-full rounded-full bg-lime text-base font-bold text-black hover:bg-white">
              Find species
            </button>
          </Form>
        </section>
      </div>

      {/* Decoration, hidden from assistive technology: lines of light rise from a horizon that divides off the bottom row (D-036). */}
      <div aria-hidden className="relative h-12 select-none sm:h-20">
        <RisingLines className="pointer-events-none absolute inset-0 h-full w-full" />
      </div>
      <div className="wrap flex flex-col-reverse items-center gap-x-8 gap-y-1 py-4 text-center text-sm text-muted sm:flex-row sm:justify-between sm:text-left">
        <p>Built as an independent portfolio project. Boundaries: Natural Earth.</p>
        <ul className="flex flex-wrap justify-center gap-x-6">
          {[
            { href: '/privacy', label: 'Privacy' },
            { href: '/terms', label: 'Terms' },
          ].map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="inline-flex min-h-11 items-center font-medium text-fog underline-offset-4 hover:text-lime hover:underline">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}

/**
 * The footer logo as a seal (D-084): the site's three verbs on an arc over the mark. The arc text repeats the promise
 * that the page text already gives, so the drawing is hidden from assistive technology and the link's name stays
 * "Wildward". The mark gets a box rather than a size, so a square or a wide mark both fit inside the arc.
 */
function Seal() {
  return (
    <span aria-hidden className="relative block aspect-[264/164] w-[14.5rem]">
      <svg viewBox="0 0 264 164" focusable="false" className="absolute inset-0 h-full w-full overflow-visible">
        {/* A 220° arc of radius 84 around (132, 104), from lower left over the top to lower right. The mark sits a little
            lower, at (132, 120), so a wide mark keeps clear of the words and rests in the arc's opening. */}
        <path id="footer-seal-arc" d="M53.1 132.7A84 84 0 1 1 210.9 132.7" fill="none" />
        <text className="seal-words fill-current font-logo transition-colors" fontSize="24" letterSpacing="1">
          <textPath href="#footer-seal-arc" startOffset="50%" textAnchor="middle">
            Understand<tspan className="fill-lime"> · </tspan>locate<tspan className="fill-lime"> · </tspan>help
          </textPath>
        </text>
      </svg>
      {/* The mark's box: 132 × 96 of the 264 × 164 drawing, centred at (132, 120). */}
      <Mark className="absolute top-[73.2%] left-1/2 h-[58.5%] w-1/2 -translate-x-1/2 -translate-y-1/2 text-lime" />
    </span>
  );
}
