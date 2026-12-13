/**
 * The name in the logo (D-070): DM Serif Display, a high-contrast serif, with both W's in lime and the rest in the
 * surrounding text colour. The face has one weight (400), so `font-normal` keeps the browser from faking a bold.
 * The letters stay in one text run, so links and headings still read "Wildward".
 */
export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`font-logo font-normal tracking-[-0.005em] ${className}`}>
      <span className="text-lime">W</span>ild<span className="text-lime">w</span>ard
    </span>
  );
}

/**
 * The Wildward mark (D-082): three lime hexagon tiles in a staggered row (high, low, high), each with an animal cut
 * out of it: a bird in flight (air), a whale's tail rising from the water (sea) and a bear's front paw (land). Each
 * tile is one even-odd path, so the animals are holes that show whatever is behind the mark, and the mark takes the
 * text colour. Drawn by hand; not the reference logo's triangle of tiles. Decorative only: the link around it is named
 * by the wordmark. Size it by height; the width follows the viewBox (about 2 : 1).
 */
export function Mark({ className = 'h-10 w-auto' }: { className?: string }) {
  return (
    <svg viewBox="0 0 52.77 26.78" fill="currentColor" fillRule="evenodd" aria-hidden className={className}>
      {/* Bird */}
      <path d="M19.35 7.53Q20 8.66 19.35 9.79L15.65 16.19Q15 17.32 13.7 17.32L6.3 17.32Q5 17.32 4.35 16.19L0.65 9.79Q0 8.66 0.65 7.53L4.35 1.13Q5 0 6.3 0L13.7 0Q15 0 15.65 1.13ZM17.1 7.56L15.6 8.16C15.1 9.56 13.6 11.06 11.4 11.76C9.2 12.46 7.2 12.36 5.9 11.96L3.1 13.46L4.3 11.16L2.7 10.16C4.4 9.96 5.8 9.76 7.2 9.36C6.7 7.36 5.9 5.06 5 3.06C7.8 3.76 10.7 5.76 12.1 7.96C12.8 7.06 13.8 6.46 14.9 6.56C15.6 6.66 16.1 6.96 17.1 7.56Z" />
      {/* Whale's tail, with drops falling off the right fluke */}
      <path d="M35.74 16.99Q36.39 18.12 35.74 19.25L32.04 25.65Q31.39 26.78 30.09 26.78L22.69 26.78Q21.39 26.78 20.74 25.65L17.04 19.25Q16.39 18.12 17.04 16.99L20.74 10.59Q21.39 9.46 22.69 9.46L30.09 9.46Q31.39 9.46 32.04 10.59ZM24.69 24.32C25.19 22.32 25.49 20.52 25.49 18.72C23.59 18.32 21.49 16.92 19.99 13.82C21.99 13.32 24.39 14.22 25.79 15.22L26.39 16.02L26.99 15.22C28.39 14.22 30.79 13.32 32.79 13.82C31.29 16.92 29.19 18.32 27.29 18.72C27.29 20.52 27.59 22.32 28.09 24.32ZM32.09 16.16C32.3 16.7 32.69 17.09 32.69 17.42C32.69 17.78 32.42 18.02 32.09 18.02C31.76 18.02 31.49 17.78 31.49 17.42C31.49 17.09 31.88 16.7 32.09 16.16ZM31.59 19.37C31.77 19.82 32.09 20.14 32.09 20.42C32.09 20.72 31.87 20.92 31.59 20.92C31.31 20.92 31.09 20.72 31.09 20.42C31.09 20.14 31.42 19.82 31.59 19.37Z" />
      {/* Bear's paw: pad, five toes, five claws */}
      <path d="M52.12 7.53Q52.77 8.66 52.12 9.79L48.42 16.19Q47.77 17.32 46.47 17.32L39.07 17.32Q37.77 17.32 37.12 16.19L33.42 9.79Q32.77 8.66 33.42 7.53L37.12 1.13Q37.77 0 39.07 0L46.47 0Q47.77 0 48.42 1.13ZM37.57 11.76C37.57 10.46 39.77 9.76 42.77 9.76C45.77 9.76 47.97 10.46 47.97 11.76C47.97 13.96 45.57 15.26 42.77 15.26C39.97 15.26 37.57 13.96 37.57 11.76ZM36.9 8.65C36.63 8.04 36.8 7.38 37.28 7.16C37.76 6.95 38.37 7.27 38.64 7.87C38.91 8.48 38.74 9.14 38.26 9.36C37.78 9.57 37.17 9.25 36.9 8.65ZM39.34 6.94C39.21 6.29 39.53 5.68 40.04 5.58C40.56 5.48 41.08 5.93 41.2 6.58C41.33 7.23 41.01 7.84 40.5 7.94C39.98 8.04 39.46 7.59 39.34 6.94ZM41.82 6.26C41.82 5.6 42.25 5.06 42.77 5.06C43.29 5.06 43.72 5.6 43.72 6.26C43.72 6.92 43.29 7.46 42.77 7.46C42.25 7.46 41.82 6.92 41.82 6.26ZM44.34 6.58C44.46 5.93 44.98 5.48 45.5 5.58C46.01 5.68 46.33 6.29 46.2 6.94C46.08 7.59 45.56 8.04 45.04 7.94C44.53 7.84 44.21 7.23 44.34 6.58ZM46.9 7.87C47.17 7.27 47.78 6.95 48.26 7.16C48.74 7.38 48.91 8.04 48.64 8.65C48.37 9.25 47.76 9.57 47.28 9.36C46.8 9.14 46.63 8.48 46.9 7.87ZM37.44 6.49Q36.76 5.37 36.29 4.93Q36.3 5.58 36.67 6.83ZM40.35 4.96Q39.93 3.72 39.57 3.18Q39.44 3.81 39.52 5.12ZM43.19 4.51Q43.02 3.21 42.77 2.61Q42.52 3.21 42.35 4.51ZM46.02 5.12Q46.1 3.81 45.97 3.18Q45.61 3.72 45.19 4.96ZM48.87 6.83Q49.24 5.58 49.25 4.93Q48.78 5.37 48.1 6.49Z" />
    </svg>
  );
}
