import { dateAsIso, formatDateDigits, tomorrowInBelem, validateBooking, makeBookingMessage, whatsappLink } from './booking.mjs';

const motion = matchMedia('(prefers-reduced-motion: reduce)');
const menu = document.querySelector('#menu');
const booking = document.querySelector('#booking');
const lightbox = document.querySelector('#lightbox');
const floatingContact = document.querySelector('.whatsapp-float');
const obstructingSections = new Set();
let activeDialog;

function updateContact() {
  floatingContact.hidden = Boolean(activeDialog) || obstructingSections.size !== 0;
}

const contactObserver = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (isIntersecting) obstructingSections.add(target);
    else obstructingSections.delete(target);
  }
  updateContact();
});
document.querySelectorAll('.hero, .closing, .site-footer, .map').forEach((section) => contactObserver.observe(section));

function openDialog(dialog, trigger) {
  activeDialog = dialog;
  document.documentElement.classList.add('dialog-open');
  dialog.showModal();
  updateContact();
  dialog.addEventListener('close', () => {
    activeDialog = null;
    document.documentElement.classList.remove('dialog-open');
    updateContact();
    trigger.focus({ preventScroll: true });
  }, { once: true });
}

for (const dialog of [menu, booking, lightbox]) {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  let startedOutside = false;
  dialog.addEventListener('pointerdown', (event) => { startedOutside = event.target === dialog; });
  dialog.addEventListener('click', (event) => {
    if (startedOutside && event.target === dialog) dialog.close();
    startedOutside = false;
  });
}

const menuTrigger = document.querySelector('.menu-trigger');
menuTrigger.addEventListener('click', () => openDialog(menu, menuTrigger));
menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  const heading = document.querySelector(link.hash + ' h2');
  menu.addEventListener('close', () => {
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }, { once: true });
  menu.close();
}));

const form = document.querySelector('#booking-form');
const input = form.elements;
const otherField = document.querySelector('#other-field');
const calendar = document.querySelector('#calendar-picker');
const calendarButton = document.querySelector('#calendar-trigger');

function setError(name, message = '') {
  document.querySelector('#error-' + name).textContent = message;
  if (message) input[name].setAttribute('aria-invalid', 'true');
  else input[name].removeAttribute('aria-invalid');
}

function updateOtherField() {
  const show = input.type.value === 'Outro';
  otherField.hidden = !show;
  input.other.required = show;
  input.other.disabled = !show;
  if (!show) setError('other');
}

function syncCalendar() {
  calendar.value = dateAsIso(input.date.value) ?? '';
}

for (const button of document.querySelectorAll('[data-booking]')) {
  button.setAttribute('aria-haspopup', 'dialog');
  button.addEventListener('click', () => {
    if (button.dataset.booking) {
      input.type.value = button.dataset.booking;
      setError('type');
    }
    calendar.min = tomorrowInBelem();
    updateOtherField();
    openDialog(booking, button);
  });
}
input.type.addEventListener('change', updateOtherField);
updateOtherField();

input.unknown.addEventListener('change', () => {
  input.date.disabled = calendar.disabled = calendarButton.disabled = input.unknown.checked;
  input.date.required = !input.unknown.checked;
  setError('date');
});

input.date.addEventListener('beforeinput', (event) => {
  const { selectionStart: start, selectionEnd: end, value } = input.date;
  if (start !== end) return;
  if (event.inputType === 'deleteContentBackward' && value[start - 1] === '/') {
    event.preventDefault();
    input.date.setRangeText('', start - 2, start, 'end');
    input.date.dispatchEvent(new Event('input', { bubbles: true }));
  } else if (event.inputType === 'deleteContentForward' && value[start] === '/') {
    event.preventDefault();
    input.date.setRangeText('', start, start + 2, 'start');
    input.date.dispatchEvent(new Event('input', { bubbles: true }));
  }
});

input.date.addEventListener('input', () => {
  const { value, selectionStart } = input.date;
  const count = value.slice(0, selectionStart).replace(/\D/g, '').length;
  const formatted = formatDateDigits(value);
  if (value !== formatted) {
    input.date.value = formatted;
    let cursor = 0;
    let seen = 0;
    while (cursor < formatted.length && seen < count) {
      if (formatted[cursor] !== '/') seen++;
      cursor++;
    }
    input.date.setSelectionRange(cursor, cursor);
  }
  syncCalendar();
});

calendarButton.addEventListener('click', () => {
  calendar.min = tomorrowInBelem();
  try {
    calendar.showPicker();
  } catch {
    calendar.classList.add('calendar-visible');
    calendar.tabIndex = 0;
    calendar.focus();
  }
});
calendar.addEventListener('change', () => {
  if (!calendar.value) return;
  input.date.value = calendar.value.split('-').reverse().join('/');
  setError('date');
});

form.addEventListener('input', (event) => {
  if (['name', 'type', 'other', 'date', 'guests'].includes(event.target.name)) setError(event.target.name);
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const values = {
    name: input.name.value, type: input.type.value, other: input.other.value,
    date: input.date.value, unknown: input.unknown.checked, guests: input.guests.value,
  };
  const errors = validateBooking(values);
  for (const field of ['name', 'type', 'other', 'date', 'guests']) setError(field, errors[field]);
  const [firstError] = Object.keys(errors);
  if (firstError) {
    input[firstError].focus();
    return;
  }
  const message = makeBookingMessage(values.name, values.type === 'Outro' ? values.other : values.type,
    values.unknown ? null : values.date, Number(values.guests));
  window.open(whatsappLink(message), '_blank', 'noopener,noreferrer');
});

const gallery = document.querySelector('.gallery');
const track = gallery.querySelector('.gallery-track');
const slides = [...track.children];
const previous = gallery.querySelector('.previous');
const next = gallery.querySelector('.next');
let drag;
let cancelClick = false;

function updateGallery() {
  previous.setAttribute('aria-disabled', String(track.scrollLeft <= 2));
  next.setAttribute('aria-disabled', String(track.scrollLeft >= track.scrollWidth - track.clientWidth - 2));
}

function goToSlide(direction) {
  const max = track.scrollWidth - track.clientWidth;
  const scroll = track.scrollLeft;
  const offsets = [...new Set(slides.map((slide) => Math.min(max, slide.offsetLeft)))];
  const stops = direction > 0 ? offsets : offsets.reverse();
  const nextOffset = stops.find((offset) => direction > 0 ? offset > scroll + 2 : offset < scroll - 2);
  if (nextOffset === undefined) return;
  track.scrollTo({ left: nextOffset, behavior: motion.matches ? 'instant' : 'smooth' });
}

previous.addEventListener('click', () => goToSlide(-1));
next.addEventListener('click', () => goToSlide(1));
track.addEventListener('scroll', updateGallery, { passive: true });
new ResizeObserver(updateGallery).observe(track);
gallery.addEventListener('keydown', (event) => {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  if (event.key === 'Home' || event.key === 'End') {
    track.scrollTo({ left: event.key === 'Home' ? 0 : track.scrollWidth, behavior: motion.matches ? 'instant' : 'smooth' });
  } else goToSlide(event.key === 'ArrowRight' ? 1 : -1);
});

track.addEventListener('pointerdown', (event) => {
  cancelClick = false;
  if (event.button !== 0 || event.pointerType !== 'mouse') return;
  drag = { id: event.pointerId, x: event.clientX, left: track.scrollLeft, moved: false };
});
window.addEventListener('pointermove', (event) => {
  if (!drag || event.pointerId !== drag.id) return;
  const distance = event.clientX - drag.x;
  if (!drag.moved && Math.abs(distance) < 8) return;
  if (!drag.moved) {
    drag.moved = true;
    track.classList.add('dragging');
    track.setPointerCapture(event.pointerId);
  }
  track.scrollLeft = drag.left - distance;
});
function endDrag(event) {
  if (!drag || event.pointerId !== drag.id) return;
  if (drag.moved) {
    cancelClick = true;
    track.classList.remove('dragging');
    if (track.hasPointerCapture(event.pointerId)) track.releasePointerCapture(event.pointerId);
  }
  drag = undefined;
}
window.addEventListener('pointerup', endDrag);
window.addEventListener('pointercancel', endDrag);

for (const slide of slides) {
  slide.addEventListener('click', (event) => {
    if (cancelClick && event.detail) return;
    const thumbnail = slide.querySelector('img');
    const image = lightbox.querySelector('img');
    image.src = thumbnail.currentSrc || thumbnail.src;
    image.alt = thumbnail.alt;
    lightbox.querySelector('figcaption').textContent = slide.dataset.caption;
    openDialog(lightbox, slide);
  });
}

const reviewButtons = [...document.querySelectorAll('.review-buttons button')];
for (const button of reviewButtons) {
  button.addEventListener('click', () => {
    for (const control of reviewButtons) {
      control.setAttribute('aria-pressed', String(control === button));
      document.getElementById(control.getAttribute('aria-controls')).hidden = control !== button;
    }
  });
}

const questions = [...document.querySelectorAll('.faq h3 button')];
let openQuestion;
let faqTimer;
function setQuestion(button, expanded) {
  button.setAttribute('aria-expanded', String(expanded));
  button.querySelector('span').textContent = expanded ? '−' : '+';
  document.getElementById(button.getAttribute('aria-controls')).inert = !expanded;
}
for (const button of questions) {
  button.addEventListener('click', () => {
    const wasOpen = openQuestion === button;
    if (openQuestion) setQuestion(openQuestion, false);
    clearTimeout(faqTimer);
    openQuestion = wasOpen ? undefined : button;
    if (wasOpen) return;
    setQuestion(button, true);
    faqTimer = setTimeout(() => {
      const answer = document.getElementById(button.getAttribute('aria-controls'));
      const bottom = Math.min(answer.getBoundingClientRect().bottom, button.getBoundingClientRect().top + innerHeight * .65);
      if (bottom > innerHeight - 20) {
        window.scrollBy({ top: bottom - innerHeight + 20, behavior: motion.matches ? 'instant' : 'smooth' });
      }
    }, motion.matches ? 0 : 310);
  });
}

const map = document.querySelector('[data-embed]');
if (map) {
  map.querySelector('button').addEventListener('click', () => {
    const frame = document.createElement('iframe');
    frame.title = 'Mapa do Espaço Liz em Redenção';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.allowFullscreen = true;
    frame.src = map.dataset.embed;
    map.replaceChildren(frame);
    frame.focus({ preventScroll: true });
  }, { once: true });
}

if ('IntersectionObserver' in window && !motion.matches) {
  const reveal = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.add('arrived');
      reveal.unobserve(target);
    }
  }, { threshold: .08 });
  document.querySelectorAll('[data-reveal]').forEach((element) => reveal.observe(element));
}
