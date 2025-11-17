import { Component, OnInit, OnDestroy, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { IonicModule, NavController } from '@ionic/angular';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../services/notification.service';
import { Location, LocationService, LocationSuggestion } from '../services/location.service';
import { MapService } from '../services/map.service';

interface RideOptions {
  isScheduled: boolean;
  scheduledTime?: string;
}

interface TripDetails {
  distance: string;
  duration: string;
}

interface UserProfile {
  fullName: string;
  email: string;
  profileImage?: string;
}

@Component({
  selector: 'app-ride-booking',
  templateUrl: './ride-booking.page.html',
  styleUrls: ['./ride-booking.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class RideBookingPage implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('map') mapElement!: ElementRef;
  
  private destroy$ = new Subject<void>();
  private map: any = null;
  private currentLocationMarkerId: string | null = null;
  private pickupMarkerId: string | null = null;
  private destinationMarkerId: string | null = null;
  private markerVisibilityInterval: any = null;

  // UI State
  panelExpanded = false;
  showSuggestions = false;
  currentSuggestionField = '';
  booking = false;
  locationSuggestions: LocationSuggestion[] = [];
  
  // Error messages - removed error variables
  // pickupError: string | null = null;
  // destinationError: string | null = null;

  // User data
  userProfile: UserProfile = {
    fullName: 'Jean Dupont',
    email: 'jean.dupont@email.com',
    profileImage: ''
  };

  // Location data
  pickup: Location = {
    address: ''
  };

  destination: Location = {
    address: ''
  };

  // Ride configuration
  selectedRideType: 'standard' | 'premium' = 'standard';
  availableDrivers = 5;

  rideOptions: RideOptions = {
    isScheduled: false,
    scheduledTime: ''
  };

  // Pricing and timing
  prices = {
    standard: 12.50,
    premium: 18.00
  };

  estimatedTime = {
    standard: 8,
    premium: 6
  };

  tripDetails: TripDetails = {
    distance: '5.2',
    duration: '8'
  };

  minDateTime = '';

  constructor(
    private router: Router,
    private navCtrl: NavController,
    private notificationService: NotificationService,
    private locationService: LocationService,
    private mapService: MapService
  ) {
    // Set minimum datetime to current time + 15 minutes
    const now = new Date();
    now.setMinutes(now.getMinutes() + 15);
    this.minDateTime = now.toISOString().slice(0, 16);
  }

  ngOnInit() {
    // Subscribe to location changes
    this.locationService.pickupLocation$
      .pipe(takeUntil(this.destroy$))
      .subscribe(location => {
        this.pickup = location;
        // Removed validation calls
        if (this.pickup.address && this.destination.address) {
          this.updateTripDetails();
        }
      });

    this.locationService.destinationLocation$
      .pipe(takeUntil(this.destroy$))
      .subscribe(location => {
        this.destination = location;
        // Removed validation calls
        if (this.pickup.address && this.destination.address) {
          this.updateTripDetails();
        }
      });

    this.getCurrentLocation();
  }

  ngAfterViewInit() {
    // Add a small delay to ensure DOM is fully rendered before initializing map
    setTimeout(() => {
      this.initializeMap();
    }, 100);
    
    // Add resize listener to handle orientation changes
    window.addEventListener('resize', this.onWindowResize.bind(this));
    
    // Remove the periodic marker visibility check since we're using a fixed marker
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    // Clean up resize listener
    window.removeEventListener('resize', this.onWindowResize.bind(this));
    
    // Clean up marker visibility interval (no longer needed)
  }

  // Handle window resize events
  private onWindowResize(): void {
    if (this.map) {
      // Debounce the resize call to avoid excessive calls
      setTimeout(() => {
        this.mapService.forceResizeMapContainer();
      }, 100);
    }
  }

  // Map initialization
  private initializeMap(): void {
    if (this.mapElement) {
      this.mapService.initializeMap(this.mapElement.nativeElement)
        .then((map: any) => {
          this.map = map;
          
          // Add marker when map is fully loaded
          const addMarker = () => {
            // Display current location with an actual map marker
            this.displayCurrentLocation();
          };
          
          if (this.mapService.isMapLoaded()) {
            addMarker();
          } else {
            map.on('load', addMarker);
          }
        })
        .catch((error: any) => {
          console.error('Error initializing map:', error);
          this.notificationService.error('Failed to load map');
        });
    }
  }

  // Display current location on the map with improved marker management
  private async displayCurrentLocation(): Promise<void> {
    try {
      // Get current location from the location service
      const location = await this.locationService.getCurrentLocation();
      
      // If we have coordinates, center the map on the current location and add marker
      if (location.coordinates) {
        const position: [number, number] = [location.coordinates.lat, location.coordinates.lng];
        this.mapService.flyTo(position, 15);
        // Add or update the current location marker on the map
        this.mapService.addCurrentLocationMarker(position);
        // Flash the marker to indicate current location
        this.mapService.flashCurrentLocationMarker();
      } else {
        // Fallback to default location if no coordinates are available
        this.mapService.setCenter([48.8566, 2.3522], 13);
      }
    } catch (error: any) {
      console.error('Error getting current location:', error);
      // Fallback to default location if there's an error
      this.mapService.setCenter([48.8566, 2.3522], 13);
    }
  }

  // Location methods
  async getCurrentLocation(): Promise<void> {
    try {
      const location = await this.locationService.getCurrentLocation();
      // Update the current location marker on the map
      if (location.coordinates) {
        const position: [number, number] = [location.coordinates.lat, location.coordinates.lng];
        this.mapService.addCurrentLocationMarker(position);
      }
    } catch (error: any) {
      this.notificationService.error('Cannot access your location');
    }
  }

  onLocationInput(field: 'pickup' | 'destination', event: any): void {
    const value = event.target.value;
    
    if (field === 'pickup') {
      this.locationService.setPickupLocation({ address: value });
    } else {
      this.locationService.setDestinationLocation({ address: value });
    }

    // Get suggestions based on input
    if (value.length >= 2) {
      this.locationSuggestions = this.locationService.getSuggestions(value);
      this.showLocationSuggestions(field);
    } else {
      this.showSuggestions = false;
      this.locationSuggestions = [];
    }
  }
  
  // Validation methods - removed validation methods
  /*
  validatePickupLocation(): string | null {
    this.pickupError = this.locationService.validateLocation(this.pickup);
    return this.pickupError;
  }

  validateDestinationLocation(): string | null {
    this.destinationError = this.locationService.validateLocation(this.destination);
    return this.destinationError;
  }
  */

  showLocationSuggestions(field: 'pickup' | 'destination'): void {
    this.currentSuggestionField = field;
    this.showSuggestions = true;
  }

  selectSuggestion(suggestion: LocationSuggestion): void {
    if (this.currentSuggestionField === 'pickup') {
      this.locationService.setPickupLocation({
        address: suggestion.address,
        coordinates: suggestion.coordinates
      });
      
      // Add pickup marker to map
      this.mapService.flyTo([suggestion.coordinates.lat, suggestion.coordinates.lng], 15);
      if (this.pickupMarkerId) {
        this.mapService.removeMarker(this.pickupMarkerId);
      }
      this.mapService.addMarker(
        [suggestion.coordinates.lat, suggestion.coordinates.lng],
        'Pickup Location',
        'pickup'
      ).then(marker => {
        if (marker) {
          this.pickupMarkerId = marker.id;
        }
      });
    } else {
      this.locationService.setDestinationLocation({
        address: suggestion.address,
        coordinates: suggestion.coordinates
      });
      
      // Add destination marker to map
      this.mapService.flyTo([suggestion.coordinates.lat, suggestion.coordinates.lng], 15);
      if (this.destinationMarkerId) {
        this.mapService.removeMarker(this.destinationMarkerId);
      }
      this.mapService.addMarker(
        [suggestion.coordinates.lat, suggestion.coordinates.lng],
        'Destination',
        'destination'
      ).then(marker => {
        if (marker) {
          this.destinationMarkerId = marker.id;
        }
      });
    }

    this.showSuggestions = false;
  }

  clearLocation(field: 'pickup' | 'destination'): void {
    if (field === 'pickup') {
      this.locationService.clearPickupLocation();
      if (this.pickupMarkerId) {
        this.mapService.removeMarker(this.pickupMarkerId);
        this.pickupMarkerId = null;
      }
    } else {
      this.locationService.clearDestinationLocation();
      if (this.destinationMarkerId) {
        this.mapService.removeMarker(this.destinationMarkerId);
        this.destinationMarkerId = null;
      }
    }

    this.showSuggestions = false;
  }

  swapLocations(): void {
    this.locationService.swapLocations();
    this.notificationService.show('Locations swapped');
  }

  // Trip calculation methods
  private updateTripDetails(): void {
    if (this.pickup.address && this.destination.address) {
      // Simulate trip calculation
      const baseDistance = Math.random() * 10 + 2; // 2-12 km
      const baseTime = baseDistance * 1.5 + Math.random() * 5; // Rough estimate

      this.tripDetails = {
        distance: baseDistance.toFixed(1),
        duration: Math.round(baseTime).toString()
      };

      // Update estimated times
      this.estimatedTime = {
        standard: Math.round(baseTime),
        premium: Math.round(baseTime * 0.8)
      };

      // Update prices based on distance
      const basePrice = baseDistance * 2.1 + 3.5;
      this.prices = {
        standard: Math.round(basePrice * 100) / 100,
        premium: Math.round(basePrice * 1.4 * 100) / 100
      };
      
      // Update map with route
      this.updateMapRoute();
    }
  }

  private updateMapRoute(): void {
    if (this.map && this.pickup.coordinates && this.destination.coordinates) {
      // Clear previous pickup and destination markers
      if (this.pickupMarkerId) {
        this.mapService.removeMarker(this.pickupMarkerId);
        this.pickupMarkerId = null;
      }
      
      if (this.destinationMarkerId) {
        this.mapService.removeMarker(this.destinationMarkerId);
        this.destinationMarkerId = null;
      }
          
      // Add pickup marker
      this.mapService.addMarker([
        this.pickup.coordinates!.lat, 
        this.pickup.coordinates!.lng
      ], 'Pickup Location', 'pickup').then(marker => {
        if (marker) {
          this.pickupMarkerId = marker.id;
        }
      });
      
      // Add destination marker
      this.mapService.addMarker([
        this.destination.coordinates!.lat, 
        this.destination.coordinates!.lng
      ], 'Destination', 'destination').then(marker => {
        if (marker) {
          this.destinationMarkerId = marker.id;
        }
      });
      
      // Draw route
      this.mapService.drawRoute(
        [this.pickup.coordinates!.lat, this.pickup.coordinates!.lng],
        [this.destination.coordinates!.lat, this.destination.coordinates!.lng]
      );
    } else {
      // Clear route and location markers if we don't have valid coordinates
      this.mapService.clearRoute();
      if (this.pickupMarkerId) {
        this.mapService.removeMarker(this.pickupMarkerId);
        this.pickupMarkerId = null;
      }
      if (this.destinationMarkerId) {
        this.mapService.removeMarker(this.destinationMarkerId);
        this.destinationMarkerId = null;
      }
    }
  }

  // Keyboard support for better accessibility
  handleKeyDown(event: KeyboardEvent, field: 'pickup' | 'destination'): void {
    // Handle Enter key to move between fields or trigger booking
    if (event.key === 'Enter') {
      event.preventDefault();
      
      if (field === 'pickup') {
        // Focus destination field
        const destinationInput = document.querySelector('.destination-container input') as HTMLElement;
        if (destinationInput) destinationInput.focus();
      } else if (field === 'destination') {
        // If both fields have values, attempt to book
        if (this.canBookRide()) {
          this.bookRide();
        }
      }
    }
  }

  // Ride type selection
  selectRideType(type: 'standard' | 'premium'): void {
    this.selectedRideType = type;
  }

  // UI interactions
  togglePanel(): void {
    this.panelExpanded = !this.panelExpanded;
  }

  // Validation - simplified validation
  canBookRide(): boolean {
    // Simplified validation - just check if both locations have addresses
    const hasPickup = this.pickup.address && this.pickup.address.trim() !== '';
    const hasDestination = this.destination.address && this.destination.address.trim() !== '';
    const hasValidSchedule: boolean = !this.rideOptions.isScheduled || 
      (this.rideOptions.scheduledTime !== undefined && this.rideOptions.scheduledTime.length > 0);
    
    return !!hasPickup && !!hasDestination && hasValidSchedule;
  }

  // Booking process
  async bookRide(): Promise<void> {
    if (!this.canBookRide()) {
      this.notificationService.error('Please fill in all required information');
      return;
    }

    this.booking = true;

    try {
      // Simulate booking API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      const bookingData = {
        pickup: this.pickup,
        destination: this.destination,
        rideType: this.selectedRideType,
        estimatedPrice: this.prices[this.selectedRideType],
        estimatedTime: this.estimatedTime[this.selectedRideType],
        isScheduled: this.rideOptions.isScheduled,
        scheduledTime: this.rideOptions.scheduledTime
      };

      // Navigate to waiting page with booking data
      this.navCtrl.navigateForward('/driver-waiting', { 
        state: { bookingData } 
      })
      .then(() => {
        console.log('Navigation to driver waiting successful');
      })
      .catch((error: any) => {
        console.error('Navigation to driver waiting failed:', error);
        setTimeout(() => {
          this.navCtrl.navigateForward('/driver-waiting', { 
            state: { bookingData } 
          });
        }, 100);
      });
      
      this.notificationService.success('Ride booked successfully');

      // Reset form after successful booking
      this.resetForm();

    } catch (error: any) {
      this.notificationService.error('Error booking your ride');
    } finally {
      this.booking = false;
    }
  }

  // Helper methods
  private resetForm(): void {
    this.locationService.clearPickupLocation();
    this.locationService.clearDestinationLocation();
    this.rideOptions = {
      isScheduled: false,
      scheduledTime: ''
    };
    
    // Clear map markers
    if (this.pickupMarkerId) {
      this.mapService.removeMarker(this.pickupMarkerId);
      this.pickupMarkerId = null;
    }
    if (this.destinationMarkerId) {
      this.mapService.removeMarker(this.destinationMarkerId);
      this.destinationMarkerId = null;
    }
    
    // Clear route
    this.mapService.clearRoute();
  }

  // Navigation
  openMenu(): void {
    this.notificationService.show('Menu opened');
  }

  openProfile(): void {
    this.router.navigate(['/profile']);
  }
}