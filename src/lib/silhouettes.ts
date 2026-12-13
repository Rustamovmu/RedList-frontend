import type { components } from '@/contracts/api';

type Group = components['schemas']['SpeciesProfileDto']['displayGroup'];

export type Silhouette = {
  /** Served from /public, painted in the band's silhouette colour (the source files are black). */
  src: string;
  /** The file's viewBox, so the image keeps its shape. */
  width: number;
  height: number;
  /** The taxon drawn, as PhyloPic names it. Often a species in this catalogue, otherwise a close relative. */
  taxon: string;
  /** The artist, as PhyloPic credits them. */
  artist: string;
  licence: 'CC0 1.0' | 'Public Domain Mark 1.0';
  licenceUrl: string;
  /** The image's page on PhyloPic. */
  source: string;
};

const CC0 = { licence: 'CC0 1.0', licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' } as const;
const PDM = { licence: 'Public Domain Mark 1.0', licenceUrl: 'https://creativecommons.org/publicdomain/mark/1.0/' } as const;
const phylopic = (uuid: string) => `https://www.phylopic.org/images/${uuid}`;

/**
 * One silhouette per animal group, for the home page's threatened band (D-076). Taken from PhyloPic, public domain
 * only (CC0 or the Public Domain Mark), so no attribution is required; /credits names the artists anyway.
 * Decorative: the group's name is always written next to it.
 */
export const SILHOUETTES: Record<Group, Silhouette> = {
  mammal: { src: '/silhouettes/mammal.svg', width: 1536, height: 703, taxon: 'Panthera tigris altaica', artist: 'Andy Wilson', ...CC0, source: phylopic('2d866913-d59f-4e48-93d8-19a0ce8201cb') },
  bird: { src: '/silhouettes/bird.svg', width: 838, height: 1536, taxon: 'Vultur gryphus', artist: 'Ferran Sayol', ...CC0, source: phylopic('c97400f5-fab6-4452-ab32-1ee071848f31') },
  reptile: { src: '/silhouettes/reptile.svg', width: 1536, height: 841, taxon: 'Varanus komodoensis', artist: 'Steven Traver', ...CC0, source: phylopic('ce6a78bc-3ef1-4d60-ab40-113eb84c7802') },
  amphibian: { src: '/silhouettes/amphibian.svg', width: 1536, height: 1406, taxon: 'Phyllobates terribilis', artist: 'Andy Wilson', ...CC0, source: phylopic('be8bb25e-d825-49a1-ae9f-0289efb8d410') },
  fish: { src: '/silhouettes/fish.svg', width: 1536, height: 656, taxon: 'Carcharodon carcharias', artist: 'Steven Traver', ...CC0, source: phylopic('545d45f0-0dd1-4cfd-aad6-2b835223ea0d') },
  insect: { src: '/silhouettes/insect.svg', width: 1536, height: 885, taxon: 'Danaus plexippus', artist: 'Andy Wilson', ...CC0, source: phylopic('e2cdafc4-2e97-45e3-8799-1a965fc24d85') },
  arachnid: { src: '/silhouettes/arachnid.svg', width: 1513, height: 1536, taxon: 'Brachypelma smithi', artist: 'Carlo De Rito', ...CC0, source: phylopic('762df66b-db79-4a36-a7ae-a84767c7423a') },
  mollusc: { src: '/silhouettes/mollusc.svg', width: 1536, height: 803, taxon: 'Placostylus ambagiosus', artist: 'Felix Vaux and Steven A. Trewick', ...CC0, source: phylopic('4e939fd4-390f-441a-8c7a-a0e39b72fdee') },
  crustacean: { src: '/silhouettes/crustacean.svg', width: 1137, height: 1536, taxon: 'Birgus latro', artist: 'T. Michael Keesey', ...PDM, source: phylopic('79b7c6f7-0b2a-4d4b-a7e4-e2eb7dd09b63') },
  coral: { src: '/silhouettes/coral.svg', width: 1536, height: 922, taxon: 'Acropora florida', artist: 'Guillaume Dera', ...CC0, source: phylopic('f6a243aa-5cb1-41a2-a52c-c8d4c4300104') },
  other_invertebrate: { src: '/silhouettes/other_invertebrate.svg', width: 1536, height: 823, taxon: 'Limulus polyphemus', artist: 'Andy Wilson', ...CC0, source: phylopic('9a9a0cd0-2fb0-4ab7-b0bc-5984d11e5c13') },
};
