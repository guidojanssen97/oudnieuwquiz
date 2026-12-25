// decor.js: elke vragenronde een eigen achtergrond op de tv. De bijbehorende kleuren en vormen staan in vragen.css (body.d-<ronde>).
(function(){
const W = 1600, H = 900, rij = (n, f) => Array.from({ length:n }, (_, i) => f(i)).join("");
const D = {
  // schoolbord met krijt
  kennis: () => `<rect width="1600" height="900" fill="#1d4a3c"/><ellipse cx="560" cy="420" rx="760" ry="380" fill="#2b6552" opacity=".5"/>
    <g fill="none" stroke="#f4f1e4" stroke-width="5" stroke-linecap="round" opacity=".17"><path d="M990 90l70 120h-140zM60 720q60-110 120 0t120 0 120 0"/><circle cx="1130" cy="760" r="62"/><path d="M1130 760L1192 760M1068 640l40 40m0-40l-40 40"/></g>
    <g fill="#f4f1e4" opacity=".15" font-family="Archivo Black,sans-serif" font-size="70"><text x="830" y="815">E = mc²</text><text x="1010" y="330" font-size="48">√2027</text></g>
    <path d="M0 0H1600V900H0ZM22 22V868H1578V22Z" fill="#9a6433" fill-rule="evenodd"/><path d="M0 862H1600V900H0Z" fill="#7d4e25"/><g><rect x="300" y="850" width="84" height="13" rx="5" fill="#fff"/><rect x="400" y="851" width="58" height="12" rx="5" fill="#ffe08a"/><rect x="980" y="834" width="130" height="28" rx="5" fill="#33271c"/><rect x="980" y="852" width="130" height="10" fill="#d8cdb8"/></g>`,
  // voorpagina van een krant
  gelogen: () => `<rect width="1600" height="900" fill="#efe5cf"/><g stroke="#1d1a16"><path d="M44 106H1190M44 113H1190" stroke-width="3"/></g>
    <g fill="#1d1a16" opacity=".07">${rij(3, k => rij(9, i => `<rect x="${44 + k * 388}" y="${700 + i * 22}" width="${i === 8 ? 200 : 360}" height="9"/>`))}</g><path d="M0 0H1600V900H0Z" fill="none" stroke="#c9b98f" stroke-width="16"/>`,
  // de oliebollenkraam
  inzet: () => `<rect width="1600" height="900" fill="#5b1d18"/><rect y="90" width="1600" height="660" fill="#6d2620"/><g fill="#5b1d18">${rij(20, i => `<rect x="${i * 80}" y="90" width="4" height="660"/>`)}</g>
    <radialGradient id="lamp"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient><ellipse cx="600" cy="330" rx="720" ry="400" fill="url(#lamp)"/>
    <g>${rij(20, i => `<path d="M${i * 80} 0H${i * 80 + 80}V66A40 34 0 0 1 ${i * 80} 66Z" fill="${i % 2 ? "#fff4e0" : "#e23b3b"}"/>`)}</g><path d="M0 0H1600V14H0Z" fill="#3b0f0c"/>
    <path d="M0 800H1600V900H0Z" fill="#8a5428"/><path d="M0 790H1600V812H0Z" fill="#b0713a"/>
    <g>${rij(14, i => { const x = 130 + i * 62 + (i % 3) * 9, y = 822 - (i % 2) * 14; return `<ellipse cx="${x}" cy="${y}" rx="40" ry="34" fill="${i % 2 ? "#b86a28" : "#a65a1f"}"/><path d="M${x - 30} ${y - 12}Q${x} ${y - 44} ${x + 30} ${y - 12}Q${x + 10} ${y - 20} ${x} ${y - 10}Q${x - 12} ${y - 20} ${x - 30} ${y - 12}Z" fill="#fff" opacity=".85"/><circle cx="${x + 12}" cy="${y + 8}" r="4" fill="#4a2208"/><circle cx="${x - 14}" cy="${y + 12}" r="3.5" fill="#4a2208"/>`; })}</g><path d="M60 838H1080L1050 868H90Z" fill="#dfe6ee"/>`,
  // weiland met schapen
  kudde: () => { const s = (x, y, k, z) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-26 20V52M-10 24V54M14 24V54M30 20V52" stroke="${z ? "#111" : "#3a332c"}" stroke-width="8" stroke-linecap="round"/><path d="M-44 6a20 20 0 0 1 8-30 24 24 0 0 1 36-12 24 24 0 0 1 38 8 20 20 0 0 1 6 34 22 22 0 0 1-30 18 26 26 0 0 1-36 0 20 20 0 0 1-22-18Z" fill="${z ? "#1b1b22" : "#fbf7ee"}"/><path d="M44-22q26-4 28 16 0 16-14 16-16 0-20-14Z" fill="${z ? "#0b0b10" : "#3a332c"}"/><circle cx="60" cy="-8" r="3" fill="#fff"/></g>`;
    return `<linearGradient id="lucht" x2="0" y2="1"><stop offset="0" stop-color="#1c4f7a"/><stop offset="1" stop-color="#4b8a8f"/></linearGradient><rect width="1600" height="900" fill="url(#lucht)"/><circle cx="1128" cy="262" r="40" fill="#ffe9a8" opacity=".9"/>
    <path d="M0 520Q300 400 700 500T1600 450V900H0Z" fill="#2c6b45"/><path d="M0 640Q420 520 860 650T1600 600V900H0Z" fill="#235a39"/><path d="M0 800Q500 730 1000 790T1600 780V900H0Z" fill="#1b4a2e"/>
    ${s(110, 800, 1.05)}${s(260, 826, 1.25)}${s(430, 798, 1)}${s(580, 830, 1.2)}${s(730, 802, 1.05)}${s(1040, 812, 1.35, 1)}`; },
  // perron met vertrekbord
  volgorde: () => `<rect width="1600" height="900" fill="#20262e"/><g fill="none" stroke="#39434f" stroke-width="16">${rij(4, i => `<path d="M${-80 + i * 440} 900V330A220 240 0 0 1 ${360 + i * 440} 330V900"/>`)}</g><g stroke="#39434f" stroke-width="6">${rij(16, i => `<path d="M${i * 108} 0V88"/>`)}</g>
    <path d="M0 836H1600V900H0Z" fill="#474f58"/><path d="M0 836H1600V848H0Z" fill="#f2f2ea"/><g fill="#ffc917">${rij(40, i => `<rect x="${i * 40}" y="858" width="26" height="10"/>`)}</g>
    <g transform="translate(1090 60)"><circle r="46" fill="#f7f5ec" stroke="#0d1013" stroke-width="8"/><path d="M0 0V-32M0 0L-13-25" stroke="#0d1013" stroke-width="6" stroke-linecap="round"/><circle r="5" fill="#c8102e"/></g>`,
  // toneel in het donker met een spotje op de onbekende
  eengok: () => `<rect width="1600" height="900" fill="#1a0a2e"/><g>${rij(20, i => `<rect x="${i * 80}" width="80" height="820" fill="${i % 2 ? "#3a1460" : "#2c0f4c"}"/>`)}</g><path d="M0 800H1600V900H0Z" fill="#120620"/>
    <path d="M1010 0H1090L1240 860H820Z" fill="#fff3c4" opacity=".16"/><ellipse cx="1030" cy="850" rx="220" ry="36" fill="#fff3c4" opacity=".3"/>
    <g fill="#0b0414"><circle cx="1030" cy="600" r="66"/><path d="M906 850Q906 690 1000 680H1060Q1154 690 1154 850Z"/></g><text x="1030" y="640" text-anchor="middle" font-family="Archivo Black,sans-serif" font-size="110" fill="#d9b3ff">?</text>`,
  // bouwtekening met een liniaal
  marge: () => `<rect width="1600" height="900" fill="#0c4f73"/><g stroke="#fff" opacity=".1" stroke-width="2">${rij(40, i => `<path d="M${i * 40} 0V900"/>`)}${rij(23, i => `<path d="M0 ${i * 40}H1600"/>`)}</g><g stroke="#fff" opacity=".12" stroke-width="4">${rij(8, i => `<path d="M${i * 200} 0V900"/>`)}${rij(5, i => `<path d="M0 ${i * 200}H1600"/>`)}</g>
    <g fill="none" stroke="#bfe6ff" stroke-width="4" opacity=".28"><circle cx="1030" cy="330" r="150"/><path d="M860 330H1200M1030 160V500" stroke-dasharray="18 10"/></g>
    <path d="M0 818H1600V900H0Z" fill="#f4c430"/><g stroke="#2b2205" stroke-width="4">${rij(81, i => `<path d="M${i * 20 + 4} 818V${i % 10 ? i % 5 ? 836 : 848 : 862}"/>`)}</g><g fill="#2b2205" font-family="Archivo Black,sans-serif" font-size="26">${rij(8, i => `<text x="${i * 200 + 12}" y="888">${i * 10}</text>`)}</g>`,
  // bioscoop
  cultuur: () => `<rect width="1600" height="900" fill="#1c0709"/><g>${rij(5, i => `<path d="M${i * 24} 0H${i * 24 + 24}V900H${i * 24}Z" fill="${i % 2 ? "#a3121f" : "#7d0c17"}" opacity=".0"/>`)}</g>
    <g>${rij(20, i => `<path d="M${i * 80} 0H${i * 80 + 80}V46A40 30 0 0 1 ${i * 80} 46Z" fill="${i % 2 ? "#a3121f" : "#86101b"}"/>`)}</g><path d="M0 0H1600V16H0Z" fill="#d6a43a"/>
    <path d="M480 900L300 60H940L1010 900Z" fill="#ffe9b0" opacity=".05"/>
    <g>${rij(17, i => `<path d="M${i * 100 - 20} 900V862Q${i * 100 - 20} 834 ${i * 100 + 10} 834H${i * 100 + 40}Q${i * 100 + 70} 834 ${i * 100 + 70} 862V900Z" fill="#4a0c12"/><path d="M${i * 100 + 5} 834Q${i * 100 + 25} 822 ${i * 100 + 45} 834Z" fill="#6b131b"/>`)}</g>`
};
window.DECOR = id => D[id] ? `<svg class="decor" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${D[id]()}</svg>` : "";
})();
