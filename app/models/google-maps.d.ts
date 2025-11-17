// Type definitions for Google Maps
declare global {
  interface Window {
    initMap: () => void;
  }

  const google: typeof google;

  namespace google {
    namespace maps {
      class Map {
        constructor(element: HTMLElement, options: MapOptions);
        setZoom(zoom: number): void;
        getZoom(): number;
        setCenter(latlng: LatLng): void;
        getCenter(): LatLng;
      }

      class Marker {
        constructor(options: MarkerOptions);
      }

      class LatLng {
        constructor(lat: number, lng: number);
      }

      class DirectionsService {
        route(request: DirectionsRequest, callback: (result: DirectionsResult, status: string) => void): void;
      }

      class DirectionsRenderer {
        constructor(options?: DirectionsRendererOptions);
        setMap(map: Map): void;
        setDirections(result: DirectionsResult): void;
      }

      interface MapOptions {
        center: LatLng;
        zoom: number;
        mapTypeId?: string;
      }

      interface MarkerOptions {
        position: LatLng;
        map: Map;
        title?: string;
      }

      interface DirectionsRequest {
        origin: LatLng;
        destination: LatLng;
        travelMode: string;
      }

      interface DirectionsResult {
        routes: any[];
      }

      interface DirectionsRendererOptions {
        map?: Map;
      }

      const MapTypeId: {
        ROADMAP: string;
        SATELLITE: string;
        HYBRID: string;
        TERRAIN: string;
      };

      const TravelMode: {
        DRIVING: string;
        WALKING: string;
        BICYCLING: string;
        TRANSIT: string;
      };
    }
  }
}

export {};