import { Component, Input, OnDestroy, OnChanges, SimpleChanges, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';

declare const google: any;

@Component({
  selector: 'app-farmer-plot-overview-map',
  templateUrl: './farmer-plot-overview-map.component.html',
  styleUrls: ['./farmer-plot-overview-map.component.scss']
})
export class FarmerPlotOverviewMapComponent implements OnDestroy, OnChanges, AfterViewInit {
  @Input() plots: any[] = [];

  @ViewChild('mapContainer') mapContainer!: ElementRef;

  map: any = null;
  polygons: any[] = [];
  overlays: any[] = [];
  legendItems: Array<{ color: string; label: string }> = [];
  hasBoundaries = false;

  private viewInitDone = false;
  private infoWindow: any = null;

  // Harmonious dynamic styles for plot borders & fills (matching EquiEarth requirement)
  private plotStyles = [
    { fillColor: '#22c55e', strokeColor: '#166534' }, // Plot 1: Green
    { fillColor: '#3b82f6', strokeColor: '#1d4ed8' }, // Plot 2: Blue
    { fillColor: '#f59e0b', strokeColor: '#d97706' }, // Plot 3: Amber
    { fillColor: '#a855f7', strokeColor: '#7e22ce' }, // Plot 4: Purple
    { fillColor: '#ec4899', strokeColor: '#be185d' }, // Plot 5: Pink
    { fillColor: '#06b6d4', strokeColor: '#0e7490' }  // Plot 6: Cyan
  ];

  constructor(private router: Router) {}

  ngAfterViewInit(): void {
    this.viewInitDone = true;
    this.checkAndInitMap();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['plots']) {
      this.checkBoundariesExistence();
      this.generateLegend();
      if (this.viewInitDone) {
        this.checkAndInitMap();
      }
    }
  }

  ngOnDestroy(): void {
    this.clearPolygons();
    if (this.infoWindow) {
      this.infoWindow.close();
    }
  }

  private checkBoundariesExistence(): void {
    this.hasBoundaries = (this.plots || []).some(
      plot => plot.plotBoundries && plot.plotBoundries.length > 0
    );
  }

  private generateLegend(): void {
    this.legendItems = (this.plots || [])
      .filter(plot => plot.plotBoundries && plot.plotBoundries.length > 0)
      .map((plot, index) => {
        const style = this.plotStyles[index % this.plotStyles.length];
        const areaStr = plot.totalAreaUnderProjectInAcres ? ` (${plot.totalAreaUnderProjectInAcres} Acres)` : '';
        return {
          color: style.fillColor,
          label: `${plot.plotCode || 'Plot'}${areaStr}`
        };
      });
  }

  private clearOverlays(): void {
    if (this.overlays && this.overlays.length > 0) {
      this.overlays.forEach(o => o.setMap(null));
      this.overlays = [];
    }
  }

  private clearPolygons(): void {
    this.clearOverlays();
    if (this.polygons && this.polygons.length > 0) {
      this.polygons.forEach(p => p.setMap(null));
      this.polygons = [];
    }
  }

  private calculateCentroid(paths: Array<{ lat: number; lng: number }>): { lat: number; lng: number } {
    let latSum = 0;
    let lngSum = 0;
    paths.forEach(p => {
      latSum += p.lat;
      lngSum += p.lng;
    });
    return {
      lat: latSum / paths.length,
      lng: lngSum / paths.length
    };
  }

  checkAndInitMap(): void {
    const mapsAvailable = typeof window !== 'undefined' && !!(window as any).google?.maps;
    if (!mapsAvailable) {
      console.warn('Google Maps API is not loaded yet.');
      return;
    }

    if (!this.viewInitDone || !this.mapContainer || !this.hasBoundaries) {
      return;
    }

    this.initMap();
  }

  initMap(): void {
    this.clearPolygons();

    if (!this.infoWindow) {
      this.infoWindow = new google.maps.InfoWindow();
    }

    const bounds = new google.maps.LatLngBounds();
    let allCoordsCount = 0;

    // Center in India, but default view is satellite
    const mapOptions = {
      center: { lat: 20.5937, lng: 78.9629 },
      zoom: 5,
      mapTypeId: 'satellite',
      streetViewControl: false,
      mapTypeControl: true,
      mapTypeControlOptions: {
        style: google.maps.MapTypeControlStyle.HORIZONTAL_BAR,
        position: google.maps.ControlPosition.TOP_LEFT,
        mapTypeIds: ['roadmap', 'satellite']
      },
      fullscreenControl: true
    };

    try {
      if (!this.map) {
        this.map = new google.maps.Map(this.mapContainer.nativeElement, mapOptions);
      }

      const validPlots = (this.plots || []).filter(
        plot => plot.plotBoundries && plot.plotBoundries.length > 0
      );
      const isMultiPlot = validPlots.length > 1;

      validPlots.forEach((plot, index) => {
        const style = this.plotStyles[index % this.plotStyles.length];
        const paths = plot.plotBoundries.map((b: any) => ({
          lat: Number(b.latitude),
          lng: Number(b.longitude)
        })).filter((p: any) => !isNaN(p.lat) && !isNaN(p.lng));

        if (paths.length === 0) return;

        // FitBounds calculation: Extend all plot boundary points
        paths.forEach((p: any) => {
          bounds.extend(p);
          allCoordsCount++;
        });

        const polygon = new google.maps.Polygon({
          paths: paths,
          strokeColor: style.strokeColor,
          strokeOpacity: 1.0,
          strokeWeight: 4,
          fillColor: style.fillColor,
          fillOpacity: 0.35,
          map: this.map,
          editable: false,
          draggable: false
        });

        // Calculate centroid
        const centroid = this.calculateCentroid(paths);

        // Define and instantiate custom overlay label class dynamically (prevents import-time ReferenceError)
        initCustomLabelOverlay();
        
        let labelHtml = `
          <div class="fd-map-plot-label" style="border-top: 3px solid ${style.strokeColor};">
            <div class="label-code">${plot.plotCode || 'Plot'}</div>
            <div class="label-area">${plot.totalAreaUnderProjectInAcres || '—'} Acres</div>
        `;
        if (isMultiPlot) {
          labelHtml += `
            <div class="label-points">
              <span class="point-dot" style="background-color: ${style.strokeColor}"></span>
              <span>${plot.plotBoundries.length} Points</span>
            </div>
          `;
        }
        labelHtml += `</div>`;

        const labelOverlay = new CustomLabelOverlay(centroid, labelHtml, this.map);
        this.overlays.push(labelOverlay);

        // Store metadata
        (polygon as any).plotId = plot.id;
        (polygon as any).plotCode = plot.plotCode;
        (polygon as any).area = plot.totalAreaUnderProjectInAcres;

        // Hover events for custom tooltip window
        google.maps.event.addListener(polygon, 'mouseover', (event: any) => {
          polygon.setOptions({
            fillOpacity: 0.55,
            strokeWeight: 6
          });

          const content = `
            <div class="fd-map-tooltip">
              <div class="tooltip-title">${plot.plotCode || '—'}</div>
              <div class="tooltip-row">
                <span class="tooltip-label">Area:</span>
                <span class="tooltip-value">${plot.totalAreaUnderProjectInAcres || '—'} Acres</span>
              </div>
              <div class="tooltip-row">
                <span class="tooltip-label">Boundary Points:</span>
                <span class="tooltip-value">${plot.plotBoundries?.length || 0} points</span>
              </div>
            </div>
          `;
          this.infoWindow.setContent(content);
          this.infoWindow.setPosition(event.latLng);
          this.infoWindow.open(this.map);
        });

        google.maps.event.addListener(polygon, 'mouseout', () => {
          polygon.setOptions({
            fillOpacity: 0.35,
            strokeWeight: 4
          });
          this.infoWindow.close();
        });

        // Click actions -> direct navigation to plot details
        google.maps.event.addListener(polygon, 'click', () => {
          this.router.navigate(['Farmers/plot-details'], {
            queryParams: { id: plot.id, farmerId: plot.farmerId || this.plots[0]?.farmerId }
          });
        });

        this.polygons.push(polygon);
      });

      // Fit map view to see all plots together with padding
      if (allCoordsCount > 0) {
        this.map.fitBounds(bounds, {
          top: 50,
          right: 50,
          bottom: 50,
          left: 50
        });
      }
    } catch (error) {
      console.error('Plot boundary overview map initialization failed', error);
    }
  }
}

// Global variable and function to lazily initialize google maps CustomLabelOverlay class
let CustomLabelOverlay: any;

function initCustomLabelOverlay() {
  if (CustomLabelOverlay) return;
  CustomLabelOverlay = class extends google.maps.OverlayView {
    private div: HTMLElement | null = null;
    constructor(
      private latlng: any,
      private html: string,
      private mapObj: any
    ) {
      super();
      this.setMap(mapObj);
    }
    onAdd() {
      const div = document.createElement('div');
      div.style.position = 'absolute';
      div.style.pointerEvents = 'none'; // So hover and clicks pass through to the polygon!
      div.innerHTML = this.html;
      this.div = div;
      const panes = this.getPanes();
      panes.overlayMouseTarget.appendChild(div);
    }
    draw() {
      if (!this.div) return;
      const projection = this.getProjection();
      if (!projection) return;
      const point = projection.fromLatLngToDivPixel(this.latlng);
      if (point) {
        this.div.style.left = (point.x - this.div.offsetWidth / 2) + 'px';
        this.div.style.top = (point.y - this.div.offsetHeight / 2) + 'px';
      }
    }
    onRemove() {
      if (this.div) {
        if (this.div.parentNode) {
          this.div.parentNode.removeChild(this.div);
        }
        this.div = null;
      }
    }
  };
}
