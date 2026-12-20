// Adresa backenda se računa iz adrese stranice (.../frontend/ -> .../backend)
const _m = location.pathname.match(/^(.*)\/frontend(\/|$)/);
const API_URL = (_m ? _m[1] : '') + '/backend';

// Pravi HTML elemente bez innerHTML, pa tekst iz baze ne može ubaciti kod (XSS)
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'text') node.textContent = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (v !== null && v !== undefined && v !== false) node.setAttribute(k, v);
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    node.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return node;
}

// Prijava: token i korisnik u localStorage; istekao token se automatski briše
const Auth = {
  token() {
    const t = localStorage.getItem('token');
    if (!t) return null;
    try {
      const payload = JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      if (payload.exp * 1000 < Date.now()) { Auth.clear(); return null; }
    } catch (e) { Auth.clear(); return null; }
    return t;
  },
  user() { try { return JSON.parse(localStorage.getItem('user')); } catch (e) { return null; } },
  set(token, user) { localStorage.setItem('token', token); localStorage.setItem('user', JSON.stringify(user)); },
  clear() { localStorage.removeItem('token'); localStorage.removeItem('user'); },
  isAdmin() { return Auth.token() !== null && Auth.user()?.role === 'admin'; },
};

// Mala poruka na vrhu stranice
let _porukaTimer;
function poruka(tekst, greska = false) {
  let kutija = document.getElementById('poruka');
  if (!kutija) {
    kutija = el('div', { id: 'poruka', role: 'alert' });
    document.body.append(kutija);
  }
  kutija.textContent = tekst;
  kutija.className = 'prikazi' + (greska ? ' greska' : '');
  clearTimeout(_porukaTimer);
  _porukaTimer = setTimeout(() => { kutija.className = ''; }, 4500);
}

class ApiError extends Error {
  constructor(status, message, handled = false) {
    super(message);
    this.status = status;
    this.handled = handled; // true = poruka je vec prikazana
  }
}

// Greska koju je api() vec prikazao se ne prikazuje dvaput
function prikaziGresku(e) {
  if (!e.handled) poruka(e.message, true);
}

// Svi pozivi idu kroz ovu funkciju: dodaje token, 401 -> prijava, 403 -> poruka
async function api(path, { method = 'GET', body, noRedirect = false } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = Auth.token();
  if (token) headers['Authorization'] = 'Bearer ' + token;

  let res;
  try {
    res = await fetch(API_URL + path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    poruka('Server nije dostupan.', true);
    throw new ApiError(0, 'Server nije dostupan.', true);
  }

  const data = await res.json().catch(() => null);
  let handled = false;

  if (res.status === 401 && !noRedirect) {
    Auth.clear();
    osvjeziNav();
    poruka('Sesija je istekla ili niste prijavljeni. Prijavite se.', true);
    idi('#login');
    handled = true;
  } else if (res.status === 403) {
    poruka('Nemate dozvolu za ovu akciju (403).', true);
    handled = true;
  }
  if (!res.ok) throw new ApiError(res.status, data?.error || 'Došlo je do greške.', handled);
  return data;
}