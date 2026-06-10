import { Component, Input, Output, EventEmitter, OnDestroy, OnChanges, SimpleChanges, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { ApiService } from 'src/app/services/api.service';
import { ToastrService } from 'ngx-toastr';

declare const google: any;

@Component({
  selector: 'app-plot-boundary-map',
  templateUrl: './plot-boundary-map.component.html',
  styleUrls: ['./plot-boundary-map.component.scss']
})
export class PlotBoundaryMapComponent implements OnDestroy, OnChanges, AfterViewInit {
  @Input() plot: any = null;
  @Output() boundaryUpdated = new EventEmitter<void>();

  @ViewChild('mapContainer') mapContainer!: ElementRef;

  // State Management
  isEditMode = false;
  savingBoundary = false;
  hasBoundaryChanges = false;
  originalPlotBoundaries: any[] = [];
  editedPlotBoundaries: any[] = [];

  // Google Map Objects
  map: any = null;
  polygon: any = null;
  marker: any = null;

  // Listeners
  private pathListeners: any[] = [];
  private mapClickListener: any = null;

  // History Modal State
  historyModalOpen = false;
  historyLogs: any[] = [];
  expandedHistoryLogs: { [key: number]: boolean } = {};

  private lastPlotId: string | null = null;
  private viewInitDone = false;

  constructor(
    private apiService: ApiService,
    private toastr: ToastrService
  ) {}

  ngAfterViewInit(): void {
    this.viewInitDone = true;
    console.log('Map container:', this.mapContainer?.nativeElement);
    this.checkAndInitMap();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['plot'] && this.plot) {
      console.log('Plot data changed:', this.plot);
      if (this.lastPlotId !== this.plot.id) {
        this.lastPlotId = this.plot.id;
        this.destroyMapAndResetState();
      }
      if (!this.isEditMode) {
        this.originalPlotBoundaries = this.plot.plotBoundries || [];
        this.editedPlotBoundaries = [...this.originalPlotBoundaries];
        this.checkAndInitMap();
      }
    }
  }

  destroyMapAndResetState(): void {
    this.cleanupPathListeners();
    if (this.mapClickListener) {
      google.maps.event.removeListener(this.mapClickListener);
      this.mapClickListener = null;
    }
    if (this.polygon) {
      this.polygon.setMap(null);
      this.polygon = null;
    }
    if (this.marker) {
      this.marker.setMap(null);
      this.marker = null;
    }
    this.map = null;
    this.isEditMode = false;
    this.hasBoundaryChanges = false;
  }

  ngOnDestroy(): void {
    this.destroyMapAndResetState();
  }

  checkAndInitMap(): void {
    // 1. Verify Google Maps API is loaded before map initialization
    const googleAvailable = typeof window !== 'undefined' && !!(window as any).google;
    const mapsAvailable = googleAvailable && !!(window as any).google?.maps;
    console.log('Google available:', googleAvailable);
    console.log('Maps available:', mapsAvailable);

    if (!mapsAvailable) {
      console.warn('Google Maps API is not loaded yet.');
      return;
    }

    // 2. Verify map container exists in DOM and view is initialized
    if (!this.viewInitDone || !this.mapContainer) {
      console.log('View not initialized or mapContainer not available yet.');
      return;
    }

    // 10. Ensure map renders after API response is loaded
    if (!this.plot) {
      console.log('Plot data not available yet.');
      return;
    }

    this.initMap();
  }

  initMap(): void {
    // 12. Wrap map creation in try/catch for diagnostics
    try {
      // 5. Verify coordinates passed to map
      console.log('Plot boundaries', this.editedPlotBoundaries);
      
      // 6. Verify coordinate conversion
      const paths = (this.editedPlotBoundaries || []).map((b: any) => {
        const lat = Number(b.latitude);
        const lng = Number(b.longitude);
        return { lat, lng };
      }).filter((p: any) => !isNaN(p.lat) && !isNaN(p.lng));

      console.log('Converted coordinates', paths);

      // If map already exists, update polygon coordinates instead of rebuilding map
      if (this.map) {
        this.drawPolygonOrMarker(paths);
        return;
      }

      let center = { lat: 20.5937, lng: 78.9629 }; // Default India
      let zoom = 5;

      if (paths.length > 0) {
        let sumLat = 0;
        let sumLng = 0;
        paths.forEach(p => {
          sumLat += p.lat;
          sumLng += p.lng;
        });
        center = { lat: sumLat / paths.length, lng: sumLng / paths.length };
        zoom = 16;
      } else if (this.plot?.latitude && this.plot?.longitude) {
        // 9. Add fallback center
        const lat = Number(this.plot.latitude);
        const lng = Number(this.plot.longitude);
        if (!isNaN(lat) && !isNaN(lng)) {
          center = { lat, lng };
          zoom = 18;
        }
      }

      const mapOptions = {
        center: center,
        zoom: zoom,
        mapTypeId: 'hybrid',
        streetViewControl: false,
        mapTypeControl: true,
        fullscreenControl: true
      };

      console.log('Initializing Map with center:', center);
      
      // 4. Verify map creation
      this.map = new google.maps.Map(this.mapContainer.nativeElement, mapOptions);
      console.log('Map created', this.map);

      this.drawPolygonOrMarker(paths);

      // 8. Verify fitBounds execution
      if (paths.length > 0) {
        const bounds = new google.maps.LatLngBounds();
        paths.forEach(p => bounds.extend(p));
        this.map.fitBounds(bounds);
        console.log('fitBounds executed');
      }
    } catch (error) {
      console.error('Map initialization failed', error);
    }
  }

  drawPolygonOrMarker(paths: any[]): void {
    if (this.polygon) {
      this.polygon.setMap(null);
      this.polygon = null;
    }
    if (this.marker) {
      this.marker.setMap(null);
      this.marker = null;
    }

    if (paths.length > 0) {
      this.polygon = new google.maps.Polygon({
        paths: paths,
        strokeColor: "#10b981", // Forest emerald green
        strokeOpacity: 0.9,
        strokeWeight: 3,
        fillColor: "#10b981",
        fillOpacity: 0.25,
        map: this.map,
        editable: this.isEditMode,
        draggable: false
      });
      // 7. Verify polygon creation
      console.log('Polygon created');

      if (this.isEditMode) {
        this.setupPathListeners();
      }
    } else if (this.plot?.latitude && this.plot?.longitude) {
      const lat = Number(this.plot.latitude);
      const lng = Number(this.plot.longitude);
      if (!isNaN(lat) && !isNaN(lng)) {
        this.marker = new google.maps.Marker({
          position: { lat, lng },
          map: this.map,
          title: this.plot.plotCode || 'Plot Center'
        });
        console.log('Marker created');
      }
    }
  }

  startEditing(): void {
    this.isEditMode = true;
    if (this.polygon) {
      this.polygon.setEditable(true);
      this.polygon.setDraggable(false);
      this.setupPathListeners();
    } else {
      // Create empty editable polygon if none exists, allowing clicking on the map to add vertices
      this.polygon = new google.maps.Polygon({
        paths: [],
        strokeColor: "#10b981",
        strokeOpacity: 0.9,
        strokeWeight: 3,
        fillColor: "#10b981",
        fillOpacity: 0.25,
        map: this.map,
        editable: true,
        draggable: false
      });
      this.setupPathListeners();

      this.mapClickListener = google.maps.event.addListener(this.map, 'click', (event: any) => {
        if (this.isEditMode) {
          const path = this.polygon.getPath();
          path.push(event.latLng);
        }
      });
    }
  }

  setupPathListeners(): void {
    if (!this.polygon) return;
    this.cleanupPathListeners();

    const path = this.polygon.getPath();

    const updateHandler = () => {
      const points = path.getArray().map((point: any) => ({
        latitude: point.lat().toString(),
        longitude: point.lng().toString()
      }));
      this.editedPlotBoundaries = points;
      this.hasBoundaryChanges = true;
    };

    this.pathListeners = [
      google.maps.event.addListener(path, 'insert_at', updateHandler),
      google.maps.event.addListener(path, 'set_at', updateHandler),
      google.maps.event.addListener(path, 'remove_at', updateHandler)
    ];

    // Right-click vertex deletion
    const rightClickListener = google.maps.event.addListener(this.polygon, 'rightclick', (event: any) => {
      if (this.isEditMode && event.vertex !== undefined) {
        const p = this.polygon.getPath();
        p.removeAt(event.vertex);
      }
    });
    this.pathListeners.push(rightClickListener);
  }

  cleanupPathListeners(): void {
    if (this.pathListeners && this.pathListeners.length > 0) {
      this.pathListeners.forEach(listener => google.maps.event.removeListener(listener));
      this.pathListeners = [];
    }
  }

  cancelEditing(): void {
    this.isEditMode = false;
    this.hasBoundaryChanges = false;
    this.editedPlotBoundaries = [...this.originalPlotBoundaries];
    this.cleanupPathListeners();
    if (this.mapClickListener) {
      google.maps.event.removeListener(this.mapClickListener);
      this.mapClickListener = null;
    }
    this.initMap();
  }

  saveBoundary(): void {
    if (this.editedPlotBoundaries.length < 3) {
      this.toastr.error("Polygon must contain at least 3 points");
      return;
    }

    this.savingBoundary = true;
    this.apiService.updatePlotBoundary(this.plot.id, this.editedPlotBoundaries).subscribe({
      next: (res: any) => {
        this.savingBoundary = false;
        if (res?.status) {
          this.toastr.success("Plot boundary updated successfully");
          this.isEditMode = false;
          this.hasBoundaryChanges = false;
          if (this.mapClickListener) {
            google.maps.event.removeListener(this.mapClickListener);
            this.mapClickListener = null;
          }
          this.boundaryUpdated.emit();
        } else {
          this.toastr.error(res?.msg || "Failed to update plot boundary");
        }
      },
      error: (err: any) => {
        this.savingBoundary = false;
        const errMsg = err?.error?.error || err?.error?.message || "Failed to update plot boundary";
        this.toastr.error(errMsg);
      }
    });
  }

  openGoogleMaps(): void {
    if (this.plot?.latitude && this.plot?.longitude) {
      const url = `https://www.google.com/maps/search/?api=1&query=${this.plot.latitude},${this.plot.longitude}`;
      window.open(url, '_blank');
    }
  }

  // History Modal Logic
  openHistoryModal(): void {
    const logs = this.plot?.auditLogs || [];
    this.historyLogs = logs
      .filter((log: any) => log.fieldName === 'plotBoundries')
      .sort((a: any, b: any) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    this.expandedHistoryLogs = {};
    this.historyModalOpen = true;
  }

  closeHistoryModal(): void {
    this.historyModalOpen = false;
  }

  toggleHistoryLogExpansion(index: number): void {
    this.expandedHistoryLogs[index] = !this.expandedHistoryLogs[index];
  }

  formatDateTime(d: string): string {
    if (!d) return '—';
    try {
      return new Date(d).toLocaleString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      });
    } catch { return d; }
  }

  syntaxHighlight(json: any): string {
    if (!json) return '';
    if (typeof json !== 'string') {
      json = JSON.stringify(json, null, 2);
    }
    json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g, (match: string) => {
      let cls = 'number';
      if (/^"/.test(match)) {
        if (/:$/.test(match)) {
          cls = 'key';
        } else {
          cls = 'string';
        }
      } else if (/true|false/.test(match)) {
        cls = 'boolean';
      } else if (/null/.test(match)) {
        cls = 'null';
      }
      return '<span class="json-' + cls + '">' + match + '</span>';
    });
  }
}
