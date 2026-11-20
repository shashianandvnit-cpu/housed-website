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
  infinity: 'https://www.google.com/maps/place/Housed+Infinity+PG+-+Kharadi+Branch/@18.5655977,73.945164,17z/data=!3m1!4b1!4m6!3m5!1s0x3bc2c345f8a20873:0xfb8985a584ac7c59!8m2!3d18.5655977!4d73.945164',
  goodluck: 'https://www.google.com/maps/place/Goodluck+Girls+PG+-+Viman+Nagar+Branch/@18.568389,73.9097348,17z/data=!3m1!4b1!4m6!3m5!1s0x3bc2c15074484a9f:0x4cc0bcc0303bee4f!8m2!3d18.568389!4d73.9097348',
};

// HS-022 E (19 Nov 2026): the Google reviews block (src/data/reviews-block.js) reads this list, not `reviews` above. Up to six per property: { name: 'Anjali', quote: '…' }, the reviewer's
// first name and the excerpt as Google shows it (an ellipsis marks a shortened one); no date, no rating, no count. Empty means the block is not printed. Filled by the Housed Marketing chat.
export const googleReviews = {
  // Filled 20 Nov 2026 (chrome_p5, Housed Marketing chat, Google Maps read as owner): verbatim 5-star excerpts, first name only, each property on its own pages only.
  infinity: [
    { name: 'Abhi', quote: 'Really liked staying there. Water and food facilities were good. Would recommend others for the stay.' },
    { name: 'Lawan', quote: 'House keeping staff are really polite and they maintain the cleanliness really well. Rooms are cleaned everyday. Food menu actually changes everyday which is good.' },
    { name: 'Nilesh', quote: 'Spacious rooms, easy transport due to the nearby highway, and overall a good experience.' },
    { name: 'Ishika', quote: 'Bathrooms are the real test of any PG and this one passes easily. Clean, functional, no complaints in 5 months.' },
    { name: 'Aswin', quote: 'Well maintained and great food variety.' },
    { name: 'Satyaranjan', quote: "The staff here are actually helpful not the kind that ignores you until there's a problem. Quick to respond and decent to talk to." },
  ],
  goodluck: [
    { name: 'Dishani', quote: 'The food is fresh, hygienic, and has a good variety. Housekeeping is regular, and the rooms and common areas are always kept clean.' },
    { name: 'Ananya', quote: 'Good food, clean rooms, regular housekeeping, and good security. The staff is friendly and helpful. Overall, a safe and comfortable place to stay.' },
    { name: 'Aaishwarya', quote: "Overall, I've had a good experience staying at this PG. The safety and security are very good which makes it a comfortable place to stay." },
    { name: 'Shalini', quote: 'The food is tasty and hygienic, the housekeeping is regular, and the rooms are clean, comfortable, and well-maintained.' },
    { name: 'Rani', quote: 'I had a wonderful experience staying at Goodluck PG for 2 years. The environment was comfortable, safe, and friendly, and the facilities were good.' },
  ],
};
