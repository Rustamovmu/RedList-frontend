import Link from 'next/link';
import { WholePhoto } from '@/components/WholePhoto';
import { ArrowIcon } from '@/components/shell/Icons';
import type { components } from '@/contracts/api';
import { GROUP_PLURAL } from '@/lib/labels';
import { fillsFrame } from '@/lib/media';

type Group = components['schemas']['GroupFacetDto'];

/**
 * A home-page card for one animal group (D-083): a rounded 3:2 photo card with only the group's name in the lower left.
 * On hover or keyboard focus the scrim darkens and the name lifts to make room for a white arrow button, as in the
 * owner's reference; touch screens show the name alone. The photo is one of the group's species, chosen by the API:
 * a photo shaped like the card first, then a sharp one, then the most widespread species. It fills the card (D-086).
 * A photo of another shape, which the API returns only when the group has no photo that fits, is shown whole on its
 * blurred copy instead (D-039). The photo is decoration, because the link says what the card is; its credit is on
 * /credits (D-055). Without a photo the card shows the faint grid.
 */
export function GroupTile({ group }: { group: Group }) {
  const label = GROUP_PLURAL[group.value as keyof typeof GROUP_PLURAL] ?? group.value;
  const ex = group.example;
  return (
    <Link
      href={`/species?group=${group.value}`}
      className="group relative isolate flex aspect-[3/2] flex-col justify-end overflow-hidden rounded-2xl bg-canvas lg:rounded-[1.25rem]"
    >
      <span aria-hidden className="absolute inset-0 -z-10 overflow-hidden rounded-[inherit]">
        {ex ? (
          <>
            {/* A photo of another shape stays whole, pinned to the top so any spare room falls under the name (D-039). */}
            <WholePhoto
              storageKey={ex.image.storageKey}
              alt=""
              sizes="(min-width: 1440px) 28rem, (min-width: 1024px) 31vw, 50vw"
              fill={fillsFrame(ex.image, [3, 2])}
              position="object-top"
              className="transition-transform duration-700 ease-out group-hover:scale-[1.04] group-focus-visible:scale-[1.04]"
            />
            {/* A light scrim behind the name, and a deeper one that fades in under the name and the arrow. */}
            <span className="absolute inset-0 bg-[linear-gradient(to_top,rgb(0_0_0/0.75),rgb(0_0_0/0.3)_32%,transparent_55%)]" />
            <span className="absolute inset-0 bg-[linear-gradient(to_top,rgb(0_0_0/0.92),rgb(0_0_0/0.62)_38%,rgb(0_0_0/0.08)_78%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />
          </>
        ) : (
          <span className="grid-bg absolute inset-0" />
        )}
      </span>
      <span className="p-4 sm:p-7 lg:p-8">
        {/* At rest the arrow waits below the card's edge (clipped), so the name sits on the padding line. */}
        <span className="flex translate-y-[calc(var(--arrow)+var(--gap))] flex-col items-start transition-transform duration-500 ease-out [--arrow:2.25rem] [--gap:0.75rem] group-hover:translate-y-0 group-focus-visible:translate-y-0 sm:[--arrow:2.75rem] sm:[--gap:1rem]">
          <span className="text-lg font-bold leading-tight tracking-[-0.02em] text-white sm:text-[1.75rem] lg:text-[2rem]">{label}</span>
          <span
            aria-hidden
            className="mt-[var(--gap)] grid size-[var(--arrow)] place-items-center rounded-full bg-white text-black opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
          >
            <ArrowIcon className="h-4 w-4 sm:h-5 sm:w-5" />
          </span>
        </span>
      </span>
    </Link>
  );
}
