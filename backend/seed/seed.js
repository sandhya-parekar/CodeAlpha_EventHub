const connect = require('../config/db');
const { Event } = require('../models');
const colors = { Technology: '#5b3fd1', Business: '#1d4e89', Design: '#8a3ffc', Career: '#23356b', Culture: '#6b2d8b' };
const art = c => 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 220"><rect width="400" height="220" fill="${colors[c]}"/><circle cx="320" cy="40" r="110" fill="#fff" opacity=".12"/><circle cx="60" cy="220" r="90" fill="#0b1b45" opacity=".45"/><text x="24" y="190" font-family="sans-serif" font-size="30" font-weight="700" fill="#fff">${c}</text></svg>`);
// title, category, days from today, time, location, seats
const list = [
  ['AI Builders Summit', 'Technology', 20, '10:00', 'Bombay Exhibition Centre, Mumbai', 200, 'Talks and live demos on building useful AI products.'],
  ['MERN Stack Bootcamp', 'Technology', 30, '09:30', 'Hinjawadi Tech Park, Pune', 60, 'A hands-on day building a full-stack app from scratch.'],
  ['Startup Pitch Night', 'Business', 25, '18:00', 'BKC, Mumbai', 80, 'Founders pitch to mentors and investors, followed by networking.'],
  ['Digital Marketing Forum', 'Business', 40, '11:00', 'Vashi, Navi Mumbai', 120, 'Practical sessions on search, content and analytics.'],
  ['UI/UX Design Workshop', 'Design', 18, '10:30', 'Indiranagar, Bengaluru', 40, 'Research, wireframe and test a mobile app idea in teams.'],
  ['Campus Placement Prep', 'Career', 15, '14:00', 'Panvel, Navi Mumbai', 150, 'Mock interviews, resume reviews and aptitude practice.'],
  ['Women in Tech Meetup', 'Career', 35, '16:00', 'Powai, Mumbai', 90, 'Panel discussion and mentoring circles.'],
  ['Indie Music and Art Fest', 'Culture', 50, '17:00', 'Koregaon Park, Pune', 500, 'An evening of independent bands, art stalls and food.']
];
(async () => {
  await connect();
  let added = 0;
  for (const [title, category, days, time, location, seats, description] of list) {
    if (await Event.exists({ title })) continue;
    const date = new Date(Date.now() + days * 864e5).toISOString().slice(0, 10);
    await Event.create({ title, category, time, location, description, date, image: art(category),
      totalSeats: seats, availableSeats: seats, registrationDeadline: new Date(Date.now() + (days - 3) * 864e5) });
    added++;
  }
  console.log(`Seeded ${added} events`);
  process.exit(0);
})().catch(err => { console.error(err.message); process.exit(1); });
