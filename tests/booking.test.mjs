import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dateAsIso, formatDateDigits, tomorrowInBelem, validateBooking, makeBookingMessage, whatsappLink } from '../src/booking.mjs';

const values = { name: '  Júlia D’Ávila  ', type: 'Chá revelação', other: '', date: '07/07/2027', guests: '45', unknown: false };
const minimum = '2027-01-01';

test('formata zeros e colagem e valida datas pelo calendário gregoriano', () => {
  assert.equal(formatDateDigits('07 07 2027'), '07/07/2027');
  assert.equal(formatDateDigits('070'), '07/0');
  assert.equal(dateAsIso('07/07/2027'), '2027-07-07');
  assert.equal(dateAsIso('29/02/2028'), '2028-02-29');
  for (const value of ['29/02/2027', '31/02/2028', '00/07/2027', '07/00/2027', '07/07', '02/01/0000']) {
    assert.equal(dateAsIso(value), null, value);
  }
});

test('troca de dia e de ano segue o fuso de Belém', () => {
  assert.equal(tomorrowInBelem(new Date('2027-01-01T02:59:59Z')), '2027-01-01');
  assert.equal(tomorrowInBelem(new Date('2027-01-01T03:00:00Z')), '2027-01-02');
  assert.equal(tomorrowInBelem(new Date('2028-02-28T22:00:00Z')), '2028-02-29');
});

test('valida convidados, data futura, data opcional e tipo Outro', () => {
  for (const guests of ['1', '200']) assert.deepEqual(validateBooking({ ...values, guests }, minimum), {});
  for (const guests of ['0', '201', '-1', '1.5', '1e2', '2h', '']) {
    assert.ok(validateBooking({ ...values, guests }, minimum).guests, guests);
  }
  assert.ok(validateBooking({ ...values, date: '31/12/2026' }, minimum).date);
  assert.deepEqual(validateBooking({ ...values, date: '', unknown: true, type: 'Outro', other: 'Almoço' }, minimum), {});
  assert.deepEqual(Object.keys(validateBooking({ ...values, name: '', type: 'Outro' }, minimum)), ['name', 'other']);
});

test('codifica WhatsApp uma vez e preserva acentos, sinais e quebras de linha', () => {
  const message = makeBookingMessage(' André D’Ávila ', 'Aniversário + palestra', '07/07/2027', 80);
  const url = new URL(whatsappLink(message));
  assert.equal(url.origin, 'https://wa.me');
  assert.equal(url.pathname, '/5594991863510');
  assert.equal(url.searchParams.get('text'),
    'Oi! Meu nome é André D’Ávila. Gostaria de consultar uma data no Espaço Liz Eventos.\n\n' +
    'Tipo de evento: Aniversário + palestra\nData desejada: 07/07/2027\nQuantidade de convidados: 80\n\n' +
    'Vocês têm essa data disponível? Podem me passar as informações de orçamento?');
  assert.match(makeBookingMessage('Júlia', 'Chá revelação', null, 45),
    /Data desejada: Ainda não defini\nQuantidade de convidados: 45\n\nQuais são as opções de datas e as informações de orçamento\?/);
});
