// North Star Bakery: favorites and contact form validation.
const products = { loaf: 'Signature Loaf', pastries: 'Assorted pastries', cake: 'Celebration cake' };
const storageKey = 'northStarFavorites';
function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return Array.isArray(saved) ? [...new Set(saved.filter(id => Object.hasOwn(products, id)))] : [];
  } catch { return []; }
}
let favorites = loadFavorites();
function saveFavorites() {
  try { localStorage.setItem(storageKey, JSON.stringify(favorites)); return true; }
  catch { return false; }
}
function displayFavorites(message = '') {
  const list = document.querySelector('#favorite-list');
  if (!list) return;
  list.replaceChildren();
  favorites.forEach(id => {
    const item = document.createElement('li');
    item.textContent = products[id];
    list.append(item);
  });
  document.querySelector('#favorite-status').textContent = `${favorites.length} saved item(s). ${message}`;
  document.querySelectorAll('[data-favorite]').forEach(button => {
    const id = button.dataset.favorite;
    const saved = favorites.includes(id);
    button.textContent = `${saved ? 'Remove' : 'Save'} ${products[id]}`;
    button.setAttribute('aria-pressed', String(saved));
  });
}
function toggleFavorite(id) {
  favorites = favorites.includes(id) ? favorites.filter(item => item !== id) : [...favorites, id];
  displayFavorites(saveFavorites() ? '' : 'Browser storage unavailable; changes may not persist.');
}
document.querySelectorAll('[data-favorite]').forEach(button => {
  button.addEventListener('click', () => toggleFavorite(button.dataset.favorite));
});
const clearButton = document.querySelector('#clear-favorites');
if (clearButton) clearButton.addEventListener('click', () => {
  favorites = [];
  displayFavorites(saveFavorites() ? 'Favorites cleared.' : 'Browser storage unavailable.');
});
displayFavorites();

function localToday() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
}
function validateForm() {
  const field = id => document.getElementById(id);
  const errors = {
    name: field('name').value.trim().length < 2 ? 'Enter at least two characters for your name.' : '',
    email: !field('email').value.trim() || field('email').validity.typeMismatch ? 'Enter a valid email address.' : '',
    request: !['preorder','question'].includes(field('request').value) ? 'Choose a request type.' : '',
    pickup: field('request').value === 'preorder' && (!field('pickup').value || field('pickup').value < localToday()) ? 'Choose a pickup date today or later.' : '',
    details: field('details').value.trim().length < 10 ? 'Enter at least 10 characters describing your request.' : ''
  };
  Object.entries(errors).forEach(([id, message]) => {
    field(id).setAttribute('aria-invalid', String(Boolean(message)));
    field(`${id}-error`).textContent = message;
  });
  return Object.keys(errors).filter(id => errors[id]);
}
const form = document.querySelector('#request-form');
if (form) {
  form.noValidate = true; // Keep native attributes, but show our own inline feedback.
  const status = document.querySelector('#form-status');
  form.addEventListener('submit', event => {
    event.preventDefault(); // Coursework demo: no backend or actual order transmission.
    const invalid = validateForm();
    status.textContent = invalid.length ? 'Please correct the highlighted fields.' : 'Your request is valid. This demo does not send orders.';
    if (invalid.length) document.getElementById(invalid[0]).focus();
  });
  form.addEventListener('input', () => { if (status.textContent) { validateForm(); status.textContent = 'Review your request and submit again.'; } });
}
