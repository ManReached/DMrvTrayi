import { Component, Input, OnInit, OnDestroy, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';

declare const google: any;

@Component({
  selector: 'app-plot-boundary-preview',
  templateUrl: './plot-boundary-preview.component.html',
  styleUrls: ['./plot-boundary-preview.component.scss']
})
export class PlotBoundaryPreviewComponent implements OnInit, OnDestroy, AfterViewInit {
  @Input() plotId: string = '';
  @Input() plotCode: string = '';
  @Input() plotBoundries: any[] = [];
  @Input() area: string = '';

  @ViewChild('mapContainer') mapContainer!: ElementRef;

  mapVisible = false;
  private observer: IntersectionObserver | null = null;
  map: any = null;
  polygon: any = null;

  constructor(
    private router: Router,
    private elementRef: ElementRef
  ) {}

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    // Set up IntersectionObserver for lazy loading maps only when in viewport
    if (typeof IntersectionObserver !== 'undefined') {
      this.observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            console.log(`PlotBoundaryPreviewComponent: ${this.plotCode} entered viewport. Lazy loading map.`);
            this.mapVisible = true;
            // Delay slightly to ensure angular renders the mapContainer container
            setTimeout(() => this.initMap(), 100);
            this.observer?.disconnect();
            this.observer = null;
          }
        });
      }, {
        rootMargin: '100px' // Load slightly before it scrolls into view
      });

      this.observer.observe(this.elementRef.nativeElement);
    } else {
      // Fallback if IntersectionObserver is not supported on this browser
      this.mapVisible = true;
      setTimeout(() => this.initMap(), 100);
    }
  }

  ngOnDestroy(): void {
    if (this.observer) {
      this.observer.disconnect();
    }
    if (this.polygon) {
      this.polygon.setMap(null);
    }
  }

  initMap(): void {
    if (!this.mapContainer || !this.plotBoundries || this.plotBoundries.length === 0) {
      return;
    }

    const mapsAvailable = typeof window !== 'undefined' && !!(window as any).google?.maps;
    if (!mapsAvailable) {
      console.warn('Google Maps API is not loaded yet for preview map.');
      return;
    }

    const paths = this.plotBoundries.map((b: any) => ({
      lat: Number(b.latitude),
      lng: Number(b.longitude)
    })).filter((p: any) => !isNaN(p.lat) && !isNaN(p.lng));

    if (paths.length === 0) return;

    let sumLat = 0;
    let sumLng = 0;
    paths.forEach(p => {
      sumLat += p.lat;
      sumLng += p.lng;
    });
    const center = { lat: sumLat / paths.length, lng: sumLng / paths.length };

    try {
      this.map = new google.maps.Map(this.mapContainer.nativeElement, {
        center: center,
        zoom: 16,
        mapTypeId: 'hybrid',
        disableDefaultUI: true, // Read-only mode
        gestureHandling: 'none', // Disable panning & zooming to make it purely preview static map card
        zoomControl: false,
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: false
      });

      this.polygon = new google.maps.Polygon({
        paths: paths,
        strokeColor: "#10b981", // Forest emerald green
        strokeOpacity: 0.9,
        strokeWeight: 2,
        fillColor: "#10b981",
        fillOpacity: 0.2,
        map: this.map,
        editable: false,
        draggable: false
      });

      // Fit preview map bounds to polygon
      const bounds = new google.maps.LatLngBounds();
      paths.forEach(p => bounds.extend(p));
      this.map.fitBounds(bounds);
    } catch (e) {
      console.error("Error drawing mini preview map:", e);
    }
  }

  viewDetails(): void {
    this.router.navigate(['Farmers/plot-details'], {
      queryParams: { id: this.plotId }
    });
  }
}
