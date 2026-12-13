import type { components } from '@/contracts/api';

type Group = components['schemas']['SpeciesProfileDto']['displayGroup'];

export type BandAnimal = {
  /**
   * A cut-out: a photograph with its background removed, served from /public. Its outline, painted in the band's
   * silhouette colour, is the tile's silhouette; on hover the photograph itself appears in that outline (D-081).
   */
  src: string;
  /** The file's size in pixels, so the outline keeps its shape. */
  width: number;
  height: number;
  /** The species shown, by its English name and scientific name. */
  name: string;
  taxon: string;
  /** The author, as the file's page credits them (or the attribution it asks for). */
  author: string;
  licence: 'CC BY 2.0' | 'CC BY 2.5' | 'CC BY 3.0' | 'CC BY-SA 3.0' | 'CC BY-SA 4.0' | 'Public domain';
  /** The licence deed; null for public domain. */
  licenceUrl: string | null;
  /** The photograph's page on Wikimedia Commons. */
  source: string;
};

const BY = (v: '2.0' | '2.5' | '3.0') => ({ licence: `CC BY ${v}`, licenceUrl: `https://creativecommons.org/licenses/by/${v}/` }) as const;
const BY_SA = (v: '3.0' | '4.0') => ({ licence: `CC BY-SA ${v}`, licenceUrl: `https://creativecommons.org/licenses/by-sa/${v}/` }) as const;
const PD = { licence: 'Public domain', licenceUrl: null } as const;
const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;

/**
 * One animal per group for the home page's threatened band (D-081, replacing D-076's PhyloPic silhouettes). Each is a
 * photograph from Wikimedia Commons under a licence on our allow-list, with its background removed on our own machine
 * (Apple Vision) and resized. CC BY and CC BY-SA require credit and a note of the change: /credits gives both, and the
 * cut-outs of CC BY-SA photographs are shared under the same licence. Wherever possible the species is one in this
 * catalogue. Decorative in the band: the group's name is written next to it, and the link's name says which species it is.
 */
export const BAND_ANIMALS: Record<Group, BandAnimal> = {
  mammal: { src: '/band-animals/mammal.webp', width: 505, height: 240, name: 'Tiger', taxon: 'Panthera tigris', author: 'Seemaleena', ...BY_SA('4.0'), source: commons('Adult_male_Royal_Bengal_tiger.jpg') },
  bird: { src: '/band-animals/bird.webp', width: 640, height: 191, name: 'Andean condor', taxon: 'Vultur gryphus', author: 'Hugo Pedel', ...BY_SA('3.0'), source: commons('Condor_des_Andes_m%C3%A2le_adulte.jpg') },
  fish: { src: '/band-animals/fish.webp', width: 446, height: 240, name: 'Great white shark', taxon: 'Carcharodon carcharias', author: 'Terry Goss', ...BY('2.5'), source: commons('White_shark.jpg') },
  reptile: { src: '/band-animals/reptile.webp', width: 640, height: 151, name: 'Komodo dragon', taxon: 'Varanus komodoensis', author: 'Midori', ...BY_SA('3.0'), source: commons('Komodo_dragon_Varanus_komodoensis_Ragunan_Zoo_2.JPG') },
  amphibian: { src: '/band-animals/amphibian.webp', width: 311, height: 240, name: 'Golden poison frog', taxon: 'Phyllobates terribilis', author: 'Holger Krisp', ...BY('3.0'), source: commons('Schrecklicher_Pfeilgiftfrosch_Phyllobates_terribilis.jpg') },
  insect: { src: '/band-animals/insect.webp', width: 429, height: 240, name: 'Monarch butterfly', taxon: 'Danaus plexippus', author: 'Peter Broster', ...BY('2.0'), source: commons('Monarch_(Danaus_plexippus)_(6849736006).jpg') },
  arachnid: { src: '/band-animals/arachnid.webp', width: 156, height: 240, name: 'Peacock tarantula', taxon: 'Poecilotheria metallica', author: 'Morkelsker', ...PD, source: commons('Poecilotheria_metallica.JPG') },
  mollusc: { src: '/band-animals/mollusc.webp', width: 429, height: 240, name: 'Oahu tree snail', taxon: 'Achatinella bulimoides', author: 'Army Environmental Update (Oahu Army Natural Resource Program)', ...BY('2.0'), source: commons('Achatinella_bulimoides.jpg') },
  crustacean: { src: '/band-animals/crustacean.webp', width: 295, height: 240, name: 'Coconut crab', taxon: 'Birgus latro', author: 'fearlessRich', ...BY('2.0'), source: commons('Birgus_latro.jpg') },
  coral: { src: '/band-animals/coral.webp', width: 334, height: 240, name: 'Staghorn coral', taxon: 'Acropora cervicornis', author: 'Nick Hobgood', ...BY_SA('3.0'), source: commons('Acropora_cervicornis_(Staghorn_Coral_-_Haiti).jpg') },
  other_invertebrate: { src: '/band-animals/other_invertebrate.webp', width: 323, height: 240, name: 'Atlantic horseshoe crab', taxon: 'Limulus polyphemus', author: '© Hans Hillewaert', ...BY_SA('4.0'), source: commons('Limulus_polyphemus_(aq.).jpg') },
};
