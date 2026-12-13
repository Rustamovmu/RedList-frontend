'use client';

import Link from 'next/link';
import { compareHref, MAX_COMPARE, useCompare } from '@/components/compare/compare-store';

/** "Comparing 2 of 3" in the header: an outlined button, shown only while the visitor has species picked (kept in their browser). */
export function CompareCounter() {
  const selected = useCompare();
  if (!selected.length) return null;
  return (
    <Link href={compareHref(selected)} className="btn btn-sm btn-secondary whitespace-nowrap md:min-h-11 md:px-5 md:text-[0.8125rem]">
      {/* Below 490px, and in the tighter md and lg rows, only the count shows; "Comparing" stays in the accessible name.
          The full label, beside the logo and the account link, needs about 480px since the three-tile mark (D-059,
          D-066, D-082); from md the row also holds Search, so the full label waits for xl (D-074). */}
      <span className="max-[490px]:sr-only md:max-xl:sr-only">Comparing&nbsp;</span>
      {selected.length} of {MAX_COMPARE}
    </Link>
  );
}
