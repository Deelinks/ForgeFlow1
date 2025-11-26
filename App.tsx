import React, { useState, useEffect } from 'react';
import Section from './components/Section';
import BookingConfirmationModal from './components/BookingConfirmationModal';
import RoomDetailPage from './components/RoomDetailPage';
import { ROOM_DETAILS, GALLERY_IMAGES, CONTACT_INFO, REWARD_TIERS } from './constants';
import type { RoomDetail, LoyaltyUser, BookingRecord } from './types';
import { CalendarIcon, UsersIcon, BedDoubleIcon, CheckIcon, MapPinIcon, PhoneIcon, MailIcon, UserIcon, GiftIcon } from './components/icons';

// --- LOYALTY PROGRAM HELPERS ---
const LOYALTY_STORAGE_KEY = 'avalon_loyalty_users';

const getLoyaltyUsers = (): Record<string, LoyaltyUser> => {
  try {
    const users = localStorage.getItem(LOYALTY_STORAGE_KEY);
    return users ? JSON.parse(users) : {};
  } catch (error) {
    console.error("Failed to parse loyalty users from localStorage", error);
    return {};
  }
};

const updateLoyaltyUser = (email: string, fullName: string, bookingRecord: BookingRecord) => {
  const users = getLoyaltyUsers();
  const lowercasedEmail = email.toLowerCase();
  const existingUser = users[lowercasedEmail];
  if (existingUser) {
    existingUser.points += bookingRecord.pointsEarned;
    existingUser.fullName = fullName; // Update name if it has changed
    existingUser.bookingHistory.unshift(bookingRecord); // Add to beginning of history
  } else {
    users[lowercasedEmail] = { 
        fullName, 
        points: bookingRecord.pointsEarned,
        bookingHistory: [bookingRecord]
    };
  }
  localStorage.setItem(LOYALTY_STORAGE_KEY, JSON.stringify(users));
};
// --- END LOYALTY HELPERS ---

// Header Component
const Header: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    if (window.location.hash) {
        window.location.hash = '';
    }
    setTimeout(() => {
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
            targetElement.scrollIntoView({ behavior: 'smooth' });
        }
    }, 100);
  };

  const navLinks = ['About', 'Dining', 'Facilities', 'Gallery', 'Loyalty', 'Contact'];

  return (
    <header className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${scrolled ? 'bg-dark shadow-lg' : 'bg-transparent'} no-print`}>
      <div className="container mx-auto px-6 md:px-8 flex justify-between items-center py-4">
        <a href="#" onClick={(e) => { e.preventDefault(); window.location.hash = ''; }} className="text-2xl font-serif font-bold text-gold tracking-wider">
          The Avalon
        </a>
        <nav className="hidden md:flex space-x-8">
          {navLinks.map(link => (
            <a key={link} href={`#${link.toLowerCase()}`} onClick={(e) => handleNavClick(e, link.toLowerCase())} className="text-white hover:text-gold transition-colors duration-300 font-medium">
              {link}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
};

// Define Booking Flow types
interface InitialBookingDetails {
  checkIn: string;
  checkOut: string;
  roomType: string;
  guests: string;
}

interface PersonalDetails {
  fullName: string;
  email: string;
  phone: string;
  joinLoyalty: boolean;
}

// Hero Section Component
interface HeroProps {
  onProceed: (details: InitialBookingDetails) => void;
  preselectedRoomId?: string | null;
  onPreselectionUsed?: () => void;
}
const Hero: React.FC<HeroProps> = ({ onProceed, preselectedRoomId, onPreselectionUsed }) => {
  const getTodayString = () => new Date().toISOString().split('T')[0];
  
  const [selection, setSelection] = useState<InitialBookingDetails>({
    checkIn: getTodayString(),
    checkOut: '',
    roomType: ROOM_DETAILS[0].id,
    guests: '2',
  });

  useEffect(() => {
    if (preselectedRoomId && onPreselectionUsed) {
        setSelection(prev => ({ ...prev, roomType: preselectedRoomId }));
        onPreselectionUsed();
    }
  }, [preselectedRoomId, onPreselectionUsed]);

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setSelection(prev => {
      const newSelection = { ...prev, [name]: value };

      // If check-in date changes, adjust check-out date if it becomes invalid
      if (name === 'checkIn') {
        const newCheckInDate = new Date(value);
        const currentCheckOutDate = newSelection.checkOut ? new Date(newSelection.checkOut) : null;

        if (!currentCheckOutDate || currentCheckOutDate <= newCheckInDate) {
          const nextDay = new Date(newCheckInDate.getTime() + 86400000);
          newSelection.checkOut = nextDay.toISOString().split('T')[0];
        }
      }
      return newSelection;
    });

    // Clear error for the current field, and for checkOut if checkIn is what changed
    if (errors[name] || (name === 'checkIn' && errors.checkOut)) {
        setErrors(prev => {
            const newErrors = {...prev};
            delete newErrors[name];
            if (name === 'checkIn') {
                delete newErrors.checkOut;
            }
            return newErrors;
        });
    }
  };


  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};
    if (!selection.checkIn) newErrors.checkIn = 'Required';
    if (!selection.checkOut) newErrors.checkOut = 'Required';
    if (selection.checkIn && selection.checkOut && new Date(selection.checkOut) <= new Date(selection.checkIn)) {
      newErrors.checkOut = 'Must be after check-in';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onProceed(selection);
    }
  };

  const today = getTodayString();
  const minCheckOutDate = selection.checkIn 
    ? new Date(new Date(selection.checkIn).getTime() + 86400000).toISOString().split('T')[0] 
    : today;

  return (
    <section id="hero" className="h-screen min-h-[800px] flex items-center justify-center relative bg-cover bg-center bg-fixed" style={{ backgroundImage: "url('https://picsum.photos/seed/luxuryhotel/1920/1080')" }}>
      <div className="absolute inset-0 bg-black bg-opacity-60"></div>
      <div className="relative z-10 text-center text-white px-4 w-full max-w-5xl">
        <h1 className="text-5xl md:text-7xl font-serif font-bold mb-4 animate-fade-in-down">The Avalon Hotel</h1>
        <p className="text-xl md:text-2xl font-light mb-8 animate-fade-in-up">Experience Unparalleled Luxury & Tranquility</p>

        <div className="bg-black bg-opacity-70 p-6 md:p-8 rounded-lg shadow-2xl backdrop-blur-sm border border-gold/20">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
              <div className="flex flex-col items-start">
                <label htmlFor="checkIn" className="text-sm font-semibold text-gold mb-2 ml-1">Check-In</label>
                <div className="relative w-full">
                  <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input type="date" id="checkIn" name="checkIn" min={today} value={selection.checkIn} onChange={handleInputChange} className={`bg-dark-light border ${errors.checkIn ? 'border-red-500' : 'border-gold/30'} text-white rounded-md w-full py-2.5 pl-10 pr-3 focus:outline-none focus:ring-2 focus:ring-gold transition-all duration-300 hover:scale-[1.02] hover:ring-2 hover:ring-gold/50`} />
                </div>
                {errors.checkIn && <p className="text-red-400 text-xs mt-1 ml-1">{errors.checkIn}</p>}
              </div>
               <div className="flex flex-col items-start">
                <label htmlFor="checkOut" className="text-sm font-semibold text-gold mb-2 ml-1">Check-Out</label>
                <div className="relative w-full">
                  <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input type="date" id="checkOut" name="checkOut" min={minCheckOutDate} value={selection.checkOut} onChange={handleInputChange} className={`bg-dark-light border ${errors.checkOut ? 'border-red-500' : 'border-gold/30'} text-white rounded-md w-full py-2.5 pl-10 pr-3 focus:outline-none focus:ring-2 focus:ring-gold transition-all duration-300 hover:scale-[1.02] hover:ring-2 hover:ring-gold/50`} />
                </div>
                {errors.checkOut && <p className="text-red-400 text-xs mt-1 ml-1">{errors.checkOut}</p>}
              </div>
               <div className="flex flex-col items-start lg:col-span-2">
                <label htmlFor="roomType" className="text-sm font-semibold text-gold mb-2 ml-1">Room Type</label>
                <div className="relative w-full">
                  <BedDoubleIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <select id="roomType" name="roomType" value={selection.roomType} onChange={handleInputChange} className="bg-dark-light border border-gold/30 text-white rounded-md w-full py-2.5 pl-10 pr-3 appearance-none focus:outline-none focus:ring-2 focus:ring-gold transition-all duration-300 hover:scale-[1.02] hover:ring-2 hover:ring-gold/50">
                    {ROOM_DETAILS.map((room: RoomDetail) => ( <option key={room.id} value={room.id}>{room.name}</option>))}
                  </select>
                </div>
              </div>
               <div className="flex flex-col items-start">
                <label htmlFor="guests" className="text-sm font-semibold text-gold mb-2 ml-1">Guests</label>
                <div className="relative w-full">
                  <UsersIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input type="number" id="guests" name="guests" min="1" max="10" value={selection.guests} onChange={handleInputChange} className="bg-dark-light border border-gold/30 text-white rounded-md w-full py-2.5 pl-10 pr-3 focus:outline-none focus:ring-2 focus:ring-gold transition-all duration-300 hover:scale-[1.02] hover:ring-2 hover:ring-gold/50" />
                </div>
              </div>
            <button type="submit" className="bg-gold text-black font-bold py-3 px-6 rounded-md hover:bg-gold-light transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-gold/50 w-full md:col-span-2 lg:col-span-5 !mt-4">Book Now</button>
          </form>
        </div>
      </div>
      <style>{`
        @keyframes fade-in-down { 0% { opacity: 0; transform: translateY(-20px); } 100% { opacity: 1; transform: translateY(0); } }
        @keyframes fade-in-up { 0% { opacity: 0; transform: translateY(20px); } 100% { opacity: 1; transform: translateY(0); } }
        .animate-fade-in-down { animation: fade-in-down 1s ease-out forwards; }
        .animate-fade-in-up { animation: fade-in-up 1s ease-out 0.5s forwards; }
      `}</style>
    </section>
  );
};

// Booking Page Component
interface BookingPageProps {
  selection: InitialBookingDetails;
  onConfirm: (details: PersonalDetails) => void;
  onCancel: () => void;
}
const BookingPage: React.FC<BookingPageProps> = ({ selection, onConfirm, onCancel }) => {
  const [personalDetails, setPersonalDetails] = useState({ fullName: '', email: '', phone: '' });
  const [joinLoyalty, setJoinLoyalty] = useState(true);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPersonalDetails(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};
    if (!personalDetails.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!personalDetails.email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personalDetails.email)) newErrors.email = 'Please enter a valid email';
    if (!personalDetails.phone.trim()) newErrors.phone = 'Phone number is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) onConfirm({ ...personalDetails, joinLoyalty });
  };
  
  const roomName = ROOM_DETAILS.find(r => r.id === selection.roomType)?.name || 'N/A';
  const formatDate = (dateStr: string) => new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <div className="bg-dark min-h-screen py-24 px-4 sm:px-6 lg:px-8 flex items-center justify-center no-print">
      <div className="max-w-4xl w-full space-y-8 animate-fade-in-up">
        <div>
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-gold text-center">Complete Your Reservation</h1>
          <p className="mt-4 text-center text-lg text-gray-300">You're one step away from booking your stay at The Avalon.</p>
        </div>
        <div className="bg-dark-light rounded-lg shadow-2xl p-8 border border-gold/20 grid md:grid-cols-2 gap-x-12 gap-y-8">
          <div className="space-y-6">
            <h2 className="text-2xl font-serif text-gold border-b border-gold/20 pb-2">Your Selection</h2>
            <div className="space-y-4 text-gray-300 text-lg">
              <p className="flex items-center"><CalendarIcon className="w-5 h-5 mr-3 text-gold" /><span><strong>Check-In:</strong> {formatDate(selection.checkIn)}</span></p>
              <p className="flex items-center"><CalendarIcon className="w-5 h-5 mr-3 text-gold" /><span><strong>Check-Out:</strong> {formatDate(selection.checkOut)}</span></p>
              <p className="flex items-center"><BedDoubleIcon className="w-5 h-5 mr-3 text-gold" /><span><strong>Room:</strong> {roomName}</span></p>
              <p className="flex items-center"><UsersIcon className="w-5 h-5 mr-3 text-gold" /><span><strong>Guests:</strong> {selection.guests}</span></p>
            </div>
            <div className="bg-dark p-4 rounded-lg border border-gold/30 mt-6"><p className="font-bold text-xl text-white text-center">Payment is on arrival.</p></div>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            <h2 className="text-2xl font-serif text-gold border-b border-gold/20 pb-2">Guest Details</h2>
            <div>
              <label htmlFor="fullName" className="text-sm font-semibold text-gold mb-2 ml-1 block">Full Name</label>
              <div className="relative"><UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" /><input type="text" id="fullName" name="fullName" placeholder="John Doe" value={personalDetails.fullName} onChange={handleInputChange} className={`bg-dark border ${errors.fullName ? 'border-red-500' : 'border-gold/30'} text-white rounded-md w-full py-2.5 pl-10 pr-3 focus:outline-none focus:ring-2 focus:ring-gold`} /></div>
              {errors.fullName && <p className="text-red-400 text-xs mt-1 ml-1">{errors.fullName}</p>}
            </div>
            <div>
              <label htmlFor="email" className="text-sm font-semibold text-gold mb-2 ml-1 block">Email Address</label>
              <div className="relative"><MailIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" /><input type="email" id="email" name="email" placeholder="john.doe@email.com" value={personalDetails.email} onChange={handleInputChange} className={`bg-dark border ${errors.email ? 'border-red-500' : 'border-gold/30'} text-white rounded-md w-full py-2.5 pl-10 pr-3 focus:outline-none focus:ring-2 focus:ring-gold`} /></div>
              {errors.email && <p className="text-red-400 text-xs mt-1 ml-1">{errors.email}</p>}
            </div>
            <div>
              <label htmlFor="phone" className="text-sm font-semibold text-gold mb-2 ml-1 block">Phone Number</label>
              <div className="relative"><PhoneIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" /><input type="tel" id="phone" name="phone" placeholder="+1 234 567 890" value={personalDetails.phone} onChange={handleInputChange} className={`bg-dark border ${errors.phone ? 'border-red-500' : 'border-gold/30'} text-white rounded-md w-full py-2.5 pl-10 pr-3 focus:outline-none focus:ring-2 focus:ring-gold`} /></div>
              {errors.phone && <p className="text-red-400 text-xs mt-1 ml-1">{errors.phone}</p>}
            </div>
            <div className="pt-2">
                <label htmlFor="joinLoyalty" className="flex items-center space-x-3 cursor-pointer"><input type="checkbox" id="joinLoyalty" checked={joinLoyalty} onChange={(e) => setJoinLoyalty(e.target.checked)} className="form-checkbox h-5 w-5 bg-dark border-gold/30 rounded text-gold focus:ring-gold" /><span className="text-gray-300">Sign me up for the Loyalty Program!</span></label>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button type="button" onClick={onCancel} className="w-full bg-dark border border-gray-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-gray-700 transition-all duration-300">Cancel</button>
              <button type="submit" className="w-full bg-gold text-black font-bold py-3 px-6 rounded-lg hover:bg-gold-light transition-all duration-300 transform hover:scale-105">Confirm Reservation</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// Main App Component
interface BookingConfirmation {
  checkIn: string;
  checkOut: string;
  roomTypeName: string;
  guests: string;
  fullName: string;
  joinLoyalty: boolean;
  pointsEarned: number;
  description: string;
  amenities: string[];
}

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState({ page: 'home', roomId: null as string | null });
  const [preselectedRoomId, setPreselectedRoomId] = useState<string | null>(null);

  const [bookingStep, setBookingStep] = useState<'initial' | 'details'>('initial');
  const [bookingSelection, setBookingSelection] = useState<InitialBookingDetails | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bookingConfirmationDetails, setBookingConfirmationDetails] = useState<BookingConfirmation | null>(null);
  
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      const match = hash.match(/^#\/rooms\/(.+)$/);
      if (match && match[1]) {
        const roomId = match[1];
        if (ROOM_DETAILS.some(r => r.id === roomId)) {
          setCurrentView({ page: 'roomDetail', roomId });
          // Smoothly scroll to the top of the page when navigating to a room detail view
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          window.location.hash = ''; // Room not found, redirect to home
        }
      } else {
        setCurrentView({ page: 'home', roomId: null });
      }
    };
    
    window.addEventListener('hashchange', handleHashChange);
    handleHashChange(); // Check hash on initial load
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleProceed = (selection: InitialBookingDetails) => {
    setBookingSelection(selection);
    setBookingStep('details');
  };

  const handleConfirmBooking = (personalDetails: PersonalDetails) => {
    if (!bookingSelection) return;

    const checkInDate = new Date(bookingSelection.checkIn + 'T00:00:00');
    const checkOutDate = new Date(bookingSelection.checkOut + 'T00:00:00');
    const nights = Math.max(0, (checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 3600 * 24));
    const pointsEarned = Math.round(nights * 10); // 10 points per night
    const room = ROOM_DETAILS.find(r => r.id === bookingSelection.roomType);
    
    const roomTypeName = room ? room.name : 'N/A';
    const roomDescription = room ? room.description : '';
    const roomAmenities = room ? room.amenities : [];

    if (personalDetails.joinLoyalty) {
      const bookingRecord: BookingRecord = {
          id: `booking-${Date.now()}`,
          checkIn: bookingSelection.checkIn,
          checkOut: bookingSelection.checkOut,
          roomTypeName: roomTypeName,
          pointsEarned: pointsEarned,
      };
      updateLoyaltyUser(personalDetails.email, personalDetails.fullName, bookingRecord);
    }
    
    setBookingConfirmationDetails({
      ...bookingSelection,
      ...personalDetails,
      roomTypeName: roomTypeName,
      pointsEarned: personalDetails.joinLoyalty ? pointsEarned : 0,
      description: roomDescription,
      amenities: roomAmenities,
    });
    setIsModalOpen(true);
    setBookingStep('initial');
    setBookingSelection(null);
  };
  
  const handleCancel = () => {
    setBookingStep('initial');
    setBookingSelection(null);
  }

  const handleBookRoom = (roomId: string) => {
    setPreselectedRoomId(roomId);
    window.location.hash = '';
    setTimeout(() => {
        const heroElement = document.getElementById('hero');
        if (heroElement) {
            heroElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, 100);
  };

  const amenities = ['Private Balconies', 'Wi-Fi', 'Split AC', 'Satellite TV', 'Reading Desks', 'Toiletries', 'Dressing Mirrors', 'Custom Avalon Bedding', 'En-suite Bathrooms', 'Built-in Kitchens (Chalets)'];
  const facilities = [
    { name: 'Grand Ballroom', capacity: 500, use: 'Weddings, Seminars' },
    { name: 'Executive Boardroom', capacity: 25, use: 'Workshops, Meetings' },
    { name: 'Private Suite', capacity: 12, use: 'Executive Discussions' },
  ];
   const policies = [
    { title: 'Check-in/Check-out', description: 'Check-in is at 12:00 PM. Check-out is at 12:00 PM.' },
    { title: 'Pet Policy', description: 'No pets are allowed on the premises.' },
    { title: 'Payment', description: 'We accept cash and card payments (Visa/MasterCard).' },
    { title: 'Children', description: 'Children stay free when sharing a room with their parents.' },
    { title: 'Cancellation', description: 'Terms vary by room type. Please check your booking confirmation.' },
  ];
  
  const roomForDetail = ROOM_DETAILS.find(r => r.id === currentView.roomId);

  if (bookingStep === 'details' && bookingSelection) {
    return (
        <>
            <BookingPage selection={bookingSelection} onConfirm={handleConfirmBooking} onCancel={handleCancel} />
            <BookingConfirmationModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} bookingDetails={bookingConfirmationDetails} />
        </>
    );
  }
  
  const LoyaltySection = () => {
      const [email, setEmail] = useState('');
      const [status, setStatus] = useState<{ user?: LoyaltyUser; message: string; } | null>(null);

      const handleCheckStatus = (e: React.FormEvent) => {
          e.preventDefault();
          if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
              setStatus({ message: "Please enter a valid email address."});
              return;
          }
          const users = getLoyaltyUsers();
          const user = users[email.toLowerCase()];
          if (user) {
              setStatus({ user, message: `Welcome back, ${user.fullName}!` });
          } else {
              setStatus({ message: "No account found for this email. Sign up during your next booking!" });
          }
      };
      
      const getCurrentTier = (points: number) => {
          let currentTier = REWARD_TIERS[0];
          for (const tier of REWARD_TIERS) {
              if (points >= tier.minPoints) {
                  currentTier = tier;
              }
          }
          return currentTier;
      };

      const formatDate = (dateStr: string) => new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

      return (
          <Section id="loyalty" className="bg-dark-light">
              <div className="text-center max-w-5xl mx-auto">
                  <div className="flex justify-center items-center gap-4 mb-4 group cursor-default">
                    <GiftIcon className="w-12 h-12 text-gold transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:rotate-[-6deg]" />
                    <h2 className="text-4xl font-serif text-gold">Loyalty Program</h2>
                  </div>
                  <p className="mb-8 text-gray-300">Check your points balance or sign up during your next booking to earn exclusive rewards, discounts, and special offers. Earn 10 points for every night you stay with us!</p>
                  <form onSubmit={handleCheckStatus} className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto mb-12">
                      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email to check points" className="flex-grow bg-dark border border-gold/30 text-white rounded-md py-3 px-4 focus:outline-none focus:ring-2 focus:ring-gold" required />
                      <button type="submit" className="bg-gold text-black font-bold py-3 px-8 rounded-md hover:bg-gold-light transition-all duration-300 transform hover:scale-105">Check Status</button>
                  </form>
                  {status && (
                      <div className="bg-dark p-6 rounded-lg border border-gold/20 max-w-4xl mx-auto mb-16 animate-fade-in-up">
                          {status.user ? (
                              <div>
                                  <p className="text-lg text-gray-300 mb-2">{status.message}</p>
                                  <div className="grid md:grid-cols-3 gap-8 items-center text-center">
                                    <div className="md:col-span-1">
                                      <p className="text-5xl font-bold text-gold">{status.user.points}</p>
                                      <p className="text-gray-400">Total Points</p>
                                      <p className="text-xl font-semibold text-gold-light mt-4">{getCurrentTier(status.user.points).name}</p>
                                    </div>
                                    <div className="md:col-span-2 text-left">
                                      <h4 className="text-xl font-serif text-gold mb-3">Booking History</h4>
                                      {status.user.bookingHistory && status.user.bookingHistory.length > 0 ? (
                                        <div className="space-y-3 max-h-60 overflow-y-auto pr-4">
                                          {status.user.bookingHistory.map(booking => (
                                            <div key={booking.id} className="bg-dark-light p-3 rounded-md border border-gray-700 flex justify-between items-center">
                                              <div>
                                                <p className="font-semibold text-white">{booking.roomTypeName}</p>
                                                <p className="text-sm text-gray-400">{formatDate(booking.checkIn)} - {formatDate(booking.checkOut)}</p>
                                              </div>
                                              <p className="font-bold text-gold-light text-lg">+{booking.pointsEarned} pts</p>
                                            </div>
                                          ))}
                                        </div>
                                      ) : (
                                        <p className="text-gray-400">No booking history found.</p>
                                      )}
                                    </div>
                                  </div>
                              </div>
                          ) : (
                              <p className="text-lg text-gray-300">{status.message}</p>
                          )}
                      </div>
                  )}

                  <h3 className="text-3xl font-serif text-gold mb-8">Our Reward Tiers</h3>
                  <div className="grid md:grid-cols-3 gap-8">
                      {REWARD_TIERS.map(tier => {
                          const TierIcon = tier.icon;
                          return (
                              <div key={tier.name} className="bg-dark p-8 rounded-lg border border-gold/20 text-center hover:shadow-gold transition-shadow duration-300 flex flex-col">
                                  <TierIcon className="w-12 h-12 mx-auto text-gold mb-4"/>
                                  <h4 className="text-2xl font-serif text-gold mb-2">{tier.name}</h4>
                                  <p className="font-bold text-lg mb-4">{tier.minPoints.toLocaleString()} Points</p>
                                  <ul className="space-y-2 text-gray-300 text-left flex-grow">
                                    {tier.benefits.map(benefit => (
                                      <li key={benefit} className="flex items-start">
                                        <CheckIcon className="h-5 w-5 text-gold mr-2 mt-1 flex-shrink-0" />
                                        <span>{benefit}</span>
                                      </li>
                                    ))}
                                  </ul>
                              </div>
                          )
                      })}
                  </div>
              </div>
          </Section>
      );
  };
  
  const Footer = () => (
    <footer className="bg-black py-8 no-print">
      <div className="container mx-auto px-6 md:px-8 text-center text-gray-400">
          <p>&copy; {new Date().getFullYear()} The Avalon Hotel. All Rights Reserved.</p>
          <p>Designed with Luxury in Mind.</p>
      </div>
    </footer>
  );


  return (
    <>
      <Header />
        {currentView.page === 'home' && (
          <main className="no-print">
            <Hero 
              onProceed={handleProceed} 
              preselectedRoomId={preselectedRoomId} 
              onPreselectionUsed={() => setPreselectedRoomId(null)}
            />

            <Section id="about">
              <div className="grid md:grid-cols-2 gap-12 items-center">
                <div>
                  <h2 className="text-4xl font-serif text-gold mb-4">About The Avalon Hotel</h2>
                  <p className="mb-6 text-gray-300">The Avalon Hotel is a refined, European-styled 2-Star property offering comfortable and luxurious accommodation in a serene environment. Our commitment to excellence ensures a memorable stay for both leisure and business travelers.</p>
                  <h3 className="text-2xl font-serif text-gold mb-4">Amenities</h3>
                  <ul className="grid grid-cols-2 gap-x-6 gap-y-2 mb-6">
                    {amenities.map(item => (
                      <li key={item} className="flex items-center"><CheckIcon className="h-5 w-5 text-gold mr-2" /> {item}</li>
                    ))}
                  </ul>
                  <h3 className="text-2xl font-serif text-gold mb-4">Room Categories</h3>
                   <div className="text-gray-300 space-x-2">
                    {ROOM_DETAILS.map((room, index) => (
                      <React.Fragment key={room.id}>
                        <a href={`#/rooms/${room.id}`} className="hover:text-gold-light underline transition-colors">
                          {room.name}
                        </a>
                        {index < ROOM_DETAILS.length - 1 && <span className="text-gold">|</span>}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
                <div className="relative h-96 rounded-lg overflow-hidden shadow-2xl">
                    <img src="https://picsum.photos/seed/hotelinterior/600/800" alt="Comfortable Hotel Room" className="w-full h-full object-cover transition-transform duration-500 hover:scale-110" />
                </div>
              </div>
            </Section>
            
            <div className="bg-cover bg-center bg-fixed py-24" style={{ backgroundImage: "url('https://picsum.photos/seed/dining/1920/1080')" }}>
                <Section id="dining" className="bg-black/70 rounded-lg py-12">
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                        <div className="relative h-96 rounded-lg overflow-hidden shadow-2xl">
                            <img src="https://picsum.photos/seed/restaurant/600/800" alt="The Market Place Restaurant" className="w-full h-full object-cover transition-transform duration-500 hover:scale-110" />
                        </div>
                        <div>
                            <h2 className="text-4xl font-serif text-gold mb-4">Dining & Bar</h2>
                            <p className="text-lg font-semibold mb-2">"The Market Place" Restaurant</p>
                            <p className="mb-6 text-gray-300">Indulge your palate at our signature restaurant, serving a delectable array of African, Asian, and Continental cuisines prepared by our expert chefs. Experience a culinary journey that delights the senses.</p>
                            <p className="text-lg font-semibold mb-2">The Bar</p>
                            <p className="text-gray-300">Unwind and socialize at our fully stocked bar. Whether you prefer a classic cocktail, a fine wine, or a refreshing beer, our bar provides the perfect ambiance for relaxation.</p>
                        </div>
                    </div>
                </Section>
            </div>

            <Section id="facilities" className="bg-dark-light">
              <h2 className="text-4xl font-serif text-gold mb-8 text-center">Facilities & Events</h2>
              <p className="text-center max-w-3xl mx-auto mb-12 text-gray-300">From grand celebrations to intimate meetings, our versatile event spaces are equipped to host any occasion. We also offer a range of services to make your stay as convenient as possible.</p>
              <div className="grid md:grid-cols-3 gap-8 mb-12">
                {facilities.map(f => (
                  <div key={f.name} className="bg-dark p-6 rounded-lg border border-gold/20 text-center hover:shadow-gold transition-shadow duration-300">
                    <h3 className="text-2xl font-serif text-gold mb-2">{f.name}</h3>
                    <p className="font-bold text-lg mb-2">{f.capacity} Guests</p>
                    <p className="text-gray-400">{f.use}</p>
                  </div>
                ))}
              </div>
               <h3 className="text-2xl font-serif text-gold mb-4 text-center">Our Services</h3>
               <p className="text-center text-gray-300">Car Rental, Shuttle Service, Extra Beds, Luggage Storage, and 24-Hour Security.</p>
            </Section>
            
            <Section id="gallery">
              <h2 className="text-4xl font-serif text-gold mb-8 text-center">Gallery</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {GALLERY_IMAGES.map((image) => (
                  <div key={image.id} className="group relative overflow-hidden rounded-lg shadow-lg">
                    <img src={image.src} alt={image.alt} className="w-full h-72 object-cover transform transition-transform duration-500 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-500 flex items-center justify-center">
                       <p className="text-white text-lg font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-500">{image.alt}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Section>

            <LoyaltySection />

            <Section id="policies">
                <h2 className="text-4xl font-serif text-gold mb-8 text-center">Hotel Policies</h2>
                <div className="max-w-4xl mx-auto space-y-6">
                    {policies.map(policy => (
                        <div key={policy.title} className="bg-dark p-6 rounded-lg border border-gold/20">
                            <h3 className="text-xl font-bold text-gold mb-2">{policy.title}</h3>
                            <p className="text-gray-300">{policy.description}</p>
                        </div>
                    ))}
                </div>
            </Section>

            <Section id="contact" className="bg-dark-light">
               <h2 className="text-4xl font-serif text-gold mb-8 text-center">Contact & Location</h2>
               <div className="grid md:grid-cols-2 gap-12">
                    <div>
                        <h3 className="text-2xl font-serif text-gold mb-4">Get In Touch</h3>
                        <div className="space-y-4 text-lg">
                            <p className="flex items-start"><MapPinIcon className="h-6 w-6 text-gold mr-3 mt-1 flex-shrink-0" /> {CONTACT_INFO.address}</p>
                            <p className="flex items-center"><PhoneIcon className="h-6 w-6 text-gold mr-3" /> <a href={`tel:${CONTACT_INFO.phone}`} className="hover:text-gold">{CONTACT_INFO.phone}</a></p>
                            <p className="flex items-center"><MailIcon className="h-6 w-6 text-gold mr-3" /> <a href={`mailto:${CONTACT_INFO.email}`} className="hover:text-gold">{CONTACT_INFO.email}</a></p>
                        </div>
                    </div>
                     <div>
                        <div className="rounded-lg overflow-hidden border-2 border-gold/30 h-96">
                            <iframe
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3946.012548239049!2d4.732890514782811!3d8.500206193895287!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1036725345555555%3A0x6b1c411252972986!2sFederal%20Polytechnic%20Offa!5e0!3m2!1sen!2sng!4v1672522512345!5m2!1sen!2sng"
                                width="100%"
                                height="100%"
                                style={{ border: 0 }}
                                allowFullScreen={false}
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                title="The Avalon Hotel Location"
                            ></iframe>
                        </div>
                     </div>
               </div>
            </Section>
          </main>
        )}
        
        {currentView.page === 'roomDetail' && roomForDetail && (
            <RoomDetailPage room={roomForDetail} onBookNow={handleBookRoom} />
        )}
      
      <Footer />

      <BookingConfirmationModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        bookingDetails={bookingConfirmationDetails}
      />
    </>
  );
};

export default App;