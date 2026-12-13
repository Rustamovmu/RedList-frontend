'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useId, useRef } from 'react';
import { SpeciesCombobox } from '@/components/search/SpeciesCombobox';
import { SearchIcon } from '@/components/shell/Icons';

/**
 * "Search" in the main navigation from md up (D-074): opens a search panel over the page, with species suggested as you
 * type. It is a native modal <dialog>, so focus stays inside, Escape closes it and focus returns to the button.
 * "/" opens it from anywhere outside a text field. Enter without a chosen species shows all results on Explore.
 * Phones have no room for it in the header (measured at 360 px); there the Explore page's search box suggests species.
 */
export function HeaderSearch() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const router = useRouter();
  const path = usePathname();

  const show = useCallback(() => {
    const d = dialogRef.current;
    if (!d || d.open) return;
    d.showModal();
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);
  const close = useCallback(() => dialogRef.current?.close(), []);

  // A new page closes the panel.
  useEffect(() => close(), [path, close]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName))) return;
      // Only where the button is shown (md and up); on phones the shortcut would open a panel without its button.
      if (!buttonRef.current || buttonRef.current.offsetParent === null) return;
      e.preventDefault();
      show();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [show]);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get('q') ?? '').trim();
    close();
    router.push(q ? `/species?q=${encodeURIComponent(q)}` : '/species');
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={show}
        aria-haspopup="dialog"
        aria-keyshortcuts="/"
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 text-[0.9375rem] font-semibold text-white hover:text-lime"
      >
        <SearchIcon className="h-5 w-5" />
        <span className="max-xl:sr-only">Search</span>
        <span className="sr-only"> species</span>
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={() => buttonRef.current?.focus()}
        // Escape closes the panel at once. Without this, a search field with text takes the first Escape to clear itself.
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            close();
          }
        }}
        // A click on the dimmed backdrop (the dialog element itself, outside its content) closes the panel.
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className="m-0 mx-auto mt-[max(1rem,9vh)] max-h-[82vh] w-[min(44rem,calc(100%-2rem))] overflow-visible border border-rule bg-panel p-0 text-fog shadow-[0_30px_80px_-20px_rgb(0_0_0/0.8)] backdrop:bg-black/75"
      >
        <div className="max-h-[82vh] overflow-y-auto p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 id={titleId} className="text-lg font-bold text-white">Search species</h2>
            <button type="button" onClick={close} className="btn btn-sm btn-quiet">Close</button>
          </div>
          <form action="/species" method="get" role="search" onSubmit={submit}>
            <SpeciesCombobox inputId="header-q" variant="dialog" inputRef={inputRef} onDone={close} />
          </form>
        </div>
      </dialog>
    </>
  );
}
