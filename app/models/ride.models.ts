export interface UserProfile {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  profileImage: string;
}

export interface UserStats {
  totalRides: number;
  averageRating: string;
  totalTime: string;
}

export interface Driver {
  name: string;
  rating?: number;
  photo: string;
  vehicle: {
    brand?: string;
    model?: string;
    plate: string;
  };
}

export interface BookingData {
  pickup?: { address: string };
  destination: { address: string };
  rideType: 'standard' | 'premium';
  estimatedPrice: number;
  distance?: string;
  estimatedTime?: number;
}

export interface RideCompleteData {
  driver: Driver;
  bookingData: BookingData;
  actualStartTime: string;
  completedTime?: string;
  finalPrice: number;
  actualDuration?: number;
  status: 'completed' | 'in_progress';
}

export interface ActiveRideData {
  driver: {
    name: string;
    photo: string;
    vehicle: { plate: string };
  };
  bookingData: BookingData;
  actualStartTime: string;
  status: 'in_progress';
}

export interface LiveUpdate {
  message: string;
  timestamp: Date;
  type: 'info' | 'warning' | 'success';
}