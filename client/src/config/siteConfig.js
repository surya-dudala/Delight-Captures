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

  bookingCategories: [
    'Wedding',
    'Birthday',
    'Engagement',
    'Babies & Kids',
    'Special Occasion',
    'Commercial',
    'Corporate Events',
    'Fashion & Portfolio',
    'Nature',
    'Travel',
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
