// Six older guards (new prices, years, table counts, unnamed Goodluck prices) predate the approved flat-cost tables (Shashi, 19 Dec 2026).
// Each reads the page without the approved tables and footnote of the page's own area, and nothing else: the markup must match exactly, so a
// changed value, caption, attribute or stray word keeps the whole table in front of the guard. test/flat-compare.test.mjs holds the pages to the
// same rows.
import { offers } from '../src/data/offers.js';

const price = (property, name) => offers[property].priceCards.find((c) => c.l === name).v;
const single = price('infinity', 'Single AC'), shared = price('infinity', 'Double Sharing AC');
const double = price('goodluck', 'Double sharing'), triple = price('goodluck', 'Triple sharing');

export const APPROVED = {
  kharadi: {
    method: 'flat-method',
    captions: ['Single room, per person a month', 'Double sharing, per person a month'],
    line: `Living in a room in a Kharadi flat costs about ₹31,200 a month with food and bills. A single AC room here is ${single} plus electricity.`,
    footnote: 'Flat rent is the median of 35 Kharadi rooms listed in December 2026. Cook, groceries, maid, WiFi and electricity are estimates.',
    tables: [
      [['Cost', 'Own room in a shared flat', 'Housed Single AC'],
        ['Rent', '₹17,500', single], ['Furniture', 'In rent', 'Included'], ['Cook', '₹3,000', 'Meals included'], ['Groceries', '₹6,000', 'Meals included'],
        ['Housekeeping maid', '₹1,250', 'Included'], ['WiFi', '₹470', 'Included'], ['Electricity with AC', '₹2,950', 'On actuals'], ['Typical total', '₹31,200', `${single}, plus electricity`]],
      [['Cost', 'Shared room in a flat', 'Housed Double AC'],
        ['Rent', '₹8,750', shared], ['Furniture', 'In rent', 'Included'], ['Cook', '₹1,500', 'Meals included'], ['Groceries', '₹6,000', 'Meals included'],
        ['Housekeeping maid', '₹625', 'Included'], ['WiFi', '₹240', 'Included'], ['Electricity with AC', '₹1,480', 'On actuals'], ['Typical total', '₹18,600', `${shared}, plus electricity`]],
    ],
  },
  vimanNagar: {
    method: 'flat-method-viman-nagar',
    captions: ['Double sharing, per person a month', 'Triple sharing, per person a month'],
    line: `Sharing a flat in Viman Nagar costs about ₹22,300 a month each with food and bills. A double sharing bed here is from ${double} plus electricity.`,
    footnote: 'Flat rent is the median of 14 furnished Viman Nagar society flats listed in December 2026. Cook, groceries, maid, WiFi and electricity are estimates.',
    tables: [
      [['Cost', '2BHK flat shared by four', 'Goodluck Double sharing'],
        ['Rent', '₹11,250', `from ${double}`], ['Furniture', 'In rent', 'Included'], ['Cook', '₹2,750', 'Meals included'], ['Groceries, gas', '₹5,850', 'Meals included'],
        ['Housekeeping maid', '₹1,460', 'Included'], ['WiFi', '₹300', 'Included'], ['Electricity, water', '₹670', 'Electricity on actuals'], ['Typical total', '₹22,300', `from ${double}, plus electricity`]],
      [['Cost', '2BHK flat shared by six', 'Goodluck Triple sharing'],
        ['Rent', '₹7,500', triple], ['Furniture', 'In rent', 'Included'], ['Cook', '₹2,080', 'Meals included'], ['Groceries, gas', '₹5,820', 'Meals included'],
        ['Housekeeping maid', '₹970', 'Included'], ['WiFi', '₹300', 'Included'], ['Electricity, water', '₹590', 'Electricity on actuals'], ['Typical total', '₹17,300', `${triple}, plus electricity`]],
    ],
  },
};

const tr = (cells) => `<tr>${cells.join('')}</tr>`;
const markup = (caption, [head, ...rows]) => {
  const line = ([item, ...cells]) => tr([`<th scope="row">${item}</th>`, ...cells.map((c) => `<td>${c}</td>`)]);
  return `<table class="cmp" data-flat><caption>${caption}</caption><thead>${tr(head.map((c) => `<th scope="col">${c}</th>`))}</thead><tbody>${rows.slice(0, -1).map(line).join('')}</tbody><tfoot>${line(rows.at(-1))}</tfoot></table>`;
};

export const lineMarkup = (a) => `<p class="flat-line">${a.line} <a href="#compare">See the comparison.</a></p>`;

/** A built page without the approved flat tables, the line under the first screen and footnote of `area` ('kharadi' or 'vimanNagar'). */
export const withoutApproved = (html, area) => {
  const a = APPROVED[area];
  let out = html;
  a.tables.forEach((t, i) => { out = out.replaceAll(markup(a.captions[i], t), ''); });
  out = out.replaceAll(lineMarkup(a), '');
  for (const page of ['', '/pg-guide-kharadi-viman-nagar']) out = out.replaceAll(`<p class="terms">${a.footnote} <a href="${page}#${a.method}">How we worked this out</a></p>`, '');
  return out;
};

/** The approved rows as llms-full.txt writes them (scripts/page-text.mjs). */
export const approvedLines = (area) => new Set(APPROVED[area].tables.flatMap(([head, ...body]) => body.map(([item, ...cells]) => `- ${item}: ${cells.map((c, i) => `${head[i + 1]} ${c}`).join('; ')}`)));
