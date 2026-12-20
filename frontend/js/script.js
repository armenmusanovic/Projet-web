/* ---------- NAVIGACIJA PREMA ULOZI ---------- */
function osvjeziNav() {
  const prijavljen = Auth.token() !== null;
  document.getElementById('nav-login').hidden = prijavljen;
  document.getElementById('nav-register').hidden = prijavljen;
  document.getElementById('nav-logout').hidden = !prijavljen;
  document.getElementById('nav-admin').hidden = !Auth.isAdmin();
  const ime = Auth.user()?.name;
  document.getElementById('nav-logout').textContent = prijavljen && ime ? 'Odjava (' + ime + ')' : 'Odjava';
}

document.getElementById('nav-logout').addEventListener('click', (e) => {
  e.preventDefault();
  Auth.clear();
  osvjeziNav();
  poruka('Odjavljeni ste.');
  idi('#home');
});
osvjeziNav();

/* ---------- POMOĆNE ---------- */
function pokreniReveal() {
  const elementi = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    elementi.forEach(e => e.classList.add('vidljivo'));
    return;
  }
  const obs = new IntersectionObserver((unosi) => {
    unosi.forEach(u => {
      if (u.isIntersecting) { u.target.classList.add('vidljivo'); obs.unobserve(u.target); }
    });
  }, { threshold: 0.15 });
  elementi.forEach(e => obs.observe(e));
}

function slika(naziv, alt) {
  return naziv
    ? el('img', { src: 'assets/' + encodeURIComponent(naziv), alt })
    : el('div', { class: 'bez-slike', text: 'Bez slike' });
}

const STATUSI = { pending: 'Na čekanju', approved: 'Odobren', rejected: 'Odbijen', completed: 'Završen' };

/* ---------- KATALOG IZ BAZE ---------- */
async function ucitajMaterijaleNaPocetnoj() {
  const kutija = document.getElementById('home-materijali');
  if (!kutija) return;
  try {
    const kamenovi = await api('/stone-types');
    kutija.replaceChildren(...kamenovi.filter(k => k.image).map(k =>
      el('div', { class: 'materijal' },
        el('img', { src: 'assets/' + encodeURIComponent(k.image), alt: k.name }),
        el('span', { text: k.name })
      )
    ));
  } catch (e) { prikaziGresku(e); }
}

async function ucitajRadove() {
  const kutija = document.getElementById('radovi-lista');
  try {
    const [radovi, kamenovi] = await Promise.all([api('/works'), api('/stone-types')]);
    const imena = Object.fromEntries(kamenovi.map(k => [k.id, k.name]));
    if (!radovi.length) { kutija.textContent = 'Trenutno nema radova.'; return; }
    kutija.replaceChildren(...radovi.map(r =>
      el('article', { class: 'karta' },
        slika(r.image, r.title),
        el('h3', { text: r.title }),
        el('span', { class: 'oznaka', text: imena[r.stone_type_id] || '' }),
        el('p', { text: r.description || '' })
      )
    ));
  } catch (e) { kutija.textContent = 'Radove trenutno nije moguće učitati.'; prikaziGresku(e); }
}

async function ucitajKamen() {
  const kutija = document.getElementById('kamen-lista');
  try {
    const kamenovi = await api('/stone-types');
    kutija.replaceChildren(...kamenovi.map(k =>
      el('article', { class: 'karta' },
        slika(k.image, k.name),
        el('h3', { text: k.name }),
        el('p', { text: k.description || '' })
      )
    ));
  } catch (e) { kutija.textContent = 'Vrste kamena trenutno nije moguće učitati.'; prikaziGresku(e); }
}

/* ---------- PRIJAVA I REGISTRACIJA ---------- */
function pokreniLogin() {
  document.getElementById('login-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    try {
      const r = await api('/auth/login', {
        method: 'POST',
        noRedirect: true,
        body: {
          email: document.getElementById('login-email').value.trim(),
          password: document.getElementById('login-password').value,
        },
      });
      Auth.set(r.token, r.user);
      osvjeziNav();
      poruka('Dobrodošli, ' + r.user.name + '!');
      idi(r.user.role === 'admin' ? '#admin' : '#zahtjev');
    } catch (e) { prikaziGresku(e); }
  });
}

function pokreniRegistraciju() {
  document.getElementById('register-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    try {
      const r = await api('/auth/register', {
        method: 'POST',
        noRedirect: true,
        body: {
          name: document.getElementById('reg-name').value.trim(),
          email: document.getElementById('reg-email').value.trim(),
          password: document.getElementById('reg-password').value,
        },
      });
      Auth.set(r.token, r.user);
      osvjeziNav();
      poruka('Račun je napravljen. Dobrodošli, ' + r.user.name + '!');
      idi('#zahtjev');
    } catch (e) { prikaziGresku(e); }
  });
}

/* ---------- ZAHTJEV ZA PONUDU ---------- */
const KLJUC_STAVKE = 'klesarstvo_stavke';
let stavke = [];

function sacuvajStavke() {
  localStorage.setItem(KLJUC_STAVKE, JSON.stringify(stavke));
}

function prikaziListu() {
  const lista = document.getElementById('lista');
  if (!lista) return;
  if (!stavke.length) {
    lista.replaceChildren(el('li', { text: 'Lista je prazna.' }));
    return;
  }
  lista.replaceChildren(...stavke.map((s, i) =>
    el('li', {},
      `${s.product}, ${s.kamen_naziv}, ${s.length_cm}×${s.width_cm}×${s.height_cm} cm` +
        (s.engraving_text ? `, natpis: "${s.engraving_text}"` : ''),
      el('button', { type: 'button', text: 'Ukloni', onclick: () => {
        stavke.splice(i, 1);
        sacuvajStavke();
        prikaziListu();
      } })
    )
  ));
}

async function ucitajVrijeme() {
  const kutija = document.getElementById('vrijeme');
  try {
    const w = await api('/weather', { noRedirect: true });
    const lose = w.temperature_c <= 0 || /rain|snow|storm/i.test(w.description);
    kutija.replaceChildren(
      el('img', { src: 'https://openweathermap.org/img/wn/' + encodeURIComponent(w.icon) + '.png', alt: w.description }),
      el('div', {},
        el('strong', { text: `Vrijeme: ${w.city}, ${Math.round(w.temperature_c)} °C` }),
        el('div', { text: `${w.description}, vlažnost ${w.humidity}%, vjetar ${w.wind_speed_ms} m/s` }),
        el('div', { class: 'savjet', text: lose
          ? 'Trenutno vrijeme nije pogodno za vanjsku montažu (mraz ili padavine).'
          : 'Vremenski uslovi su pogodni za vanjske radove.' })
      )
    );
  } catch (e) {
    kutija.textContent = 'Prognoza trenutno nije dostupna.';
  }
}

async function ucitajMojeZahtjeve() {
  const kutija = document.getElementById('moji-zahtjevi');
  if (!kutija) return;
  try {
    const [svi, kamenovi] = await Promise.all([api('/requests'), api('/stone-types')]);
    const moji = svi.filter(z => Number(z.user_id) === Number(Auth.user().id));
    if (!moji.length) { kutija.textContent = 'Još nemate poslanih zahtjeva.'; return; }
    const imena = Object.fromEntries(kamenovi.map(k => [k.id, k.name]));
    const stavkeZahtjeva = await Promise.all(moji.map(z => api('/requests/' + z.id + '/items')));
    kutija.replaceChildren(...moji.map((z, i) =>
      el('article', { class: 'zahtjev-kartica' },
        el('h3', { text: 'Zahtjev #' + z.id }),
        el('p', { class: 'oznaka', text: `${(z.created_at || '').slice(0, 10)} · ${STATUSI[z.status] || z.status}` }),
        el('ul', {}, stavkeZahtjeva[i].map(s =>
          el('li', { text: `${s.product}, ${imena[s.stone_type_id] || ''}, ${s.length_cm}×${s.width_cm}×${s.height_cm} cm` })
        ))
      )
    ));
  } catch (e) { kutija.textContent = 'Zahtjeve trenutno nije moguće učitati.'; prikaziGresku(e); }
}

async function pokreniZahtjev() {
  try { stavke = JSON.parse(localStorage.getItem(KLJUC_STAVKE) || '[]'); } catch (e) { stavke = []; }
  prikaziListu();
  document.getElementById('ime').value = Auth.user()?.name || '';
  ucitajVrijeme();
  ucitajMojeZahtjeve();

  const select = document.getElementById('kamen');
  let kamenovi = [];

  document.getElementById('forma-stavka').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const kamen = kamenovi.find(k => String(k.id) === select.value);
    if (!kamen) return poruka('Odaberite vrstu kamena.', true);
    const stavka = {
      product: document.getElementById('proizvod').value,
      stone_type_id: kamen.id,
      kamen_naziv: kamen.name,
      length_cm: Number(document.getElementById('duzina').value),
      width_cm: Number(document.getElementById('sirina').value),
      height_cm: Number(document.getElementById('visina').value),
    };
    const tekst = document.getElementById('tekst').value.trim();
    if (tekst) stavka.engraving_text = tekst;
    stavke.push(stavka);
    sacuvajStavke();
    prikaziListu();
    ev.target.reset();
  });

  document.getElementById('forma-upit').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (!stavke.length) return poruka('Dodajte barem jednu stavku u listu.', true);
    try {
      const zahtjev = await api('/requests', {
        method: 'POST',
        body: {
          full_name: document.getElementById('ime').value.trim(),
          phone: document.getElementById('telefon').value.trim(),
        },
      });
      for (const s of stavke) {
        const stavka = {
          request_id: zahtjev.id,
          stone_type_id: s.stone_type_id,
          product: s.product,
          length_cm: s.length_cm,
          width_cm: s.width_cm,
          height_cm: s.height_cm,
        };
        if (s.engraving_text) stavka.engraving_text = s.engraving_text;
        await api('/request-items', { method: 'POST', body: stavka });
      }
      stavke = [];
      sacuvajStavke();
      prikaziListu();
      document.getElementById('telefon').value = '';
      poruka('Upit je poslan. Hvala!');
      ucitajMojeZahtjeve();
    } catch (e) { prikaziGresku(e); }
  });

  try {
    kamenovi = await api('/stone-types');
    kamenovi.forEach(k => select.append(el('option', { value: k.id, text: k.name })));
  } catch (e) { prikaziGresku(e); }
}

/* ---------- KOJI POGLED JE UČITAN ---------- */
document.addEventListener('viewloaded', (e) => {
  const pogled = e.detail.view;
  pokreniReveal();
  if (pogled === 'home') ucitajMaterijaleNaPocetnoj();
  if (pogled === 'radovi') ucitajRadove();
  if (pogled === 'kamen') ucitajKamen();
  if (pogled === 'login') pokreniLogin();
  if (pogled === 'register') pokreniRegistraciju();
  if (pogled === 'zahtjev') pokreniZahtjev();
  if (pogled === 'admin') pokreniAdmin();
});