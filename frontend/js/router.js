const app = document.getElementById('app');
const cache = {};

// auth: treba prijavu; role: treba tu ulogu
const RUTE = {
  home: {},
  radovi: {},
  kamen: {},
  about: {},
  login: {},
  register: {},
  zahtjev: { auth: true },
  admin: { auth: true, role: 'admin' },
};

// Ako je hash isti, hashchange se ne desi, pa ucitaj() zovemo sami
function idi(hash) {
  if (location.hash === hash) ucitaj();
  else location.hash = hash;
}

async function ucitaj() {
  let naziv = location.hash.replace('#', '') || 'home';
  if (!RUTE[naziv]) naziv = 'home';
  const pravilo = RUTE[naziv];

  if (pravilo.auth && !Auth.token()) {
    poruka('Za ovu stranicu se morate prijaviti.', true);
    return idi('#login');
  }
  if (pravilo.role && !Auth.isAdmin()) {
    poruka('Nemate pristup ovoj stranici (403).', true);
    return idi('#home');
  }

  try {
    if (!cache[naziv]) {
      const odgovor = await fetch('views/' + naziv + '.html');
      if (!odgovor.ok) throw new Error('Stranica nije pronađena');
      cache[naziv] = await odgovor.text();
    }
    app.innerHTML = cache[naziv];
  } catch (e) {
    app.textContent = 'Stranicu nije moguće učitati.';
    return;
  }

  document.querySelectorAll('nav a[data-route]').forEach(a =>
    a.classList.toggle('aktivna', a.dataset.route === naziv));
  window.scrollTo(0, 0);
  document.dispatchEvent(new CustomEvent('viewloaded', { detail: { view: naziv } }));
}

window.addEventListener('hashchange', ucitaj);
window.addEventListener('load', ucitaj);