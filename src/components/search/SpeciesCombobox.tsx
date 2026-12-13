'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { SearchIcon } from '@/components/shell/Icons';
import { StatusBadge } from '@/components/StatusBadge';
import { WholePhoto } from '@/components/WholePhoto';
import type { components } from '@/contracts/api';

type List = components['schemas']['SpeciesListDto'];
type Card = components['schemas']['SpeciesCardDto'];
type Suggestion = components['schemas']['SuggestionDto'];
type Option = { slug: string; name: string; scientific: boolean; card?: Card };

/** Species shown while typing. The full list is one Enter away. */
const SHOWN = 6;
/** Wait for a pause in typing before asking the API. */
const DEBOUNCE_MS = 150;
/** Shorter searches match too much to be useful. */
const MIN_CHARS = 2;

type Result = { term: string; status: 'loading' | 'done' | 'error'; list: List | null };

const optionOf = (c: Card): Option => ({ slug: c.slug, name: c.commonName ?? c.scientificName, scientific: !c.commonName, card: c });
const suggestionOf = (s: Suggestion): Option => ({ slug: s.slug, name: s.commonName ?? s.scientificName, scientific: !s.commonName });

/**
 * A species search box that suggests species as you type (D-074): an ARIA 1.2 combobox with a listbox. It asks
 * GET /api/v1/species (best match first) after a short pause; when nothing matches it offers the API's "did you mean"
 * names. Arrow keys move through the options and Enter opens the chosen profile. Enter with no option chosen submits
 * the surrounding form as before, so the box still works without JavaScript.
 *
 * `variant="inline"`: the options drop down over the page (Explore). `variant="dialog"`: they sit in the flow under the
 * box (the header's search panel), and `onDone` runs after a choice.
 */
export function SpeciesCombobox({
  inputId, name = 'q', defaultValue = '', placeholder = 'Common or scientific name', label = 'Search species by name', variant, onDone, inputRef,
}: {
  inputId: string;
  name?: string;
  defaultValue?: string;
  placeholder?: string;
  label?: string;
  variant: 'inline' | 'dialog';
  onDone?: () => void;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}) {
  const router = useRouter();
  const ids = useId();
  const listId = `${ids}-list`;
  const ownRef = useRef<HTMLInputElement>(null);
  const input = inputRef ?? ownRef;
  const [value, setValue] = useState(defaultValue);
  const [result, setResult] = useState<Result | null>(null);
  const [active, setActive] = useState(-1);
  // Inline, the options show only while the box has focus; in the dialog they are always in view.
  const [focused, setFocused] = useState(false);

  const term = value.trim();
  const searching = term.length >= MIN_CHARS;

  useEffect(() => {
    if (term.length < MIN_CHARS) return;
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      setResult({ term, status: 'loading', list: null });
      try {
        const qs = new URLSearchParams({ q: term, sort: 'relevance', pageSize: String(SHOWN) });
        const res = await fetch(`/api/v1/species?${qs}`, { signal: ctrl.signal, headers: { accept: 'application/json' } });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setResult({ term, status: 'done', list: (await res.json()) as List });
        setActive(-1);
      } catch {
        if (!ctrl.signal.aborted) setResult({ term, status: 'error', list: null });
      }
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [term]);

  // Only a result for the text in the box counts; an older one is still on its way out.
  const current = searching && result?.term === term ? result : null;
  const list = current?.status === 'done' ? current.list : null;
  const options: Option[] = list ? (list.items.length ? list.items.map(optionOf) : list.suggestions.map(suggestionOf)) : [];
  const didYouMean = Boolean(list && !list.items.length && list.suggestions.length);
  const open = searching && (variant === 'dialog' || focused);
  const optionId = (i: number) => `${ids}-o${i}`;

  const message = !searching
    ? variant === 'dialog'
      ? 'Type at least two letters of a common or scientific name.'
      : ''
    : !current || current.status === 'loading'
      ? 'Searching…'
      : current.status === 'error'
        ? 'Suggestions are not available right now. Press Enter to search the catalogue.'
        : list!.items.length
          ? `${list!.total} species match.${list!.total > SHOWN ? ` The first ${SHOWN} are listed.` : ''}`
          : didYouMean
            ? `No species match “${term}”. Did you mean:`
            : `No species match “${term}”.`;

  function choose(o: Option) {
    setFocused(false);
    onDone?.();
    router.push(`/species/${o.slug}`);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!options.length) return;
      e.preventDefault();
      setFocused(true);
      setActive((a) => (e.key === 'ArrowDown' ? (a + 1) % options.length : a <= 0 ? options.length - 1 : a - 1));
    } else if (e.key === 'Enter' && open && active >= 0 && options[active]) {
      e.preventDefault();
      choose(options[active]);
    } else if (e.key === 'Escape' && variant === 'inline' && open) {
      // Inline, Escape first closes the options; the dialog's own Escape closes the whole panel.
      e.preventDefault();
      setFocused(false);
      setActive(-1);
    }
  }

  return (
    <div
      className="relative"
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        // Keep the options while focus moves into them (the "see all" link), close them when it leaves.
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setFocused(false);
          setActive(-1);
        }
      }}
    >
      <div className="searchbox h-14">
        <label htmlFor={inputId} className="sr-only">{label}</label>
        <input
          ref={input}
          id={inputId}
          name={name}
          type="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          autoComplete="off"
          spellCheck={false}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open && options.length > 0}
          aria-controls={listId}
          aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
        />
        <button type="submit">
          <span className="sr-only">Search</span>
          <SearchIcon />
        </button>
      </div>

      {/* Announced as results arrive; the visible text below says the same. A plain live region rather than
          role="status", so the page's own result count stays its only status. */}
      <p aria-live="polite" aria-atomic="true" className="sr-only">{open ? message : ''}</p>

      <div
        hidden={!open}
        className={
          variant === 'inline'
            ? 'absolute inset-x-0 top-full z-30 mt-2 max-h-[min(30rem,60vh)] overflow-y-auto border border-rule bg-panel shadow-[0_18px_40px_-12px_rgb(0_0_0/0.75)]'
            : 'mt-3'
        }
      >
        {message ? <p className="px-4 pt-3 pb-2 text-sm text-muted">{message}</p> : null}
        <ul id={listId} role="listbox" aria-label={didYouMean ? 'Did you mean' : 'Matching species'} className="pb-2">
          {options.map((o, i) => (
            <li
              key={o.slug}
              id={optionId(i)}
              role="option"
              aria-selected={i === active}
              // Keep focus in the box, so the click still lands on the option.
              onMouseDown={(e) => e.preventDefault()}
              onMouseMove={() => setActive(i)}
              onClick={() => choose(o)}
              className={`flex min-h-14 cursor-pointer items-center gap-4 px-4 py-2 ${i === active ? 'bg-raised outline-2 -outline-offset-2 outline-lime' : 'hover:bg-raised'}`}
            >
              {o.card ? (
                <span aria-hidden className="relative block h-11 w-16 shrink-0 overflow-hidden bg-black">
                  {o.card.image ? <WholePhoto storageKey={o.card.image.storageKey} alt="" sizes="64px" eager /> : null}
                </span>
              ) : null}
              <span className="min-w-0 flex-1">
                <span className={`block truncate font-semibold text-white ${o.scientific ? 'italic' : ''}`}>{o.name}</span>
                {o.card?.commonName ? <span className="block truncate text-[0.8125rem] italic text-muted">{o.card.scientificName}</span> : null}
              </span>
              {o.card?.status ? (
                <span className="hidden shrink-0 sm:block">
                  <StatusBadge category={o.card.status.category} scope={o.card.status.scope} size="sm" />
                </span>
              ) : null}
            </li>
          ))}
        </ul>
        {list && list.total > options.length && list.items.length ? (
          <p className="border-t border-rule px-4 py-3">
            <Link href={`/species?q=${encodeURIComponent(term)}`} onClick={() => onDone?.()} className="more">
              See all {list.total} species
            </Link>
          </p>
        ) : null}
      </div>
    </div>
  );
}
