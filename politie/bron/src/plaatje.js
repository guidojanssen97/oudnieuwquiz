import { h } from 'preact'; import htm from 'htm';
export const html = htm.bind(h);
export const KLEUR = { A: '#cf3f36', B: '#2b6cb8', C: '#e9ac1c', D: '#2c8f5b' }, INKT = { A: '#fff', B: '#fff', C: '#2a2008', D: '#fff' };
export const RAND = { 0: '#1f57c3', 1: '#0fa58c', 2: '#7a4bd0', 3: '#f0622d', 4: '#f2b01e' };
const ICO = {
  kraken: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.5M12 18v2.500M3.500 12H6M18 12h2.500M6 6l1.800 1.800M16.200 16.200L18 18M18 6l-1.800 1.800M7.800 16.200L6 18M12 12l1.600-1.600"/>',
  hacken: '<rect x="4" y="4.500" width="16" height="11" rx="1.500"/><path d="M1.800 19.500h20.400M8 8l2.200 2L8 12M12.500 12.200h3.500"/>',
  klimmen: '<path d="M4.500 21.500L8 7M13.500 21.500L15 7M7.400 10h7.300M6.700 13.500h7.700M5.800 17h8.200M19.500 13V3M16.800 5.500L19.500 2.800l2.700 2.700"/>',
  rijden: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.300"/><path d="M3.300 10.500c5.500-2 11.900-2 17.400 0M10.800 14l-1.600 6.500M13.200 14l1.600 6.500"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', sluit: '<path d="M6 6l12 12M18 6L6 18"/>', terug: '<path d="M15 5l-7 7 7 7"/>', vraag: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.600 2.600 0 1 1 3.700 2.400c-.8.400-1.200.9-1.200 1.900M12 17v.1"/>',
  geluid: '<path d="M4 10v4h3.500l4.500 4V6L7.500 10zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', stil: '<path d="M4 10v4h3.500l4.500 4V6L7.500 10zM16 10l5 5M21 10l-5 5"/>', lijst: '<path d="M8 7h12M8 12h12M8 17h12M4 7v.1M4 12v.1M4 17v.1"/>',
  deel: '<circle cx="6" cy="12" r="2.500"/><circle cx="17.500" cy="5.500" r="2.500"/><circle cx="17.500" cy="18.500" r="2.500"/><path d="M8.300 10.800l7-4M8.300 13.200l7 4"/>', uit: '<path d="M14 4H5v16h9M10 12h10M17 8.500l3.500 3.500-3.500 3.500"/>', oog: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',
  slot: '<rect x="5" y="11" width="14" height="9.500" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', vink: '<path d="M4.500 12.500l5 5 10-11"/>', hussel: '<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18.500 4.500L21 7l-2.500 2.500M18.500 14.500L21 17l-2.500 2.500"/>', robot: '<rect x="5" y="8" width="14" height="11" rx="2.500"/><path d="M12 8V4.500M9.500 12.500v1M14.500 12.500v1M9.500 16.500h5M2.500 12v3M21.500 12v3"/>', plus: '<path d="M12 5v14M5 12h14"/>', min: '<path d="M5 12h14"/>', heel: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  praat: '<path d="M4 5h16v11H11l-4.500 4V16H4z"/>', zwijg: '<path d="M4 5h16v11H11l-4.500 4V16H4zM8.500 7.800l7 5.400M15.500 7.800l-7 5.400"/>', oor: '<path d="M5 14v-2a7 7 0 0 1 14 0v2"/><rect x="3.500" y="13" width="4" height="6.500" rx="1.800"/><rect x="16.500" y="13" width="4" height="6.500" rx="1.800"/>',
};
export const Ico = ({ n, z = 22, w = 1.9, kl }) => html`<svg class=${'ico ' + (kl || '')} width=${z} height=${z} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width=${w} stroke-linecap="round" stroke-linejoin="round" dangerouslySetInnerHTML=${{ __html: ICO[n] }} />`;
export const icoG = (n) => ICO[n];
const SCHILD = 'M12 1.500c3 2.200 6.400 2.700 9 2.700 0 9-2.500 14.500-9 18.300C5.500 18.700 3 13.200 3 4.200c2.600 0 6-.5 9-2.700z';
// hoofd met muts en masker, en brede schouders: een ander silhouet dan de ronde munten en agenten
const BOEF = 'M12 .9a5.200 5.200 0 0 1 4.600 7.700c3.600.7 6.200 3.300 6.200 7v5.400a1.900 1.900 0 0 1-1.900 1.900H3.100a1.900 1.900 0 0 1-1.900-1.900v-5.400c0-3.700 2.600-6.300 6.200-7A5.200 5.200 0 0 1 12 .9z';
/** pion van een crimineel (letter) of agent (nummer), in een vak van 24 x 24 */
export const pionG = (wie) => (typeof wie === 'string'
  ? html`<g><path d=${BOEF} fill="#fff" stroke="#fff" stroke-width="2.600" stroke-linejoin="round"/><path d=${BOEF} fill=${KLEUR[wie]} stroke="#14203a" stroke-width="1" stroke-linejoin="round"/><path d="M7.100 4.300a5 5 0 0 1 9.800 0z" fill="#14203a"/><rect x="6.300" y="5" width="11.400" height="3.200" rx="1.400" fill="#14203a"/><circle cx="9.700" cy="6.600" r="1" fill="#fff"/><circle cx="14.300" cy="6.600" r="1" fill="#fff"/><text x="12" y="21.600" text-anchor="middle" class="kop" font-size="12.800" fill=${INKT[wie]}>${wie}</text></g>`
  : html`<g><circle cx="12" cy="12" r="11.3" fill="#fff"/><circle cx="12" cy="12" r="10" fill=${wie < 3 ? '#17365f' : '#dce9f8'}/><g transform="translate(4.300 4.100) scale(.64)"><path d=${SCHILD} fill=${wie < 3 ? '#fff' : '#17365f'}/></g><text x="12" y="15.800" text-anchor="middle" class="kop" font-size="10.500" fill=${wie < 3 ? '#17365f' : '#fff'}>${wie}</text></g>`);
export const Pion = ({ wie, z = 26, uit }) => html`<svg class=${'pion' + (uit ? ' grijs' : '')} width=${z} height=${z} viewBox="0 0 24 24" role="img" aria-label=${typeof wie === 'string' ? 'crimineel ' + wie : 'agent ' + wie}>${pionG(wie)}</svg>`;
export const Mens = ({ n, z = 16 }) => html`<span class="mensen">${Array.from({ length: n }, () => html`<svg width=${z} height=${z} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="12" cy="7" r="5"/><path d="M2.500 23c0-6.500 4-9.500 9.500-9.500s9.500 3 9.500 9.500z"/></svg>`)}</span>`;
export const Schild = ({ z = 20 }) => html`<svg width=${z} height=${z} viewBox="0 0 24 24" aria-hidden="true"><path d=${SCHILD} fill="currentColor"/></svg>`;
