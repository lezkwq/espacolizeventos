import { types, venue } from './data.mjs';

const dateInBelem = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Belem', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function tomorrowInBelem(now = new Date()) {
  const parts = Object.fromEntries(dateInBelem.formatToParts(now).map(({ type, value }) => [type, value]));
  const tomorrow = new Date(Date.UTC(+parts.year, +parts.month - 1, +parts.day + 1));
  return tomorrow.toISOString().slice(0, 10);
}

export function dateAsIso(value) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) return null;
  const [, day, month, year] = match;
  const iso = `${year}-${month}-${day}`;
  const parsed = new Date(iso + 'T00:00:00Z');
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === iso && year !== '0000' ? iso : null;
}

export function formatDateDigits(value) {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/');
}

export function validateBooking(values, minimum = tomorrowInBelem()) {
  const errors = {};
  if (!values.name.trim()) errors.name = 'Informe seu nome.';
  if (!types.includes(values.type)) errors.type = 'Escolha o tipo de evento.';
  if (values.type === 'Outro' && !values.other.trim()) errors.other = 'Informe o tipo de evento.';
  if (!values.unknown) {
    const iso = dateAsIso(values.date);
    if (!iso) errors.date = 'Informe uma data válida no formato DD/MM/AAAA ou marque que ainda não definiu.';
    else if (iso < minimum) errors.date = 'Escolha uma data futura ou converse com a equipe pelo WhatsApp.';
  }
  const guests = Number(values.guests);
  if (!/^\d+$/.test(values.guests) || guests < 1 || guests > venue.capacity) {
    errors.guests = `Informe uma quantidade entre 1 e ${venue.capacity} convidados.`;
  }
  return errors;
}

export function makeBookingMessage(name, type, date, guests) {
  const opener = `Oi! Meu nome é ${name.trim()}. Gostaria de consultar uma data no ${venue.name}.`;
  const details = [
    `Tipo de evento: ${type.trim()}`,
    `Data desejada: ${date || 'Ainda não defini'}`,
    `Quantidade de convidados: ${guests}`,
  ].join('\n');
  const question = date
    ? 'Vocês têm essa data disponível? Podem me passar as informações de orçamento?'
    : 'Quais são as opções de datas e as informações de orçamento?';
  return [opener, details, question].join('\n\n');
}

export function whatsappLink(message) {
  return `https://wa.me/${venue.international}?text=${encodeURIComponent(message)}`;
}

export const directContact = whatsappLink(`Oi! Gostaria de saber mais sobre o ${venue.name}.`);
