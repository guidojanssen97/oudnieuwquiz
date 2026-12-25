// Eigen geluid en video voor de quiz. De bestanden blijven in de browser van deze computer (IndexedDB) en gaan nooit naar de site of de server.
window.FRAG = (() => {
  const naam = n => String(n).toLowerCase().trim();
  const open = () => new Promise((ok, mis) => { const r = indexedDB.open("quizfragmenten", 1); r.onupgradeneeded = () => r.result.createObjectStore("f"); r.onsuccess = () => ok(r.result); r.onerror = () => mis(r.error); });
  async function doe(modus, fn){
    const db = await open();
    try { return await new Promise((ok, mis) => { const t = db.transaction("f", modus), r = fn(t.objectStore("f")); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => mis(t.error); }); }
    finally { db.close(); }
  }
  return {
    // alleen geluid en video; een bestand met dezelfde naam wordt vervangen
    async zet(files){ const goed = [...files].filter(f => /^(audio|video)\//.test(f.type)); await doe("readwrite", s => { for (const f of goed) s.put(f, naam(f.name)); }); return goed.length; },
    lijst: () => doe("readonly", s => s.getAllKeys()),
    haal: n => doe("readonly", s => s.get(naam(n))),
    wis: () => doe("readwrite", s => s.clear())
  };
})();
