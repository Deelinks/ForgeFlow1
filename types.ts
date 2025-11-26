// Fix: Import React to provide types for React.FC and React.SVGProps
import React from 'react';

export interface RoomDetail {
  id: string;
  name: string;
  description: string;
  amenities: string[];
  gallery: GalleryImage[];
}

export interface GalleryImage {
  id: number;
  src: string;
  alt: string;
}

export interface BookingRecord {
  id: string;
  checkIn: string;
  checkOut: string;
  roomTypeName: string;
  pointsEarned: number;
}

export interface LoyaltyUser {
  fullName: string;
  points: number;
  bookingHistory: BookingRecord[];
}

export interface RewardTier {
  name: string;
  minPoints: number;
  benefits: string[];
  icon: React.FC<React.SVGProps<SVGSVGElement>>;
}