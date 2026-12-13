import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import type { components } from '@/contracts/api';
import { BAND_ANIMALS } from '@/lib/band-animals';
import { GROUP_PLURAL } from '@/lib/labels';

type Filters = components['schemas']['FiltersDto'];
type Group = Filters['groups'][number];

/** The threatened categories, and the list order that shows the most threatened first. */
const THREATENED_QUERY = 'category=CR&category=EN&category=VU&sort=status';

/**
 * A whole percentage that never rounds a part up to "all" or down to "none": 199 of 200 is 99%, 1 of 300 is 1%.
 */
export function share(part: number, whole: number): number {
  if (whole <= 0 || part <= 0) return 0;
  if (part >= whole) return 100;
  return Math.min(99, Math.max(1, Math.round((part / whole) * 100)));
}

/**
 * The home page's threatened band (D-076), laid out like the owner's reference: a navy band (D-078) with a large statement,
 * one tile per animal group with the share of it that is threatened and a silhouette, then a call to help.
 * Every figure counts published species in this catalogue (GET /filters), never the world (PLAN §4). "Threatened" is
 * the headline assessment's category being CR, EN or VU, as the API counts it. Groups with no species are left out,
 * the largest group comes first, and tiles in the last row stretch to fill it. At most four tiles a row (D-080), so a
 * tile has room for its text and a large silhouette side by side. Each silhouette is the outline of a real animal's
 * photograph, which appears in it on hover or focus (D-081).
 */
export function ThreatenedBand({ filters }: { filters: Filters }) {
  if (filters.total === 0) return null;
  const groups = filters.groups.filter((g) => g.count > 0).sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
  // A response cached before the API counted per group has no `threatened` on its groups: show no tiles, never a guess.
  const perGroup = groups.length > 0 && groups.every((g) => Number.isInteger(g.threatened));
  return (
    <section aria-labelledby="threatened-band-h" className="bg-band text-white">
      <div className="wrap pt-8 pb-12 lg:pt-10 lg:pb-14">
        <h2 id="threatened-band-h" className="text-[clamp(2rem,4vw,3.5rem)] leading-[1.06] tracking-[-0.02em] text-balance">
          <span className="block font-bold">{filters.threatened} species</span>{' '}
          <span className="block font-normal">{filters.threatened === 1 ? 'is' : 'are'} threatened with extinction</span>
        </h2>
        <p className="mt-3 max-w-[40ch] text-[clamp(1.125rem,1.7vw,1.5rem)] leading-snug lg:mt-4">
          That is {share(filters.threatened, filters.total)}% of the {filters.total} species in this catalogue.
        </p>

        {perGroup ? (
          <>
            <ul className="mt-7 flex flex-wrap gap-px lg:mt-9">
              {groups.map((g) => (
                <GroupShare key={g.value} group={g} />
              ))}
            </ul>
            <p className="mt-3 max-w-[75ch] text-sm leading-relaxed">
              Each tile shows the share of that group&rsquo;s species in this catalogue that are threatened (CR, EN or VU). These are not totals for the world.
            </p>
          </>
        ) : null}

        <div className="mt-7 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6 lg:mt-8">
          <Link
            href="/support"
            className="inline-flex min-h-12 shrink-0 items-center bg-lime px-6 text-base font-semibold text-black transition-colors duration-150 hover:bg-white sm:text-lg"
          >
            Take action
          </Link>
          <p className="max-w-[60ch] text-base leading-snug sm:text-lg">Find a credible way to help, through reviewed links to independent conservation organizations.</p>
        </div>
      </div>
    </section>
  );
}

/**
 * One group's tile: its name, the share threatened, and its animal on the right. The tile links to the group's
 * threatened species. At rest the animal is a silhouette; on hover or focus the photograph builds up inside that exact
 * outline from the bottom, like a 3D print, and a note gives the count behind the share (D-081). The animal is
 * decorative (the name says what the tile is); the link's name carries the note's words and the species shown, after
 * the visible name and share (so the label is in the name).
 */
function GroupShare({ group: g }: { group: Group }) {
  const value = g.value as keyof typeof GROUP_PLURAL;
  const label = GROUP_PLURAL[value] ?? g.value;
  const animal = BAND_ANIMALS[value];
  const pct = share(g.threatened, g.count);
  const detail = `${g.threatened} of ${g.count} ${label.toLowerCase()} in this catalogue ${g.threatened === 1 ? 'is' : 'are'} threatened`;
  return (
    <li className="flex grow basis-[calc(50%-1px)] sm:basis-[calc(100%/3-1px)] lg:basis-[calc(25%-1px)]">
      <Link
        href={`/species?group=${g.value}&${THREATENED_QUERY}`}
        aria-label={`${label} ${pct}%, ${detail}.${animal ? ` Pictured: ${animal.name}.` : ''}`}
        className="group relative flex min-h-40 w-full flex-col gap-2 overflow-hidden bg-band-tile px-4 py-4 transition-colors duration-150 hover:bg-band-tile-hover focus-visible:bg-band-tile-hover focus-visible:outline-offset-[-3px] sm:min-h-32 sm:flex-row-reverse sm:gap-3 sm:px-5 sm:py-5"
      >
        {/* The silhouette takes only the room the text leaves, so the two never overlap (D-079), and runs past the tile's
            padding to a small margin from its edges (D-080). Phones: above the text, on the right. From sm: to the right
            of the text (row-reverse), which sits at the top so the note below never covers it. */}
        <span className="relative -mt-4 -mr-4 min-h-0 min-w-0 flex-1 sm:-my-5 sm:-mr-5">
          {animal ? (
            // The animal's frame, a size container: the animal gets exactly the box it fills inside it (as wide as the
            // frame or as high, whichever comes first), on the right; vertically centred from sm, at the top on phones.
            <span className="pointer-events-none absolute top-1.5 right-1.5 h-[calc(100%-0.75rem)] w-[calc(100%-0.75rem)] [container-type:size] sm:top-2 sm:right-2 sm:h-[calc(100%-1rem)] sm:w-[calc(100%-1rem)]">
              <span
                style={{ '--ar': animal.width / animal.height } as CSSProperties}
                className="absolute top-0 right-0 h-[min(100cqh,calc(100cqw/var(--ar)))] w-[min(100cqw,calc(100cqh*var(--ar)))] sm:top-1/2 sm:-translate-y-1/2"
              >
                {/* The silhouette: the cut-out's own outline in the band's silhouette colour, so the photo below fills
                    it exactly. It fades once the photo has filled it, and is back at once when the pointer leaves. */}
                <span
                  aria-hidden
                  style={{ maskImage: `url(${animal.src})` }}
                  className="absolute inset-0 bg-band-ink transition-opacity duration-200 [mask-repeat:no-repeat] [mask-size:100%_100%] group-hover:opacity-0 group-hover:delay-500 group-focus-visible:opacity-0 group-focus-visible:delay-500"
                />
                {/* The animal itself, revealed from the bottom up. */}
                <Image
                  src={animal.src}
                  alt=""
                  width={animal.width}
                  height={animal.height}
                  unoptimized
                  className="absolute inset-0 h-full w-full transition-[clip-path] duration-600 ease-out [clip-path:inset(100%_0_0_0)] group-hover:[clip-path:inset(0)] group-focus-visible:[clip-path:inset(0)]"
                />
              </span>
            </span>
          ) : null}
          {/* The species shown. Decorative here: the link's name says it too. */}
          {animal ? (
            <span
              aria-hidden
              className="pointer-events-none absolute top-1.5 right-1.5 max-w-[calc(100%-0.75rem)] truncate bg-band-note/85 px-1.5 py-0.5 text-[0.6875rem] leading-tight opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-hover:delay-300 group-focus-visible:opacity-100 group-focus-visible:delay-300 sm:top-2 sm:right-2"
            >
              {animal.name}
            </span>
          ) : null}
        </span>
        <span className="relative flex shrink-0 flex-col sm:self-start">
          {/* At most 11ch, but never narrower than its longest word, so "invertebrates" stays inside the text column. */}
          <span className="max-w-[11ch] min-w-min text-[0.8125rem] font-medium uppercase leading-tight tracking-[0.02em] sm:text-sm">{label}</span>{' '}
          <span className="mt-2 text-[2rem] font-bold leading-none tracking-[-0.02em] lg:text-[2.25rem] xl:text-[2rem]">{pct}%</span>
          {/* From sm the count sits under the share, inside the text column, so it never covers the animal (D-081). Out
              of the flow, so the tile keeps its height; it wraps to the column's width. */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-full mt-1.5 text-xs leading-snug text-fog opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 max-sm:hidden"
          >
            {g.threatened} of {g.count} threatened
          </span>
        </span>
        {/* Phones: the whole sentence along the tile's bottom (the animal is above the text there). */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-2 bottom-2 bg-band-note px-2.5 py-1 text-xs leading-snug opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 sm:hidden"
        >
          {detail}
        </span>
      </Link>
    </li>
  );
}
