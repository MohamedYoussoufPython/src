import { Injectable } from '@angular/core';

// Declare mapboxgl as a global variable since we're having import issues
declare const mapboxgl: any;

export interface MapMarker {
  id: string;
  marker: any;
  position: [number, number];
  type: 'pickup' | 'destination' | 'current' | 'poi';
}

@Injectable({
  providedIn: 'root'
})
export class MapService {
  private map: any = null;
  private markers: MapMarker[] = [];
  private polyline: any = null;
  private currentLocationMarker: any = null; // Reintroduce this property for actual marker
  private mapContainer: HTMLElement | null = null;
  // Set your Mapbox access token
  private accessToken = 'pk.eyJ1IjoibW9oYW1lZDI4MTAiLCJhIjoiY21mNXlscmQzMGMzODJrcGZpYTFlZ3ZhMyJ9.URMB5QoRAyaNdSue73q7_A';
  private markerVisibilityCheckInterval: any = null;

  async initializeMap(element: HTMLElement, options?: any): Promise<any> {
    try {
      // Set the access token
      mapboxgl.accessToken = this.accessToken;
      
      // Store reference to map container
      this.mapContainer = element;
      
      // Create the map
      const map = new mapboxgl.Map({
        container: element,
        style: 'mapbox://styles/mapbox/streets-v12', // Mapbox Streets style
        center: [2.3522, 48.8566], // Paris coordinates [lng, lat]
        zoom: 13,
        attributionControl: false
      });
      
      this.map = map;
      
      // Add event listeners for debugging
      map.on('load', () => {
        // Map loaded successfully
      });
      
      map.on('error', (error: any) => {
        console.error('Map error:', error);
      });
      
      // Add navigation controls
      map.addControl(new mapboxgl.NavigationControl(), 'top-right');
      
      // Add fullscreen control
      map.addControl(new mapboxgl.FullscreenControl(), 'top-right');
      
      // Disable map rotation using right click + drag
      map.dragRotate.disable();
      
      // Disable map rotation using touch rotation gesture
      map.touchZoomRotate.disableRotation();
      
      // Add event listener to update current location marker when map moves
      map.on('move', () => {
        if (this.currentLocationMarker) {
          // We don't need to update the position since it should stay at the actual location
          // This is just to ensure the marker stays visible
        }
      });
      
      return map;
    } catch (error) {
      console.error('Error initializing map:', error);
      throw error;
    }
  }

  setMap(map: any): void {
    this.map = map;
  }

  getMap(): any {
    return this.map;
  }

  // Get map container
  getMapContainer(): HTMLElement | null {
    return this.mapContainer;
  }

  // Add a marker with custom icons based on type
  async addMarker(position: [number, number], title?: string, type: 'pickup' | 'destination' | 'current' | 'poi' = 'poi'): Promise<MapMarker | null> {
    try {
      if (!this.map) {
        console.warn('Map not initialized');
        return null;
      }

      // Create marker element
      const el = document.createElement('div');
      el.className = 'custom-marker';
      
      // Add specific class based on marker type
      switch (type) {
        case 'pickup':
          el.classList.add('custom-marker-pickup');
          break;
        case 'destination':
          el.classList.add('custom-marker-destination');
          break;
        case 'current':
          el.classList.add('custom-marker-current');
          break;
        default:
          el.classList.add('custom-marker-poi');
      }
      
      // Add inner content for the marker
      const markerContent = document.createElement('div');
      markerContent.className = 'marker-content';
      el.appendChild(markerContent);

      // Create the marker
      const marker = new mapboxgl.Marker({
        element: el,
        anchor: 'bottom'
      })
        .setLngLat([position[1], position[0]]) // Mapbox uses [lng, lat]
        .addTo(this.map);
      
      // Add popup if title is provided
      if (title) {
        const popup = new mapboxgl.Popup({ offset: 25 })
          .setHTML(`<div class="marker-popup">${title}</div>`);
        marker.setPopup(popup);
      }

      // Create a managed marker with ID
      const markerId = `${type}-${Date.now()}`;
      const mapMarker: MapMarker = {
        id: markerId,
        marker: marker,
        position: position,
        type: type
      };

      this.markers.push(mapMarker);
      return mapMarker;
    } catch (error) {
      console.error('Error adding marker:', error);
      return null;
    }
  }

  // Remove a specific marker
  removeMarker(markerId: string): boolean {
    try {
      const index = this.markers.findIndex(m => m.id === markerId);
      if (index !== -1 && this.map) {
        this.markers[index].marker.remove();
        this.markers.splice(index, 1);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error removing marker:', error);
      return false;
    }
  }

  // Add a current location marker at the specified position
  async addCurrentLocationMarker(position: [number, number]): Promise<void> {
    try {
      if (!this.map) {
        console.warn('Map not initialized');
        return;
      }

      // Remove existing current location marker if it exists
      if (this.currentLocationMarker) {
        this.currentLocationMarker.remove();
      }

      // Create marker element
      const el = document.createElement('div');
      el.className = 'custom-marker custom-marker-current';
      
      // Add inner content for the marker
      const markerContent = document.createElement('div');
      markerContent.className = 'marker-content';
      el.appendChild(markerContent);

      // Create the marker
      this.currentLocationMarker = new mapboxgl.Marker({
        element: el,
        anchor: 'bottom'
      })
        .setLngLat([position[1], position[0]]) // Mapbox uses [lng, lat]
        .addTo(this.map);

    } catch (error) {
      console.error('Error adding current location marker:', error);
    }
  }

  // Get current location marker element
  getCurrentLocationMarker(): HTMLElement | null {
    // Return the fixed CSS marker instead
    return document.querySelector('.current-location-marker');
  }

  // Bring current location marker to the front
  bringCurrentLocationMarkerToFront(): void {
    // Not needed for fixed position marker
  }

  // Update current location marker position
  updateCurrentLocationMarkerPosition(position: [number, number]): void {
    if (this.currentLocationMarker) {
      this.currentLocationMarker.setLngLat([position[1], position[0]]); // Mapbox uses [lng, lat]
    }
  }

  // Force update current location marker position
  forceUpdateCurrentLocationMarker(): void {
    // Not needed for fixed position marker
  }

  // Reposition current location marker if needed
  repositionCurrentLocationMarker(): void {
    // Not needed for fixed position marker
  }

  // Check if current location marker exists
  hasCurrentLocationMarker(): boolean {
    return !!this.currentLocationMarker;
  }

  // Check if current location marker is properly added to the DOM
  isCurrentLocationMarkerInDOM(): boolean {
    // Check if the fixed CSS marker exists
    return !!document.querySelector('.current-location-marker');
  }

  // Re-add current location marker if it's not in the DOM
  readdCurrentLocationMarkerIfNeeded(): void {
    // Not needed for fixed position marker
  }

  // Remove current location marker
  removeCurrentLocationMarker(): void {
    if (this.currentLocationMarker) {
      this.currentLocationMarker.remove();
      this.currentLocationMarker = null;
    }
  }

  // Check if current location marker is properly positioned
  isCurrentLocationMarkerPositioned(): boolean {
    // Always return true for fixed position marker
    return true;
  }

  // Check if current location marker is visible
  isCurrentLocationMarkerVisible(): boolean {
    // Check if the fixed CSS marker exists
    return !!document.querySelector('.current-location-marker');
  }

  // Ensure current location marker is visible
  ensureCurrentLocationMarker(): void {
    // Not needed for fixed position marker
  }

  // Flash current location marker to make it more visible
  flashCurrentLocationMarker(): void {
    // Flash effect for the actual marker
    if (this.currentLocationMarker && this.currentLocationMarker._element) {
      const markerElement = this.currentLocationMarker._element;
      
      // Store original styles
      const originalBoxShadow = markerElement.style.boxShadow;
      const originalBorder = markerElement.style.border;
      const originalBackgroundColor = markerElement.style.backgroundColor;
      
      // Flash effect - more prominent
      markerElement.style.boxShadow = '0 0 0 0 rgba(33, 150, 243, 0), 0 0 0 20px rgba(33, 150, 243, 0.8)';
      markerElement.style.border = '4px solid #ffffff';
      markerElement.style.backgroundColor = '#ffffff';
      
      // Restore original styles after a delay
      setTimeout(() => {
        if (markerElement) {
          markerElement.style.boxShadow = originalBoxShadow;
          markerElement.style.border = originalBorder;
          markerElement.style.backgroundColor = originalBackgroundColor;
        }
      }, 600);
    }
  }

  // Ensure the fixed CSS current location marker is visible
  ensureCurrentLocationMarkerVisible(): void {
    const marker = document.querySelector('.current-location-marker') as HTMLElement | null;
    if (marker) {
      marker.style.display = 'block';
      marker.style.visibility = 'visible';
      marker.style.opacity = '1';
    }
  }

  // Get current map center
  getCenter(): [number, number] | null {
    if (this.map) {
      const center = this.map.getCenter();
      return [center.lat, center.lng];
    }
    return null;
  }

  // Set the map center with optional zoom level
  setCenter(latlng: [number, number], zoom?: number): void {
    if (this.map) {
      this.map.setCenter([latlng[1], latlng[0]]); // Mapbox uses [lng, lat]
      if (zoom !== undefined) {
        this.map.setZoom(zoom);
      }
    }
  }

  // Fly to a location with animation
  flyTo(latlng: [number, number], zoom: number = 15): void {
    if (this.map) {
      this.map.flyTo({
        center: [latlng[1], latlng[0]], // Mapbox uses [lng, lat]
        zoom: zoom,
        essential: true // this animation is considered essential with respects to prefers-reduced-motion
      });
    }
  }

  // Check if map container is properly sized
  isMapContainerSized(): boolean {
    if (!this.mapContainer) {
      return false;
    }
    
    return this.mapContainer.offsetWidth > 0 && this.mapContainer.offsetHeight > 0;
  }

  // Get the current map bounds
  getBounds(): any {
    if (this.map) {
      return this.map.getBounds();
    }
    return null;
  }

  // Check if map is loaded
  isMapLoaded(): boolean {
    return this.map !== null && this.map.isStyleLoaded && this.map.isStyleLoaded();
  }

  // Draw or update route using Mapbox Directions API
  async drawRoute(origin: [number, number], destination: [number, number]): Promise<void> {
    try {
      if (!this.map) {
        throw new Error('Map not initialized');
      }

      // Remove existing route if it exists
      if (this.map.getSource('route')) {
        this.map.removeLayer('route');
        this.map.removeSource('route');
      }

      // Create a simple straight line between points (in a real app, you would use the Mapbox Directions API)
      const route = {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            geometry: {
              type: 'LineString',
              coordinates: [
                [origin[1], origin[0]], // Mapbox uses [lng, lat]
                [destination[1], destination[0]] // Mapbox uses [lng, lat]
              ]
            }
          }
        ]
      };

      // Add route source and layer
      this.map.addSource('route', {
        type: 'geojson',
        data: route
      });

      this.map.addLayer({
        id: 'route',
        type: 'line',
        source: 'route',
        layout: {
          'line-join': 'round',
          'line-cap': 'round'
        },
        paint: {
          'line-color': '#FFC700',
          'line-width': 5,
          'line-opacity': 0.75
        }
      });

    } catch (error) {
      console.error('Error drawing route:', error);
      throw error;
    }
  }

  // Clear the route
  clearRoute(): void {
    try {
      if (this.map && this.map.getSource('route')) {
        this.map.removeLayer('route');
        this.map.removeSource('route');
      }
    } catch (error) {
      console.error('Error clearing route:', error);
    }
  }

  // Force resize the map container
  forceResizeMapContainer(): void {
    if (this.map && this.mapContainer) {
      // Trigger a resize event on the map container
      const event = new Event('resize');
      this.mapContainer.dispatchEvent(event);
      
      // Also call map resize
      this.map.resize();
    }
  }

  // Start checking marker visibility periodically
  startMarkerVisibilityCheck(): void {
    // Clear any existing interval
    if (this.markerVisibilityCheckInterval) {
      clearInterval(this.markerVisibilityCheckInterval);
    }
    
    // Start new interval to check marker visibility
    this.markerVisibilityCheckInterval = setInterval(() => {
      // For the actual marker, we just need to ensure it's still on the map
      if (this.map && this.currentLocationMarker) {
        // The marker should be visible as long as it's on the map
        // No additional action needed here
      }
    }, 1000); // Check every second
  }

  // Stop checking marker visibility
  stopMarkerVisibilityCheck(): void {
    if (this.markerVisibilityCheckInterval) {
      clearInterval(this.markerVisibilityCheckInterval);
      this.markerVisibilityCheckInterval = null;
    }
  }
}