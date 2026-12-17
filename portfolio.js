const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
const navLinks = [...nav.querySelectorAll('a')];
const sections = navLinks.map(link => document.querySelector(link.hash));

function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
  if (open) navLinks[0].focus({preventScroll:true});
}
menu.addEventListener('click', () => showMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) showMenu(false);
});

function updateNav() {
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  // Both final sections can fit on screen together on wide displays.
  const aboutVisible = document.querySelector('#about').getBoundingClientRect().top >= 0;
  const aboutSelected = aboutVisible && ['#about', '#resume', '#inspirations'].includes(location.hash);
  const index = atBottom ? sections.length - (aboutSelected ? 2 : 1) :
    sections.findLastIndex(section => section.getBoundingClientRect().top <= window.innerHeight * .35);
  navLinks.forEach((link, i) => {
    if (i === Math.max(0, index)) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateNav, {passive:true});
window.addEventListener('hashchange', updateNav);
window.addEventListener('resize', updateNav);
updateNav();

const filters = document.querySelectorAll('.filters button');
function selectEngine(selected) {
  filters.forEach(button => {
    button.setAttribute('aria-pressed', String(button === selected));
    document.getElementById(button.getAttribute('aria-controls')).hidden = button !== selected;
  });
  updateNav();
}
filters.forEach(button => button.addEventListener('click', () => selectEngine(button)));
selectEngine(filters[0]);

document.querySelector('#privacy').addEventListener('click', () => document.querySelector('dialog').showModal());
document.querySelector('dialog button').addEventListener('click', () => document.querySelector('dialog').close());
const copyResult = document.querySelector('#copy-result');
let clearResult;
document.querySelector('#copy-address').addEventListener('click', async () => {
  const address = document.querySelector('.email');
  try {
    await navigator.clipboard.writeText(address.textContent.trim());
    copyResult.textContent = 'Email address copied.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(address.firstChild);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyResult.textContent = 'Address selected. Use your device’s Copy command.';
  }
  clearTimeout(clearResult);
  clearResult = setTimeout(() => { copyResult.textContent = ''; }, 4000);
});
