/* =====================================================================
   WEDDING SETTINGS — edit this file only.
   Every name, date, place, photo, RSVP option and seat lives here.
   Save, then refresh the page to see your changes.
   ===================================================================== */
window.WEDDING = {
  couple: {
    first: 'James',                 // shown first everywhere
    second: 'Sophia',
    firstFull: 'James Bennett',
    secondFull: 'Sophia Grace Carter',
    initials: 'J & S',
    hashtag: '#JamesAndSophiaSayIDo',
  },

  // Ceremony start, with your time zone offset (-04:00 = New York in summer, -07:00 = Los Angeles in summer, +08:00 = Manila …)
  date: '2027-06-12T15:00:00-04:00',
  dateText: 'Saturday, June 12, 2027',
  dateShort: '06 · 12 · 2027',
  timeText: '3:00 in the afternoon',
  durationHours: 7,                  // used for the calendar invite

  // Your logo and the looping intro video (replace the files in /assets or point to new ones)
  // Your monogram. Leave this empty ('') and it is drawn from couple.initials
  // in this design's fonts, so it always matches your names.
  // Or use your own transparent PNG: monogram: 'assets/my-monogram.png',
  monogram: '',
  monogramStyle: { color: '#a98445', ring: true },
  introVideo: 'assets/silk.mp4',   // a soft silk loop; your names are written over it (film.showNames)
  introPoster: 'assets/silk-poster.jpg',
  film: { showNames: true },               // set false if your own video already shows your names
  introBackdrop: 'assets/silk.mp4',          // soft silk loop behind the envelope
  heroPhoto: 'assets/embrace.jpg',
  featurePhoto: 'assets/looking-at-each-other.jpg',
  rsvpPhoto: 'assets/hands-and-bouquet.jpg',

  // Leave siteUrl empty while testing. Once your site is online, put its address here
  // so every printed QR code points to the right place, e.g. 'https://jamesandsophia.com/'
  siteUrl: '',

  invitation: {
    showIntro: true,                 // false hides the envelope opening
    eyebrow: 'Together with their families',
    line1: 'request the honor of your presence',
    line2: 'as they celebrate their marriage',
    openLabel: 'Open your invitation',
    enterLabel: 'Enter',
    dearLabel: 'Dear',               // "Dear Olivia" appears when the link has ?guest=Olivia
  },

  welcome: {
    title: 'The beginning of forever',
    text: 'We are so grateful for the people who have shaped our story, and we would love for you to be there as we begin our next chapter together.',
  },

  venue: {
    ceremony: {
      label: 'Ceremony',
      name: 'St. Philip\'s Church',
      time: '3:00 PM',
      address: '142 Church Street, Charleston, SC',
      mapUrl: 'https://maps.google.com/?q=142+Church+Street+Charleston+SC',
    },
    reception: {
      label: 'Reception',
      name: 'The Magnolia Room at Lowndes Grove',
      time: '5:30 PM',
      address: '266 St. Margaret Street, Charleston, SC',
      mapUrl: 'https://maps.google.com/?q=Lowndes+Grove+Charleston+SC',
    },
  },

  schedule: [
    { time: '2:30 PM', title: 'Guest arrival', note: 'Welcome drinks in the courtyard' },
    { time: '3:00 PM', title: 'Ceremony', note: 'Please be seated by 2:50' },
    { time: '4:00 PM', title: 'Photos & cocktails', note: 'Garden terrace' },
    { time: '5:30 PM', title: 'Reception & dinner', note: 'The Glasshouse' },
    { time: '7:30 PM', title: 'First dance', note: 'Then the dance floor is yours' },
    { time: '10:00 PM', title: 'Send-off', note: 'Sparklers at the main door' },
  ],

  story: [
    { when: '2019', title: 'First hello', text: 'A borrowed umbrella on a rainy afternoon, and a conversation that never really ended.' },
    { when: '2022', title: 'Home together', text: 'Two bookshelves, one very opinionated cat, and the best Sunday breakfasts.' },
    { when: '2026', title: 'The question', text: 'At sunset, by the lake where it all began. She said yes before he finished asking.' },
  ],

  dressCode: {
    title: 'Formal attire',
    text: 'We would love to see you in our wedding colors. Please avoid white and ivory.',
    palette: [
      { name: 'Champagne', hex: '#D8C3A0' },
      { name: 'Antique gold', hex: '#B8955A' },
      { name: 'Taupe', hex: '#9B8B7A' },
      { name: 'Warm ivory', hex: '#F4EEE3' },
      { name: 'Espresso', hex: '#4A3B30' },
    ],
  },

  gifts: 'Your presence is the greatest gift. If you wish to honor us further, a contribution toward our first home would be warmly appreciated.',

  people: [
    { group: 'Parents of the groom', names: ['Robert Bennett', 'Linda Bennett'] },
    { group: 'Parents of the bride', names: ['Richard Carter', 'Susan Carter'] },
    { group: 'Best man & maid of honor', names: ['Michael Bennett', 'Olivia Carter'] },
    { group: 'Honored guests', names: ['Thomas & Karen Mitchell', 'David & Laura Hayes', 'William & Nancy Brooks'] },
  ],

  gallery: [
    { src: 'assets/kiss-and-bouquet.jpg', caption: 'A kiss behind the bouquet', alt: 'The couple kissing behind a white bouquet' },
    { src: 'assets/together.jpg', caption: 'Together, always', alt: 'The couple smiling together' },
    { src: 'assets/hands-and-bouquet.jpg', caption: 'A promise in our hands', alt: 'Two hands holding a white bouquet' },
    { src: 'assets/the-ring.jpg', caption: 'The sweetest surprise', alt: 'The bride showing her ring' },
    { src: 'assets/close-together.jpg', caption: 'Right where we belong', alt: 'The couple standing close with their bouquet' },
    { src: 'assets/showing-the-ring.jpg', caption: 'A moment worth keeping', alt: 'The couple showing the engagement ring' },
  ],

  faq: [
    { q: 'Can I bring a plus one?', a: 'Your invitation shows the number of seats reserved for you. Please let us know in your RSVP.' },
    { q: 'Are children welcome?', a: 'We love your little ones, but our celebration is adults only, except for our flower girls and ring bearer.' },
    { q: 'Is there parking?', a: 'Yes, free parking is available at both the chapel and the reception venue.' },
    { q: 'When should I RSVP by?', a: 'Kindly reply by May 1, 2027 so we can finalize seating.' },
  ],

  /* ---------- RSVP ----------
     provider: 'demo'          → nothing is sent (good for previews)
               'google-sheets' → paste your Apps Script web-app URL as endpoint (see README)
               'formspree'     → paste your Formspree form URL as endpoint
               'email'         → opens the guest's email app addressed to rsvp.email */
  rsvp: {
    provider: 'demo',
    endpoint: '',
    email: 'rsvp@example.com',
    deadline: 'Kindly reply by May 1, 2027',
    maxGuests: 4,
    mealOptions: ['Beef tenderloin', 'Herb-roasted chicken', 'Grilled sea bass', 'Vegetarian risotto'],
    thanksYes: 'Thank you! Your seat is waiting, and we can’t wait to celebrate with you.',
    thanksNo: 'Thank you for letting us know. You will be dearly missed.',
  },

  // REGISTRY — leave items empty ([]) to hide the whole section.
  registry: {
    intro: 'Having you with us is the greatest gift. If you would like to give something more, we are registered here.',
    items: [
      { name: 'Zola', note: 'Our main registry, for the home we are building together.', url: 'https://www.zola.com/' },
      { name: 'Amazon', note: 'A few everyday favorites.', url: 'https://www.amazon.com/wedding' },
      { name: 'Honeymoon fund', label: 'Experiences', note: 'Help us toward a week on the Amalfi Coast.', url: '' },
    ],
  },

  // TRAVEL & STAY — leave hotels and tips empty ([]) to hide the whole section.
  stay: {
    intro: 'We have set aside rooms close to the venue for our guests.',
    hotels: [
      { name: 'The Harbor View Inn', label: 'Room block', address: '5 minutes from the reception', note: 'Mention the Bennett–Carter wedding for our group rate. Book by May 1, 2027.', url: '' },
      { name: 'The Ridge Inn', label: 'Also nearby', address: '10 minutes from the chapel', note: 'A cozy option with free parking and breakfast.', url: '' },
    ],
    tips: [
      { q: 'Nearest airport', a: 'Fly into the closest major airport and allow about 90 minutes to drive to the venue.' },
      { q: 'Parking', a: 'Free parking is available at both the chapel and the reception.' },
      { q: 'Getting between venues', a: 'A shuttle will run from the chapel to the reception after the ceremony.' },
    ],
  },
  /* ---------- QR seating ----------
     Guests scan the QR code at the entrance (or on their place card) and type their name.
     Personal QR codes link to ?guest=Name#seating and show the table straight away.
     Print all codes from qr-kit.html. */
  seating: {
    intro: 'Scan the code at the entrance or type your name to find your table.',
    foundText: 'Welcome,',
    tables: [
      { table: '1', name: 'Family of the groom', guests: ['Robert Bennett', 'Linda Bennett', 'Michael Bennett', 'Emily Bennett', 'Daniel Bennett', 'Abigail Bennett'] },
      { table: '2', name: 'Family of the bride', guests: ['Richard Carter', 'Susan Carter', 'Olivia Carter', 'Ethan Carter', 'Claire Carter', 'Noah Carter'] },
      { table: '3', name: 'Honored guests', guests: ['Thomas Mitchell', 'Karen Mitchell', 'David Hayes', 'Laura Hayes', 'William Brooks', 'Nancy Brooks'] },
      { table: '4', name: 'University friends', guests: ['Tyler Morgan', 'Hannah Foster', 'Ryan Cooper', 'Madison Reed', 'Lauren Price', 'Brandon Hughes'] },
      { table: '5', name: 'Work family', guests: ['Jessica Turner', 'Kevin Parker', 'Megan Ward', 'Joshua Collins', 'Ashley Gray', 'Justin Rogers'] },
      { table: '6', name: 'Childhood friends', guests: ['Chloe Sanders', 'Nathan Ross', 'Taylor Jenkins', 'Caleb Russell', 'Sam Murphy', 'Molly Sullivan'] },
    ],
  },

  walkingCouple: {
    show: true,
    days: 365,            // the couple start walking toward each other this many days before the wedding
    caption: 'Every day brings us one step closer',
  },

  labels: {
    days: 'Days', hours: 'Hours', minutes: 'Minutes', seconds: 'Seconds',
    table: 'Table', seats: 'guests', sharing: 'Sharing your table',
    directions: 'Get directions', sending: 'Sending…',
  },

  footer: 'Made with love',
};

