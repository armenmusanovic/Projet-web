const PROIZVODI = ['Stepenice', 'Klupica', 'Nišan', 'Spomenik', 'Kamin', 'Ostalo'];

// Opis svakog entiteta: koje kolone prikazati i koja polja ima forma
const ENTITETI = {
  'stone-types': {
    naslov: 'Vrste kamena',
    kolone: ['id', 'name', 'description', 'image'],
    polja: [
      { k: 'name', l: 'Naziv', t: 'text', obavezno: true },
      { k: 'description', l: 'Opis', t: 'textarea' },
      { k: 'image', l: 'Slika (ime fajla iz assets/)', t: 'text' },
    ],
  },
  works: {
    naslov: 'Radovi',
    kolone: ['id', 'title', 'description', 'image', 'stone_type_id'],
    polja: [
      { k: 'title', l: 'Naslov', t: 'text', obavezno: true },
      { k: 'description', l: 'Opis', t: 'textarea' },
      { k: 'image', l: 'Slika (ime fajla iz assets/)', t: 'text' },
      { k: 'stone_type_id', l: 'Vrsta kamena', t: 'select', izvor: 'stone-types', obavezno: true },
    ],
  },
  users: {
    naslov: 'Korisnici',
    kolone: ['id', 'name', 'email', 'role', 'created_at'],
    polja: [
      { k: 'name', l: 'Ime', t: 'text', obavezno: true },
      { k: 'email', l: 'Email', t: 'email', obavezno: true },
      { k: 'password', l: 'Lozinka (kod izmjene prazno = ne mijenja se)', t: 'password', obavezno: true },
      { k: 'role', l: 'Uloga', t: 'select', opcije: ['user', 'admin'], obavezno: true },
    ],
  },
  reviews: {
    naslov: 'Recenzije',
    kolone: ['id', 'user_id', 'rating', 'comment', 'created_at'],
    polja: [
      { k: 'rating', l: 'Ocjena (1-5)', t: 'number', obavezno: true },
      { k: 'comment', l: 'Komentar', t: 'textarea' },
    ],
  },
  requests: {
    naslov: 'Zahtjevi',
    kolone: ['id', 'user_id', 'full_name', 'phone', 'status', 'created_at'],
    polja: [
      { k: 'full_name', l: 'Ime i prezime', t: 'text', obavezno: true },
      { k: 'phone', l: 'Telefon', t: 'text', obavezno: true },
      { k: 'status', l: 'Status', t: 'select', opcije: ['pending', 'approved', 'rejected', 'completed'], obavezno: true },
    ],
  },
  'request-items': {
    naslov: 'Stavke zahtjeva',
    kolone: ['id', 'request_id', 'stone_type_id', 'product', 'length_cm', 'width_cm', 'height_cm', 'engraving_text'],
    polja: [
      { k: 'request_id', l: 'ID zahtjeva', t: 'number', obavezno: true },
      { k: 'stone_type_id', l: 'Vrsta kamena', t: 'select', izvor: 'stone-types', obavezno: true },
      { k: 'product', l: 'Proizvod', t: 'select', opcije: PROIZVODI, obavezno: true },
      { k: 'length_cm', l: 'Dužina (cm)', t: 'number', obavezno: true },
      { k: 'width_cm', l: 'Širina (cm)', t: 'number', obavezno: true },
      { k: 'height_cm', l: 'Visina (cm)', t: 'number', obavezno: true },
      { k: 'engraving_text', l: 'Tekst za uklesati', t: 'textarea' },
    ],
  },
};

let trenutni = null;   // koji entitet je otvoren
let uredjuje = null;   // id reda koji se uređuje (null = novi)

function pokreniAdmin() {
  const tabovi = document.getElementById('admin-tabovi');
  tabovi.replaceChildren(...Object.entries(ENTITETI).map(([k, e]) =>
    el('button', { type: 'button', 'data-k': k, text: e.naslov, onclick: () => otvoriEntitet(k) })
  ));
  otvoriEntitet('stone-types');
}

async function otvoriEntitet(k) {
  trenutni = k;
  uredjuje = null;
  document.querySelectorAll('#admin-tabovi button').forEach(b =>
    b.classList.toggle('aktivna', b.dataset.k === k));
  document.getElementById('admin-naslov').textContent = ENTITETI[k].naslov;
  await izgradiFormu();
  await osvjeziTablicu();
}

async function izgradiFormu() {
  const e = ENTITETI[trenutni];
  const kutija = document.getElementById('admin-forma');
  try {
    const kontrole = [];
    for (const p of e.polja) {
      let kontrola;
      if (p.t === 'select') {
        kontrola = el('select', { name: p.k });
        if (p.izvor) {
          const redovi = await api('/' + p.izvor);
          redovi.forEach(r => kontrola.append(el('option', { value: r.id, text: r.name })));
        } else {
          p.opcije.forEach(o => kontrola.append(el('option', { value: o, text: o })));
        }
      } else if (p.t === 'textarea') {
        kontrola = el('textarea', { name: p.k, rows: 3 });
      } else {
        kontrola = el('input', { name: p.k, type: p.t, min: p.t === 'number' ? 1 : null });
      }
      kontrole.push(el('label', {}, p.l, kontrola));
    }

    const forma = el('form', { id: 'admin-obrazac' },
      kontrole,
      el('button', { type: 'submit', id: 'admin-spremi', text: 'Dodaj' }),
      el('button', { type: 'button', id: 'admin-odustani', text: 'Odustani', hidden: true, onclick: () => otvoriEntitet(trenutni) })
    );
    forma.addEventListener('submit', spremi);
    kutija.replaceChildren(forma);
  } catch (err) { prikaziGresku(err); }
}

async function spremi(ev) {
  ev.preventDefault();
  const e = ENTITETI[trenutni];
  const forma = ev.target;
  const podaci = {};
  for (const p of e.polja) {
    const kontrola = forma.querySelector(`[name="${p.k}"]`);
    let v = kontrola.value.trim();
    if (uredjuje === null && v === '' && !p.obavezno) continue;       // novi: prazna neobavezna polja se ne šalju
    if (uredjuje !== null && p.t === 'password' && v === '') continue; // izmjena: prazna lozinka = ne mijenja se
    if (p.t === 'number' || (p.t === 'select' && p.izvor)) v = Number(v);
    podaci[p.k] = v;
  }
  try {
    if (uredjuje === null) {
      await api('/' + trenutni, { method: 'POST', body: podaci });
    } else {
      await api('/' + trenutni + '/' + uredjuje, { method: 'PUT', body: podaci });
    }
    poruka('Spremljeno.');
    await otvoriEntitet(trenutni);
  } catch (err) { prikaziGresku(err); }
}

function uredi(red) {
  const e = ENTITETI[trenutni];
  uredjuje = red.id;
  const forma = document.getElementById('admin-obrazac');
  for (const p of e.polja) {
    const kontrola = forma.querySelector(`[name="${p.k}"]`);
    kontrola.value = p.t === 'password' ? '' : (red[p.k] ?? '');
  }
  document.getElementById('admin-spremi').textContent = 'Spremi izmjenu #' + red.id;
  document.getElementById('admin-odustani').hidden = false;
  forma.scrollIntoView({ behavior: 'smooth' });
}

async function obrisi(red) {
  if (trenutni === 'users' && Number(red.id) === Number(Auth.user().id)) {
    return poruka('Ne možete obrisati vlastiti račun.', true);
  }
  if (!confirm(`Obrisati zapis #${red.id}?`)) return;
  try {
    await api('/' + trenutni + '/' + red.id, { method: 'DELETE' });
    poruka('Obrisano.');
    await osvjeziTablicu();
  } catch (err) { prikaziGresku(err); }
}

async function osvjeziTablicu() {
  const e = ENTITETI[trenutni];
  const kutija = document.getElementById('admin-tablica');
  try {
    const redovi = await api('/' + trenutni);
    if (!redovi.length) { kutija.textContent = 'Nema podataka.'; return; }
    const tablica = el('table', {},
      el('thead', {}, el('tr', {}, e.kolone.map(c => el('th', { text: c })), el('th', { text: 'Akcije' }))),
      el('tbody', {}, redovi.map(r => el('tr', {},
        e.kolone.map(c => {
          const tekst = String(r[c] ?? '');
          return el('td', { text: tekst.length > 60 ? tekst.slice(0, 60) + '…' : tekst, title: tekst });
        }),
        el('td', {},
          el('button', { type: 'button', text: 'Uredi', onclick: () => uredi(r) }),
          el('button', { type: 'button', text: 'Obriši', onclick: () => obrisi(r) })
        )
      )))
    );
    kutija.replaceChildren(tablica);
  } catch (err) { kutija.textContent = ''; prikaziGresku(err); }
}