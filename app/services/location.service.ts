import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Location {
  address: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface LocationSuggestion {
  name: string;
  address: string;
  coordinates: {
    lat: number;
    lng: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class LocationService {
  // Default locations data storage
  private pickupLocationSubject = new BehaviorSubject<Location>({ address: '' });
  private destinationLocationSubject = new BehaviorSubject<Location>({ address: '' });

  // Expose as observables
  public pickupLocation$: Observable<Location> = this.pickupLocationSubject.asObservable();
  public destinationLocation$: Observable<Location> = this.destinationLocationSubject.asObservable();

  // Mock location suggestions
  private locationSuggestions: LocationSuggestion[] = [
    {
      name: 'Gare du Nord',
      address: 'Place Napoléon III, 75010 Paris',
      coordinates: { lat: 48.8808, lng: 2.3555 }
    },
    {
      name: 'Aéroport Charles de Gaulle',
      address: '95700 Roissy-en-France',
      coordinates: { lat: 49.0097, lng: 2.5479 }
    },
    {
      name: 'Tour Eiffel',
      address: 'Champ de Mars, 75007 Paris',
      coordinates: { lat: 48.8584, lng: 2.2945 }
    },
    {
      name: 'Louvre',
      address: 'Rue de Rivoli, 75001 Paris',
      coordinates: { lat: 48.8606, lng: 2.3376 }
    },
    {
      name: 'Champs-Élysées',
      address: 'Avenue des Champs-Élysées, 75008 Paris',
      coordinates: { lat: 48.8698, lng: 2.3077 }
    }
  ];

  constructor() {
    // Restore saved locations from storage on initialization
    this.loadSavedLocations();
  }

  // Get current values
  get pickup(): Location {
    return this.pickupLocationSubject.value;
  }

  get destination(): Location {
    return this.destinationLocationSubject.value;
  }

  // Update locations
  setPickupLocation(location: Location): void {
    this.pickupLocationSubject.next(location);
    this.saveLocations();
  }

  setDestinationLocation(location: Location): void {
    this.destinationLocationSubject.next(location);
    this.saveLocations();
  }

  clearPickupLocation(): void {
    this.pickupLocationSubject.next({ address: '' });
    this.saveLocations();
  }

  clearDestinationLocation(): void {
    this.destinationLocationSubject.next({ address: '' });
    this.saveLocations();
  }

  swapLocations(): void {
    const currentPickup = this.pickup;
    const currentDestination = this.destination;
    
    this.setPickupLocation(currentPickup);
    this.setDestinationLocation(currentDestination);
  }

  // Get user's current location using browser geolocation
  async getCurrentLocation(): Promise<Location> {
    try {
      // Check if geolocation is supported
      if (!navigator.geolocation) {
        throw new Error('Geolocation is not supported by this browser');
      }

      // Get current position
      const position: GeolocationPosition = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          resolve,
          reject,
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 300000 // 5 minutes
          }
        );
      });

      // Create location object with coordinates
      const location: Location = {
        address: 'Current Location',
        coordinates: {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        }
      };

      this.setPickupLocation(location);
      return location;
    } catch (error) {
      console.error('Error getting current location:', error);
      // Fallback to mock location if geolocation fails
      const mockLocation: Location = {
        address: '123 Rue de la République, 75001 Paris',
        coordinates: { lat: 48.8566, lng: 2.3522 }
      };

      this.setPickupLocation(mockLocation);
      return mockLocation;
    }
  }

  // Get location suggestions based on search text
  getSuggestions(searchText: string): LocationSuggestion[] {
    if (!searchText || searchText.length < 2) {
      return [];
    }

    const normalizedSearch = searchText.toLowerCase().trim();
    return this.locationSuggestions.filter(suggestion => 
      suggestion.name.toLowerCase().includes(normalizedSearch) || 
      suggestion.address.toLowerCase().includes(normalizedSearch)
    );
  }

  // Validation
  validateLocation(location: Location): string | null {
    if (!location.address || location.address.trim() === '') {
      return 'L\'adresse est requise';
    }
    return null;
  }

  // Storage operations
  private saveLocations(): void {
    try {
      const locationsData = {
        pickup: this.pickup,
        destination: this.destination
      };
      localStorage.setItem('innMotoLocations', JSON.stringify(locationsData));
    } catch (error) {
      console.error('Error saving locations:', error);
    }
  }

  private loadSavedLocations(): void {
    try {
      const savedData = localStorage.getItem('innMotoLocations');
      if (savedData) {
        const { pickup, destination } = JSON.parse(savedData);
        if (pickup) this.pickupLocationSubject.next(pickup);
        if (destination) this.destinationLocationSubject.next(destination);
      }
    } catch (error) {
      console.error('Error loading saved locations:', error);
    }
  }
}