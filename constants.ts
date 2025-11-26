import type { RoomDetail, GalleryImage, RewardTier } from './types';
import { GiftIcon, StarIcon, AwardIcon } from './components/icons';

export const ROOM_DETAILS: RoomDetail[] = [
  { 
    id: 'standard', 
    name: 'Standard Double Room',
    description: 'Our Standard Double Room offers a perfect blend of comfort and style. Featuring a plush queen-sized bed with custom Avalon bedding, it provides a serene retreat for solo travelers or couples. The room is elegantly furnished with a reading desk, a dressing mirror, and a modern en-suite bathroom stocked with premium toiletries. Enjoy complimentary high-speed Wi-Fi and a satellite TV for your entertainment.',
    amenities: ['Queen-Sized Bed', 'En-suite Bathroom', 'High-Speed Wi-Fi', 'Satellite TV', 'Reading Desk', 'Air Conditioning', 'Premium Toiletries'],
    gallery: [
      { id: 1, src: 'https://picsum.photos/seed/std1/800/600', alt: 'Cozy Standard Double Room' },
      { id: 2, src: 'https://picsum.photos/seed/std2/600/400', alt: 'Modern bathroom in Standard Room' },
      { id: 3, src: 'https://picsum.photos/seed/std3/600/400', alt: 'Desk area in Standard Room' },
    ]
  },
  { 
    id: 'executive', 
    name: 'Executive Suite',
    description: 'Designed for the discerning business traveler, the Executive Suite offers an expansive space with distinct living and sleeping areas. The suite features a king-sized bed, a comfortable sofa, and a large work desk. A private balcony provides stunning views of the city. Guests enjoy exclusive access to our executive lounge and personalized services to ensure a productive and relaxing stay.',
    amenities: ['King-Sized Bed', 'Separate Living Area', 'Private Balcony', 'Work Desk', 'Minibar', 'Nespresso Machine', 'Walk-in Shower'],
    gallery: [
      { id: 1, src: 'https://picsum.photos/seed/exec1/800/600', alt: 'Spacious Executive Suite living area' },
      // FIX: Added a missing opening quote to the `src` property string to fix the syntax error.
      { id: 2, src: 'https://picsum.photos/seed/exec2/600/400', alt: 'King bed in Executive Suite' },
      { id: 3, src: 'https://picsum.photos/seed/exec3/600/400', alt: 'View from the Executive Suite balcony' },
    ]
  },
  { 
    id: 'royal', 
    name: 'Royal Suite',
    description: 'Experience true opulence in our Royal Suite. This magnificent suite boasts a grand bedroom with a four-poster king-sized bed, a separate dining area for six, and a lavish living room. The marble-clad bathroom features a deep soaking tub and a separate rain shower. With panoramic views and impeccable decor, the Royal Suite is the epitome of luxury.',
    amenities: ['Four-Poster King Bed', 'Living & Dining Areas', 'Panoramic Views', 'Soaking Tub & Rain Shower', 'Butler Service available', 'Walk-in Closet'],
    gallery: [
      { id: 1, src: 'https://picsum.photos/seed/royal1/800/600', alt: 'Luxurious living room of the Royal Suite' },
      { id: 2, src: 'https://picsum.photos/seed/royal2/600/400', alt: 'Elegant dining area in the Royal Suite' },
      { id: 3, src: 'https://picsum.photos/seed/royal3/600/400', alt: 'Grand bedroom of the Royal Suite' },
    ]
  },
  {
    id: 'chairman',
    name: 'Chairman Suite',
    description: 'The pinnacle of luxury at The Avalon, the Chairman Suite is an exquisite sanctuary of comfort and elegance. It features a master bedroom with an adjoining private lounge, a spacious living room, a formal dining area, and a private kitchenette. Breathtaking views and state-of-the-art technology are complemented by our most attentive, personalized service.',
    amenities: ['Master Bedroom with Lounge', 'Private Kitchenette', 'Formal Dining Area', 'State-of-the-art Entertainment', '24/7 Butler Service', 'Jacuzzi Bathtub'],
    gallery: [
      { id: 1, src: 'https://picsum.photos/seed/chair1/800/600', alt: 'Expansive Chairman Suite' },
      { id: 2, src: 'https://picsum.photos/seed/chair2/600/400', alt: 'Chairman Suite bedroom' },
      { id: 3, src: 'https://picsum.photos/seed/chair3/600/400', alt: 'Private lounge in Chairman Suite' },
    ]
  },
  {
    id: '2bed',
    name: 'Two Bedroom Suites & Chalet',
    description: 'Ideal for families or small groups, our Two Bedroom Chalet provides a home-away-from-home experience. It includes two separate bedrooms, a comfortable living area, and a fully equipped built-in kitchen. Enjoy the privacy and convenience of a self-contained residence combined with the full services and amenities of The Avalon Hotel.',
    amenities: ['Two Separate Bedrooms', 'Living Room', 'Built-in Kitchen', 'Dining Nook', 'Multiple Bathrooms', 'Family-Friendly'],
    gallery: [
      { id: 1, src: 'https://picsum.photos/seed/2bed1/800/600', alt: 'Living area of Two Bedroom Chalet' },
      { id: 2, src: 'https://picsum.photos/seed/2bed2/600/400', alt: 'Master bedroom in the chalet' },
      { id: 3, src: 'https://picsum.photos/seed/2bed3/600/400', alt: 'Kitchen in the Two Bedroom Chalet' },
    ]
  },
];

export const GALLERY_IMAGES: GalleryImage[] = [
  { id: 1, src: 'https://picsum.photos/seed/hotel1/800/600', alt: 'Elegant hotel lobby' },
  { id: 2, src: 'https://picsum.photos/seed/hotel2/800/600', alt: 'Luxurious hotel suite bedroom' },
  { id: 3, src: 'https://picsum.photos/seed/hotel3/800/600', alt: 'Fine dining restaurant setup' },
  { id: 4, src: 'https://picsum.photos/seed/hotel7/800/600', alt: 'Modern hotel exterior view' },
  { id: 5, src: 'https://picsum.photos/seed/hotel8/800/600', alt: 'Relaxing hotel bar area' },
  { id: 6, src: 'https://picsum.photos/seed/hotel9/800/600', alt: 'Spacious event hall for conferences' },
];

export const REWARD_TIERS: RewardTier[] = [
    { name: 'Bronze Member', minPoints: 0, benefits: ['Exclusive member offers', 'Early access to sales'], icon: GiftIcon },
    { name: 'Silver Member', minPoints: 500, benefits: ['All Bronze benefits', 'Complimentary breakfast for one', 'Priority check-in'], icon: StarIcon },
    { name: 'Gold Member', minPoints: 1500, benefits: ['All Silver benefits', 'Complimentary room upgrade (subject to availability)', 'Late check-out until 2 PM'], icon: AwardIcon },
];

export const CONTACT_INFO = {
  address: 'Salaudeen Adetoyi Avenue, Near Federal Polytechnic, Offa, Kwara State, Nigeria',
  phone: '+234 123 456 7890',
  email: 'reservations@theavalonhotel.com',
};