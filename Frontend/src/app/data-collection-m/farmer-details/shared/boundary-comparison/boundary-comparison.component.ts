import { Component, Input, AfterViewInit, ViewChild, ElementRef, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';

declare const google: any;

@Component({
  selector: 'app-boundary-comparison',
  templateUrl: './boundary-comparison.component.html',
  styleUrls: ['./boundary-comparison.component.scss']
})
export class BoundaryComparisonComponent implements AfterViewInit, OnChanges {
  @Input() previousBoundary: any = null;
  @Input() newBoundary: any = null;

  @ViewChild('prevMapContainer') prevMapContainer!: ElementRef;
  @ViewChild('newMapContainer') newMapContainer!: ElementRef;

  hasPrevData = false;
  hasNextData = false;

  prevVertices = 0;
  newVertices = 0;

  prevCenterLat = 0;
  prevCenterLng = 0;
  newCenterLat = 0;
  newCenterLng = 0;

  prevMap: any = null;
  newMap: any = null;

  private mapsLoaded = false;

  constructor(private cdr: ChangeDetectorRef) {}

  ngAfterViewInit(): void {
    this.mapsLoaded = true;
    this.checkAndInitMaps();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.mapsLoaded && (changes['previousBoundary'] || changes['newBoundary'])) {
      this.checkAndInitMaps();
    }
  }

  private checkAndInitMaps(): void {
    const googleAvailable = typeof window !== 'undefined' && !!(window as any).google;
    const mapsAvailable = googleAvailable && !!(window as any).google?.maps;

    if (!mapsAvailable) {
      console.warn('Google Maps API is not loaded yet.');
      return;
    }

    this.processBoundaries();
  }

  private processBoundaries(): void {
    // Process Previous Boundary
    const prevPaths = this.parseBoundary(this.previousBoundary);
    this.prevVertices = prevPaths.length;
    this.hasPrevData = this.prevVertices >= 3;

    // Process New Boundary
    const newPaths = this.parseBoundary(this.newBoundary);
    this.newVertices = newPaths.length;
    this.hasNextData = this.newVertices >= 3;

    // Force Angular to render the *ngIf blocks so the ViewChild elements are immediately available
    this.cdr.detectChanges();

    if (this.hasPrevData && this.prevMapContainer) {
      const { lat, lng } = this.getCenter(prevPaths);
      this.prevCenterLat = lat;
      this.prevCenterLng = lng;
      this.initMap('prevMap', this.prevMapContainer.nativeElement, prevPaths, { lat, lng });
    }

    if (this.hasNextData && this.newMapContainer) {
      const { lat, lng } = this.getCenter(newPaths);
      this.newCenterLat = lat;
      this.newCenterLng = lng;
      this.initMap('newMap', this.newMapContainer.nativeElement, newPaths, { lat, lng });
    }
  }

  private parseBoundary(boundary: any): any[] {
    if (!boundary || !Array.isArray(boundary)) {
      return [];
    }
    return boundary.map((b: any) => ({
      lat: Number(b.latitude),
      lng: Number(b.longitude)
    })).filter((p: any) => !isNaN(p.lat) && !isNaN(p.lng));
  }

  private getCenter(paths: any[]): { lat: number, lng: number } {
    let sumLat = 0;
    let sumLng = 0;
    paths.forEach(p => {
      sumLat += p.lat;
      sumLng += p.lng;
    });
    return {
      lat: sumLat / paths.length,
      lng: sumLng / paths.length
    };
  }

  private initMap(mapInstanceName: 'prevMap' | 'newMap', container: HTMLElement, paths: any[], center: { lat: number, lng: number }): void {
    try {
      const mapOptions = {
        center: center,
        zoom: 16,
        mapTypeId: 'hybrid',
        streetViewControl: false,
        mapTypeControl: true,
        fullscreenControl: true
      };

      this[mapInstanceName] = new google.maps.Map(container, mapOptions);

      new google.maps.Polygon({
        paths: paths,
        strokeColor: "#10b981", // Forest emerald green
        strokeOpacity: 0.9,
        strokeWeight: 3,
        fillColor: "#10b981",
        fillOpacity: 0.25,
        map: this[mapInstanceName],
        editable: false,
        draggable: false
      });

      // Fit bounds
      const bounds = new google.maps.LatLngBounds();
      paths.forEach(p => bounds.extend(p));
      this[mapInstanceName].fitBounds(bounds);

    } catch (error) {
      console.error(`Map initialization failed for ${mapInstanceName}`, error);
    }
  }
}
