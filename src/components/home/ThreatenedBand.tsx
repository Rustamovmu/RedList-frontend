import Image from 'next/image';
import Link from 'next/link';
import type { components } from '@/contracts/api';
import { GROUP_PLURAL } from '@/lib/labels';
import { SILHOUETTES } from '@/lib/silhouettes';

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
 * tile has room for its text and a large silhouette side by side.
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
 * One group's tile: its name, the share threatened, and its silhouette on the right (decorative: the name says what it
 * is). The tile links to the group's threatened species. On hover or focus a note gives the count behind the share;
 * the link's name carries the same words, after the visible name and share (so the label is in the name).
 */
function GroupShare({ group: g }: { group: Group }) {
  const value = g.value as keyof typeof GROUP_PLURAL;
  const label = GROUP_PLURAL[value] ?? g.value;
  const silhouette = SILHOUETTES[value];
  const pct = share(g.threatened, g.count);
  const detail = `${g.threatened} of ${g.count} ${label.toLowerCase()} in this catalogue ${g.threatened === 1 ? 'is' : 'are'} threatened`;
  return (
    <li className="flex grow basis-[calc(50%-1px)] sm:basis-[calc(100%/3-1px)] lg:basis-[calc(25%-1px)]">
      <Link
        href={`/species?group=${g.value}&${THREATENED_QUERY}`}
        aria-label={`${label} ${pct}%, ${detail}.`}
        className="group relative flex min-h-40 w-full flex-col gap-2 overflow-hidden bg-band-tile px-4 py-4 transition-colors duration-150 hover:bg-band-tile-hover focus-visible:bg-band-tile-hover focus-visible:outline-offset-[-3px] sm:min-h-32 sm:flex-row-reverse sm:gap-3 sm:px-5 sm:py-5"
      >
        {/* The silhouette takes only the room the text leaves, so the two never overlap (D-079), and runs past the tile's
            padding to a small margin from its edges (D-080). Phones: above the text, on the right. From sm: to the right
            of the text (row-reverse), which sits at the top so the note below never covers it. */}
        <span className="relative -mt-4 -mr-4 min-h-0 min-w-0 flex-1 sm:-my-5 sm:-mr-5">
          {silhouette ? (
            <Image
              src={silhouette.src}
              alt=""
              width={silhouette.width}
              height={silhouette.height}
              unoptimized
              className="pointer-events-none absolute top-1.5 right-1.5 h-[calc(100%-0.75rem)] w-[calc(100%-0.75rem)] object-contain object-right-top sm:top-2 sm:right-2 sm:h-[calc(100%-1rem)] sm:w-[calc(100%-1rem)] sm:object-right"
            />
          ) : null}
        </span>
        <span className="flex shrink-0 flex-col sm:self-start">
          {/* At most 11ch, but never narrower than its longest word, so "invertebrates" stays inside the text column. */}
          <span className="max-w-[11ch] min-w-min text-[0.8125rem] font-medium uppercase leading-tight tracking-[0.02em] sm:text-sm">{label}</span>{' '}
          <span className="mt-2 text-[2rem] font-bold leading-none tracking-[-0.02em] lg:text-[2.25rem] xl:text-[2rem]">{pct}%</span>
        </span>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-2 bottom-2 bg-band-note px-2.5 py-1 text-xs leading-snug opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          {detail}
        </span>
      </Link>
    </li>
  );
}
