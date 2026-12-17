import { carouselMotionTokens } from './motionTokens';

/**
 * Central configuration for Delight Captures.
 * Change `brandName` here to update the hero, footer, and page title everywhere.
 */
const siteConfig = {
  brandName: 'Delight Captures',
  brandLogo: '/media/brand-logo.png',
  tagline: 'Capturing moments that last forever',
  heroBackground: '/media/hero-bg.jpg',
  heroBackgroundVideo: '/media/hero-bg.mp4',
  heroCtaText: 'Book Appointment',

  categoryShowcase: {
    eyebrow: 'Services',
    heading: 'Choose Your Shoot Category',
    subheading: 'Select any photography or film category below to preview pricing and book.',
    priceLimit: {
      min: 0,
      max: 500000,
      step: 10000,
      defaultMin: 0,
      defaultMax: 150000,
    },
    items: [
      {
        id: 'wedding',
        name: 'Wedding',
        description:
          'Full-day traditional and candid coverage capturing rituals, portraits, and family celebrations.',
        notesHint: 'Share wedding date schedule, venues, ceremony timings, and candid/traditional preferences.',
      },
      {
        id: 'baby-kids',
        name: 'Baby Shoot & Kids',
        description:
          'Gentle milestone, newborn, and playful birthday portraits crafted with comfort and warmth.',
        notesHint: 'Mention child’s age, preferred indoor/outdoor setup, props, or theme ideas.',
      },
      {
        id: 'pre-wedding',
        name: 'Pre-Wedding',
        description:
          'Scenic storytelling sessions tailored to couples at heritage, beach, studio, or destination spots.',
        notesHint: 'Include preferred destinations, outfit changes, or conceptual shoot references.',
      },
      {
        id: 'events',
        name: 'Events & Celebrations',
        description:
          'Dynamic event coverage for anniversaries, naming ceremonies, birthdays, and private gatherings.',
        notesHint: 'Tell us the occasion type, guest count, start-to-end hours, and venue details.',
      },
      {
        id: 'corporate',
        name: 'Corporate & Business',
        description:
          'Executive headshots, conferences, office lifestyle, and brand storytelling photography.',
        notesHint: 'Share company event size, deliverable deadline, and branding guidelines.',
      },
      {
        id: 'cinematography',
        name: 'Cinematography & Video',
        description:
          '4K cinema-grade highlight reels, multi-cam films, and atmospheric color-graded storytelling.',
        notesHint: 'Mention film duration preference, multi-cam needs, audio recording, or reel edits.',
      },
      {
        id: 'interior',
        name: 'Interior Shoot',
        description:
          'Clean architectural lighting and balanced compositions showcasing styled residential or retail spaces.',
        notesHint: 'Note number of rooms/spaces, lighting preference (daylight/twilight), and usage.',
      },
      {
        id: 'personal',
        name: 'Personal Photography',
        description:
          'Natural studio and outdoor portraits designed for personal portfolios, LinkedIn, or keepsakes.',
        notesHint: 'Mention preferred portrait vibe, wardrobe count, or outdoor vs studio setting.',
      },
      {
        id: 'automotive',
        name: 'Car & Automotive',
        description:
          'Rolling shots, static dramatic lighting, and crisp interior/exterior detail frames for vehicles.',
        notesHint: 'Share vehicle model, rolling/static preference, and open road or studio spot.',
      },
      {
        id: 'festival',
        name: 'Festival & Cultural',
        description:
          'Vibrant cultural performances, Poojas, community celebrations, and expressive documentary coverage.',
        notesHint: 'Include festival program timings, lighting conditions, and stage/ritual highlights.',
      },
      {
        id: 'real-estate',
        name: 'Real Estate & Architecture',
        description:
          'Wide-angle property showcases, walkthrough stills, and exterior twilight photography for listings.',
        notesHint: 'Specify property type, total square footage/units, and handover timeline.',
      },
      {
        id: 'drone',
        name: 'Drone & Aerial',
        description:
          'Stabilized aerial 4K video and panoramic top-down photography for venues, events, and landscapes.',
        notesHint: 'Share outdoor location coordinates, flight permission notes, and key aerial angles.',
      },
      {
        id: 'pets',
        name: 'Pets & Animals',
        description:
          'Expressive outdoor and cozy home sessions capturing your pet’s personality safely and patiently.',
        notesHint: 'Tell us your pet’s breed, comfort level with flashes, and favorite outdoor park or home setup.',
      },
      {
        id: 'engagement',
        name: 'Engagement',
        description:
          'Intimate ring ceremony portraits, couple chemistry frames, and family celebration coverage.',
        notesHint: 'Share engagement hall timings, couple portrait time slots, and decor highlights.',
      },
      {
        id: 'maternity',
        name: 'Maternity & New Family',
        description:
          'Soft, timeless portraits celebrating expectant mothers, partners, and growing families.',
        notesHint: 'Mention weeks along, partner/sibling inclusion, and studio vs outdoor preference.',
      },
      {
        id: 'couple',
        name: 'Couple Things',
        description:
          'Relaxed golden-hour couple sessions, anniversary keepsakes, and natural lifestyle storytelling.',
        notesHint: 'Include preferred mood (candid, romantic, editorial) and favorite scenic spots.',
      },
      {
        id: 'food',
        name: 'Food & Restaurant',
        description:
          'Mouth-watering menu flatlays, chef-in-action shots, and restaurant ambience for digital menus.',
        notesHint: 'List number of dishes, beverage shots, menu/Zomato/Swiggy usage, and kitchen timing.',
      },
      {
        id: 'fashion',
        name: 'Fashion & Beauty',
        description:
          'Editorial lookbooks, high-detail beauty closeups, and controlled studio lighting for brands & talent.',
        notesHint: 'Mention number of looks, studio backdrop choices, MUA/styling availability, and moodboard.',
      },
      {
        id: 'social-media',
        name: 'Social Media Content',
        description:
          'Vertical Reels-first video production, trending transitions, and cohesive Instagram feed visuals.',
        notesHint: 'Note target reels/photos count, vertical 9:16 format needs, and brand campaign goals.',
      },
    ],
  },

  bookingCategories: [
    'Wedding',
    'Baby Shoot & Kids',
    'Pre-Wedding',
    'Events & Celebrations',
    'Corporate & Business',
    'Cinematography & Video',
    'Interior Shoot',
    'Personal Photography',
    'Car & Automotive',
    'Festival & Cultural',
    'Real Estate & Architecture',
    'Drone & Aerial',
    'Pets & Animals',
    'Engagement',
    'Maternity & New Family',
    'Couple Things',
    'Food & Restaurant',
    'Fashion & Beauty',
    'Social Media Content',
  ],

  contact: {
    phone: '+1 (555) 234-8910',
    email: 'hello@delightcaptures.com',
    address: 'Delight Captures Studio',
    hours: 'Tue – Sun · 9:00 AM – 7:00 PM',
    googleMapsUrl:
      'https://www.google.com/maps/place/Delight+captures/@16.5761797,82.0094637,17z/data=!3m1!4b1!4m6!3m5!1s0x3a37ef006dbd384d:0xc08c8da7bcda1f43!8m2!3d16.5761797!4d82.0094637!16s%2Fg%2F11xzwk7l88?entry=ttu&g_ep=EgoyMDI2MTIxMy4wIKXMDSoASAFQAw%3D%3D',
    mapCenter: {
      lat: 16.5761797,
      lng: 82.0094637,
      zoom: 17,
    },
  },

  socials: [
    {
      name: 'Instagram',
      url: 'https://www.instagram.com/delight_captures_/',
      handle: '@delight_captures_',
    },
    {
      name: 'Facebook',
      url: 'https://facebook.com',
      handle: 'Delight Captures Studio',
    },
    {
      name: 'YouTube',
      url: 'https://youtube.com',
      handle: 'Delight Captures Films',
    },
    {
      name: 'Pinterest',
      url: 'https://pinterest.com',
      handle: 'delightcaptures',
    },
  ],

  gallery: {
    carouselTokens: carouselMotionTokens,
    videos: [
      {
        id: 'reel-1',
        type: 'video',
        src: '/media/reel-1.mp4',
        title: 'Autumn Vows Highlight',
        category: 'Wedding Film',
      },
      {
        id: 'reel-2',
        type: 'video',
        src: '/media/reel-2.mp4',
        title: 'Meadow Session Reel',
        category: 'Lifestyle Film',
      },
    ],
    moreOnInstagram: {
      buttonLabel: 'View More on Instagram',
      url: 'https://www.instagram.com/delight_captures_/',
    },
  },
};

export default siteConfig;
