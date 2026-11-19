// Quotes are verbatim from the Google profiles, supplied by the operator (third Goodluck quote chosen from the profile).
// The third Infinity quote has one sentence removed (a relative date, "Moved in 2 months ago."), marked with ….
// Dates are as Google showed them on capturedOn; they are relative and will age.
export const capturedOn = '2 October 2026';
export const reviews = {
  infinity: [
    { name: 'Anjali', date: '6 weeks ago', quote: "Good overall living experience." },
    { name: 'Abhi', date: '6 weeks ago', quote: "Really liked staying there. Water and food facilities were good. Would recommend others for the stay." },
    { name: 'satyaranjan', date: '12 weeks ago', quote: "The staff here are actually helpful not the kind that ignores you until there's a problem. Quick to respond and decent to talk to. Good PG near EON IT Park Kharadi. … The room was clean on day one and stays that way. I've stayed at 3 PGs before this this is the most well-maintained. First time living away from home and I was worried about food. Housed Infinity solved that completely. Dal, sabzi, proper roti exactly what I needed." },
  ],
  goodluck: [
    { name: 'Pranjal', date: '3 weeks ago', quote: "This is the best PG to stay in Viman Nagar. Safety feels like home and quality of food is good with proper cleaning. Housekeeping is regular. Staff is very friendly." },
    { name: 'Mukteswari', date: '3 weeks ago', quote: "It's a really nice place to stay at! It's like a second home to me with very homely vibe." },
    { name: 'Dishani', date: '2 months ago', quote: "The food is fresh, hygienic, and has a good variety. Housekeeping is regular, and the rooms and common areas are always kept clean. The security arrangements are excellent, making it a safe and comfortable place for girls. Overall, it's a well-managed PG with supportive staff." },
  ],
};
export const profiles = {
  infinity: 'https://share.google/t31MghNS1W03l5l4L',
  goodluck: 'https://share.google/ZfeVnkqIWoJon3Zoj',
};

// HS-022 E (19 Nov 2026): the Google reviews block (src/data/reviews-block.js) reads this list, not `reviews` above. Up to six per property: { name: 'Anjali', quote: '…' }, the reviewer's
// first name and the excerpt as Google shows it (an ellipsis marks a shortened one); no date, no rating, no count. Empty means the block is not printed. Filled by the Housed Marketing chat.
export const googleReviews = {
  infinity: [],
  goodluck: [],
};
