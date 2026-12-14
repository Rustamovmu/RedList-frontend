import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { PageHeader } from '@/components/PageHeader';
import type { components } from '@/contracts/api';
import { apiGet } from '@/lib/api';
import { BAND_ANIMALS } from '@/lib/band-animals';
import { GROUP_PLURAL } from '@/lib/labels';
import { licenceUrl } from '@/lib/media';

export const metadata: Metadata = {
  title: 'Photo credits',
  description: 'The creator, licence and source of every photograph on the published species profiles on Wildward.',
  alternates: { canonical: '/credits' },
};

type Credit = components['schemas']['PhotoCreditDto'];

/** Consecutive credits of the same species, in the API's order (by species name, then photo position). */
function bySpecies(credits: Credit[]): Credit[][] {
  const groups: Credit[][] = [];
  for (const c of credits) {
    const last = groups.at(-1);
    if (last && last[0].slug === c.slug) last.push(c);
    else groups.push([c]);
  }
  return groups;
}

/**
 * Photo credits (D-055). Catalogue photos carry no credit line under the picture. This page, linked from the
 * footer on every page, gives each photo's creator, licence and source, as CC BY / BY-SA attribution requires.
 * Built from GET /api/v1/credits, published data only.
 */
export default async function CreditsPage() {
  await connection(); // per request, still cached by tag, so a build never bakes in an API outage
  const credits = await apiGet('/api/v1/credits', { tags: ['catalogue'] }).catch(() => null);

  return (
    <div>
      <PageHeader
        kicker="Photographs"
        title="Photo credits"
        lead={
          <>
            Every photograph on a published profile, <strong>with its creator, licence and source</strong>. Each profile also lists its own photos under Sources.
          </>
        }
      />
      <div className="wrap">
        {credits === null ? (
          <p role="alert" className="notice-error mt-10">The photo credits could not be loaded right now.</p>
        ) : credits.length === 0 ? (
          <p className="missing mt-10">No photographs yet.</p>
        ) : (
          <ul className="mt-12 border-t border-rule md:mt-16">
            {bySpecies(credits).map((group) => (
              <li key={group[0].slug} className="grid gap-x-8 gap-y-2 border-b border-rule py-6 md:grid-cols-[minmax(0,18rem)_1fr]">
                <p className="text-lg font-semibold text-white">
                  <Link href={`/species/${group[0].slug}`} className="underline decoration-muted underline-offset-4 hover:text-lime hover:decoration-lime">
                    {group[0].commonName ?? <i>{group[0].scientificName}</i>}
                  </Link>
                  {group[0].commonName ? <span className="mt-0.5 block text-[0.9375rem] font-normal italic text-fog">{group[0].scientificName}</span> : null}
                </p>
                <ul className="min-w-0 space-y-2 text-[0.9375rem] text-fog">
                  {group.map((c, i) => (
                    <li key={i} className="break-words">
                      <CreditLine credit={c} />
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}

        {/* The animals on the home page's threatened band (D-081): photographs with their backgrounds removed. Static
            files in /public, not catalogue media, so they are credited here from src/lib/band-animals.ts. */}
        <section aria-labelledby="band-animals-h" className="mt-16">
          <h2 id="band-animals-h" className="h-section">Animals on the home page</h2>
          <p className="mt-4 max-w-[60ch] text-muted">
            The animals in the home page&rsquo;s &ldquo;threatened&rdquo; band are photographs. We removed their backgrounds and made them smaller, and their
            outlines are the silhouettes you see before you point at one. Most are from Wikimedia Commons, and cut-outs of CC BY-SA photographs are shared
            under the same licence. The others were supplied by the site&rsquo;s owner, and their author, licence and source are not recorded. Each one
            shows a member of its group, not every species in it.
          </p>
          <ul className="mt-8 border-t border-rule">
            {Object.entries(BAND_ANIMALS).map(([group, a]) => (
              <li key={group} className="grid gap-x-8 gap-y-1 border-b border-rule py-5 md:grid-cols-[minmax(0,18rem)_1fr]">
                <p className="text-lg font-semibold text-white">
                  {GROUP_PLURAL[group as keyof typeof GROUP_PLURAL]}: {a.name}
                  <span className="mt-0.5 block text-[0.9375rem] font-normal italic text-fog">{a.taxon}</span>
                </p>
                <p className="min-w-0 break-words text-[0.9375rem] text-fog">
                  {'supplied' in a ? (
                    // D-090: nothing is known about this photograph's author, licence or source, so the line says so.
                    'Supplied by the site’s owner · Author, licence and source not recorded'
                  ) : (
                    <>
                      {a.author}
                      {' · '}
                      {a.licenceUrl ? (
                        <a href={a.licenceUrl} rel="noopener noreferrer license" className="text-lime underline underline-offset-2">{a.licence}</a>
                      ) : (
                        a.licence
                      )}
                      {' · '}
                      <a href={a.source} rel="noopener noreferrer" className="text-lime underline underline-offset-2">Source</a>
                    </>
                  )}
                  {' · Background removed, resized'}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

/** The credit as recorded, then the licence (linked to its deed when known) unless the credit already names it, then the source. */
function CreditLine({ credit: c }: { credit: Credit }) {
  const deed = licenceUrl(c.license);
  const creditHasLicence = c.credit.toLowerCase().includes(c.license.toLowerCase());
  return (
    <>
      {c.credit}
      {creditHasLicence && !deed ? null : (
        <>
          {' · '}
          {deed ? (
            <a href={deed} rel="noopener noreferrer license" className="text-lime underline underline-offset-2">{c.license}</a>
          ) : (
            c.license
          )}
        </>
      )}
      {c.sourceUrl ? (
        <>
          {' · '}
          <a href={c.sourceUrl} rel="noopener noreferrer" className="text-lime underline underline-offset-2">Source</a>
        </>
      ) : null}
    </>
  );
}
