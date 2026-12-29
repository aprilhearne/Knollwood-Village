import L from 'leaflet';
import { createMap, loadParcels, attachSearch, legendControl, SECTION_COLORS, SECTION_LABEL, DEED_FILE, base, poiIcon } from './map-common';
import pois from '../data/pois.json';

const el = document.getElementById('map');
if (el) {
  el.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('.copy-acct, .hcad-link');
    if (!t) return;
    const note = t.parentElement?.querySelector<HTMLElement>('.hcad-note');
    const done = (ok: boolean) => {
      if (!note) return;
      note.textContent = ok
        ? (t.classList.contains('hcad-link') ? 'Account number copied. Paste it into the HCAD search box.' : 'Copied.')
        : 'Type the account number into the HCAD search box.';
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(t.dataset.acct || '').then(() => done(true), () => done(false));
    else done(false);
  });
  const map = createMap(el);
  const showPois = el.dataset.pois === 'true';
  loadParcels().then((fc) => {
    const layer = L.geoJSON(fc, {
      style: (f) => {
        const s = (f?.properties as any).sec as string | null;
        return { color: '#445', weight: 0.6, fillColor: s ? SECTION_COLORS[s] : '#ddd', fillOpacity: s ? 0.55 : 0.25 };
      },
      onEachFeature: (f, l) => {
        const p = f.properties as any;
        const deed = DEED_FILE(p.sec);
        const where = p.sec
          ? `${SECTION_LABEL(p.sec)}${p.lot ? ` · ${p.lot}` : ''}<br><a href="${base()}/docs/deeds/${deed}">Deed restrictions for ${SECTION_LABEL(p.sec)} (PDF)</a>`
          : `${p.lot || ''}<br>The county records this lot outside the Knollwood Village and Braes Terrace II plats, so it is not in one of the KVCC deed restriction sections.`;
        const size = p.sf ? `<br>Lot size: ${Number(p.sf).toLocaleString('en-US')} sq ft (county record)` : '';
        // The county's record pages cannot be linked to directly, so this copies the account number
        // and opens the county search, ready to paste.
        const hcad = `<div class="hcad"><strong>County record (HCAD)</strong><br>Account ${p.acct} <button type="button" class="copy-acct" data-acct="${p.acct}">Copy</button><br><a class="hcad-link" data-acct="${p.acct}" href="https://search.hcad.org/" rel="noopener" target="_blank">Look up this lot on HCAD</a><span class="hcad-note" role="status"></span></div>`;
        l.bindPopup(`<h4>${p.a}</h4>${where}${size}<br><a href="${base()}/build/">ACC process</a>${hcad}`);
        l.on('mouseover', () => (l as L.Path).setStyle({ weight: 2, color: '#212a40' }));
        l.on('mouseout', () => layer.resetStyle(l as L.Path));
      },
    }).addTo(map);
    map.fitBounds(layer.getBounds(), { padding: [10, 10], animate: false });
    attachSearch(map, layer, fc.features);
    const items = Object.keys(SECTION_COLORS).map((s) => `<div><span class="sw" style="background:${SECTION_COLORS[s]}"></span>${SECTION_LABEL(s)}</div>`).join('');
    legendControl(`<h5>Deed sections</h5>${items}`, 'bottomleft').addTo(map);
    if (showPois) {
      pois.forEach((p) => L.marker([p.lat, p.lng], { icon: poiIcon(p.type) }).addTo(map).bindPopup(`<h4>${p.name}</h4>${p.desc}${p.address ? `<br><span style="color:#6c7280">${p.address}</span>` : ''}`));
    }
  });
}
