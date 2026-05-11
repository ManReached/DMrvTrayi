import { Component, OnInit, AfterViewInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

declare const google: any;

@Component({
  selector: 'app-kml-map-clean',
  templateUrl: './kml-map-clean.component.html',
  styleUrls: ['./kml-map-clean.component.scss']
})
export class KmlMapCleanComponent implements OnInit, AfterViewInit {
  map: any;
  kmlLayer: any = null;
  blobData: Blob | null = null;

  filters: any = {
    cultivationYear: '',
    seasonName: '',
    createdAt: '',
    stateId: '',
    districtId: '',
    blockId: '',
    villageId: ''
  };

  states: any[] = [];
  allDistricts: any[] = [];
  districts: any[] = [];
  allBlocks: any[] = [];
  blocks: any[] = [];
  allVillages: any[] = [];
  villages: any[] = [];

  loadingStates: boolean = false;
  loadingDistricts: boolean = false;
  loadingBlocks: boolean = false;
  loadingVillages: boolean = false;

  farmerCodesStr: string = '';
  farmerCodes: string[] = [];
  searchSubject: Subject<string> = new Subject<string>();

  seasonsList = ['Rabi', 'Kharif', 'Zaid'];
  yearsList: string[] = [];
  projectId: string = '';

  markers: any[] = [];
  polygons: any[] = [];
  infoWindow: any = null;
  loadingMap: boolean = false;
  selectedPolygon: any = null;
  selectedMarker: any = null;

  constructor(private api: ApiService) {
    const currentYear = new Date().getFullYear();
    this.yearsList = [
      'All Years',
      String(currentYear),
      String(currentYear - 1),
      String(currentYear - 2),
      String(currentYear - 3)
    ];

    // Extract projectId from logged-in user
    try {
      if (localStorage.getItem('userDetails')) {
        const details: any = localStorage.getItem('userDetails');
        const userInformation = JSON.parse(details);
        if (userInformation?.data?.data?.projects && userInformation.data.data.projects.length > 0) {
          this.projectId = userInformation.data.data.projects[0].projectId;
        }
      }
    } catch (e) {
      console.error("Error extracting projectId", e);
    }

    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe((searchValue) => {
      this.farmerCodes = searchValue ? searchValue.split(',').map(s => s.trim()).filter(s => s) : [];
    });
  }

  ngOnInit() {
    console.log("✅ COMPONENT LOADED - Initializing Geo-Filters & Data");
    this.fetchAllGeoData();
    // Initial fetch of all plots
    this.loadAllPlotsAndKml();
  }

  fetchAllGeoData() {
    this.fetchStates();
    this.fetchDistricts();
    this.fetchBlocks();
    this.fetchVillages();
  }

  fetchStates() {
    this.loadingStates = true;
    this.api.getAllStatespagesize(1, 200).subscribe({
      next: (res: any) => {
        console.log("🌍 States Loaded:", res.data);
        this.states = [{ id: '', name: 'All States' }, ...(res.data || [])];
        this.loadingStates = false;
      },
      error: (err) => {
        console.error("❌ Error fetching states", err);
        this.loadingStates = false;
      }
    });
  }

  fetchDistricts() {
    this.loadingDistricts = true;
    this.api.getAllDistrictpagesize(1, 1000).subscribe({
      next: (res: any) => {
        console.log("🏙️ Districts Loaded:", res.data);
        this.allDistricts = res.data || [];
        this.districts = [{ id: '', name: 'All Districts' }, ...this.allDistricts];
        this.loadingDistricts = false;
      },
      error: (err) => {
        console.error("❌ Error fetching districts", err);
        this.loadingDistricts = false;
      }
    });
  }

  fetchBlocks() {
    this.loadingBlocks = true;
    this.api.getAllBlockpagesize(1, 2000).subscribe({
      next: (res: any) => {
        console.log("🏘️ Blocks Loaded:", res.data);
        this.allBlocks = res.data || [];
        this.blocks = [{ id: '', name: 'All Blocks' }, ...this.allBlocks];
        this.loadingBlocks = false;
      },
      error: (err) => {
        console.error("❌ Error fetching blocks", err);
        this.loadingBlocks = false;
      }
    });
  }

  fetchVillages() {
    this.loadingVillages = true;
    this.api.getAllVillagepagesize(1, 5000).subscribe({
      next: (res: any) => {
        console.log("🏡 Villages Loaded:", res.data);
        this.allVillages = res.data || [];
        this.villages = [{ id: '', name: 'All Villages' }, ...this.allVillages];
        this.loadingVillages = false;
      },
      error: (err) => {
        console.error("❌ Error fetching villages", err);
        this.loadingVillages = false;
      }
    });
  }

  onStateChange(event: any) {
    console.log("📍 State Changed:", this.filters.stateId);
    this.filters.districtId = '';
    this.filters.blockId = '';
    this.filters.villageId = '';
    
    this.filterDistricts();
    this.filterBlocks();
    this.filterVillages();
  }

  onDistrictChange(event: any) {
    console.log("📍 District Changed:", this.filters.districtId);
    this.filters.blockId = '';
    this.filters.villageId = '';
    
    this.filterBlocks();
    this.filterVillages();
  }

  onBlockChange(event: any) {
    console.log("📍 Block Changed:", this.filters.blockId);
    this.filters.villageId = '';
    
    this.filterVillages();
  }

  filterDistricts() {
    let list = this.allDistricts;
    if (this.filters.stateId) {
      list = this.allDistricts.filter(d => d.stateId === this.filters.stateId);
    }
    this.districts = [{ id: '', name: 'All Districts' }, ...list];
  }

  filterBlocks() {
    let list = this.allBlocks;
    if (this.filters.districtId) {
      list = this.allBlocks.filter(b => b.districtId === this.filters.districtId);
    } else if (this.filters.stateId) {
      // Find all districts in this state and then all blocks in those districts
      const stateDistrictIds = this.allDistricts.filter(d => d.stateId === this.filters.stateId).map(d => d.id);
      list = this.allBlocks.filter(b => stateDistrictIds.includes(b.districtId));
    }
    this.blocks = [{ id: '', name: 'All Blocks' }, ...list];
  }

  filterVillages() {
    let list = this.allVillages;
    if (this.filters.blockId) {
      list = this.allVillages.filter(v => v.blockId === this.filters.blockId);
    } else if (this.filters.districtId) {
      const districtBlockIds = this.allBlocks.filter(b => b.districtId === this.filters.districtId).map(b => b.id);
      list = this.allVillages.filter(v => districtBlockIds.includes(v.blockId));
    } else if (this.filters.stateId) {
      const stateDistrictIds = this.allDistricts.filter(d => d.stateId === this.filters.stateId).map(d => d.id);
      const stateBlockIds = this.allBlocks.filter(b => stateDistrictIds.includes(b.districtId)).map(b => b.id);
      list = this.allVillages.filter(v => stateBlockIds.includes(v.blockId));
    }
    this.villages = [{ id: '', name: 'All Villages' }, ...list];
  }

  ngAfterViewInit() {
    // Delay initialization to ensure the container height is fully calculated by the browser
    setTimeout(() => {
      this.initMap();
    }, 500);
  }

  initMap() {
    const mapElement = document.getElementById("map");
    if (!mapElement) return;

    this.map = new google.maps.Map(mapElement, {
      center: { lat: 20.5937, lng: 78.9629 }, // India Center
      zoom: 5,
      mapTypeId: google.maps.MapTypeId.ROADMAP,
      streetViewControl: false,
      mapTypeControl: true,
      fullscreenControl: true
    });

    // Handle window resize
    window.addEventListener('resize', () => {
      this.refreshMap();
    });
  }

  refreshMap() {
    if (this.map) {
      google.maps.event.trigger(this.map, "resize");
    }
  }

  onSearchChange(event: any) {
    this.searchSubject.next(this.farmerCodesStr);
  }

  onSeasonChange(event: any) {
    const value = event.target.value;
    if (event.target.checked) {
      const seasons = this.filters.seasonName ? this.filters.seasonName.split(',') : [];
      seasons.push(value);
      this.filters.seasonName = seasons.join(',');
    } else {
      const seasons = this.filters.seasonName ? this.filters.seasonName.split(',') : [];
      this.filters.seasonName = seasons.filter((s: string) => s !== value).join(',');
    }
  }

  applyFilters() {
    this.loadAllPlotsAndKml();
  }

  resetFilters() {
    this.filters = {
      cultivationYear: '',
      seasonName: '',
      createdAt: '',
      stateId: '',
      districtId: '',
      blockId: '',
      villageId: ''
    };
    this.districts = [{ id: '', name: 'All Districts' }, ...this.allDistricts];
    this.blocks = [{ id: '', name: 'All Blocks' }, ...this.allBlocks];
    this.villages = [{ id: '', name: 'All Villages' }, ...this.allVillages];
    this.farmerCodesStr = '';
    this.farmerCodes = [];

    // Uncheck checkboxes
    const checkboxes = document.querySelectorAll('.form-check-input');
    checkboxes.forEach((cb: any) => cb.checked = false);

    this.loadAllPlotsAndKml();
  }

  loadAllPlotsAndKml() {
    this.loadingMap = true;
    console.log("📍 FETCHING ALL PLOT DATA");

    const cleanFilters: any = {};
    Object.keys(this.filters).forEach(key => {
      if (this.filters[key]) {
        cleanFilters[key] = this.filters[key];
      }
    });

    if (this.projectId) {
      cleanFilters.projectId = this.projectId;
    }

    if (this.farmerCodes.length > 0) {
      cleanFilters.farmerCodes = this.farmerCodes.join(',');
    }

    this.api.getMapData(cleanFilters).subscribe({
      next: (res: any) => {
        if (res.status && res.data) {
          console.log(`✅ LOADED ${res.data.length} PLOTS`);
          this.renderMapData(res.data);
        }
        this.loadingMap = false;
      },
      error: (err) => {
        console.error("❌ MAP DATA ERROR", err);
        this.loadingMap = false;
      }
    });
  }

  renderMapData(data: any[]) {
    if (!this.map) {
      setTimeout(() => this.renderMapData(data), 500);
      return;
    }

    this.clearMap();

    if (!data || data.length === 0) {
      console.warn("⚠️ No map data to render");
      return;
    }

    const bounds = new google.maps.LatLngBounds();

    data.forEach((item) => {
      let markerPosition: any = null;
      let polygonPath: any = null;

      // 1. Process Geometry
      if (item.plotBoundaries && item.plotBoundaries.length > 0) {
        polygonPath = item.plotBoundaries.map((b: any) => ({
          lat: parseFloat(b.latitude),
          lng: parseFloat(b.longitude)
        }));

        // Close the loop if not closed
        if (polygonPath.length > 0 && (polygonPath[0].lat !== polygonPath[polygonPath.length - 1].lat || polygonPath[0].lng !== polygonPath[polygonPath.length - 1].lng)) {
          polygonPath.push({ ...polygonPath[0] });
        }

        // Anchor near top-right edge for a cleaner GIS look
        markerPosition = this.getMarkerAnchorPosition(polygonPath);
      } else if (item.latitude && item.longitude) {
        markerPosition = { lat: parseFloat(item.latitude), lng: parseFloat(item.longitude) };
      }

      if (!markerPosition) return;

      // 2. Render Polygon (Blue GIS Theme)
      let polygon: any = null;
      if (polygonPath) {
        polygon = new google.maps.Polygon({
          paths: polygonPath,
          strokeColor: "#2563eb",
          strokeOpacity: 0.9,
          strokeWeight: 2,
          fillColor: "#3b82f6",
          fillOpacity: 0.12,
          map: this.map,
          zIndex: 1
        });

        // Hover Effects
        polygon.addListener('mouseover', () => {
          if (this.selectedPolygon !== polygon) {
            polygon.setOptions({
              fillOpacity: 0.18,
              strokeWeight: 2.5
            });
          }
        });

        polygon.addListener('mouseout', () => {
          if (this.selectedPolygon !== polygon) {
            polygon.setOptions({
              fillOpacity: 0.12,
              strokeWeight: 2
            });
          }
        });

        this.polygons.push(polygon);
        polygonPath.forEach((p: any) => bounds.extend(p));
      } else {
        bounds.extend(markerPosition);
      }

      // 3. Render Marker (Transparent & Lightweight)
      const marker = new google.maps.Marker({
        position: markerPosition,
        map: this.map,
        title: item.farmerName,
        icon: {
          url: 'assets/images/map-icon.svg',
          scaledSize: new google.maps.Size(32, 32),
          anchor: new google.maps.Point(16, 16)
        },
        optimized: true,
        zIndex: 10
      });
      this.markers.push(marker);

      // 4. Linked Interaction Logic
      const handleInteraction = () => {
        // Reset previously selected marker size
        if (this.selectedMarker) {
          this.selectedMarker.setIcon({
            url: 'assets/images/map-icon.svg',
            scaledSize: new google.maps.Size(32, 32),
            anchor: new google.maps.Point(16, 16)
          });
        }

        this.highlightPolygon(polygon);
        this.showInfoPopup(item, marker);

        // Enlarge selected marker
        marker.setIcon({
          url: 'assets/images/map-icon.svg',
          scaledSize: new google.maps.Size(40, 40),
          anchor: new google.maps.Point(20, 20)
        });
        this.selectedMarker = marker;
        
        if (polygon && !this.map.getBounds().contains(markerPosition)) {
          this.map.panTo(markerPosition);
        }
      };

      marker.addListener('click', handleInteraction);
      if (polygon) {
        polygon.addListener('click', handleInteraction);
      }
    });

    // 5. Fit Map to Loaded Data
    if (!bounds.isEmpty()) {
      this.map.fitBounds(bounds);
      if (data.length === 1) {
        this.map.setZoom(16);
      }
    }
  }

  getMarkerAnchorPosition(path: any[]) {
    // Intelligently find a point near the top-right of the polygon
    let topVertex = path[0];
    path.forEach(v => {
      // Prioritize highest latitude (Top)
      if (v.lat > topVertex.lat) {
        topVertex = v;
      } 
      // If latitudes are equal, prioritize highest longitude (Right)
      else if (v.lat === topVertex.lat && v.lng > topVertex.lng) {
        topVertex = v;
      }
    });
    return topVertex;
  }

  getPolygonCentroid(path: any[]) {
    const geoBounds = new google.maps.LatLngBounds();
    path.forEach(p => geoBounds.extend(p));
    return geoBounds.getCenter();
  }

  highlightPolygon(polygon: any) {
    // Reset previously selected polygon (Blue GIS Theme)
    if (this.selectedPolygon) {
      this.selectedPolygon.setOptions({
        fillOpacity: 0.12,
        strokeWeight: 2,
        strokeColor: "#2563eb"
      });
    }

    // Highlight current selection (Vibrant Selection State)
    if (polygon) {
      polygon.setOptions({
        fillOpacity: 0.22,
        strokeWeight: 3,
        strokeColor: "#2563eb"
      });
      this.selectedPolygon = polygon;
    } else {
      this.selectedPolygon = null;
    }
  }

  showInfoPopup(item: any, anchor: any) {
    if (this.infoWindow) {
      this.infoWindow.close();
    }

    const content = `
      <div style="width: 340px; padding: 20px; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #ffffff; border-radius: 16px; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);">
        <!-- Header Section -->
        <div style="display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px;">
          <div style="font-size: 20px; font-weight: 700; color: #111827; letter-spacing: -0.025em; line-height: 1.2;">
            ${item.farmerName}
          </div>
          <div style="display: inline-block; align-self: flex-start; background: #f3f4f6; color: #4b5563; padding: 3px 10px; border-radius: 8px; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em;">
            ${item.farmerCode}
          </div>
        </div>

        <div style="height: 1px; background: #f1f5f9; margin-bottom: 18px;"></div>

        <!-- Details Grid (2-Column) -->
        <div style="display: grid; grid-template-columns: 100px 1fr; gap: 14px; align-items: baseline;">
          <div style="font-size: 13px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.025em;">Village</div>
          <div style="font-size: 14px; font-weight: 500; color: #1e293b;">${item.villageName}</div>

          <div style="font-size: 13px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.025em;">District</div>
          <div style="font-size: 14px; font-weight: 500; color: #1e293b;">${item.districtName}</div>

          <div style="font-size: 13px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.025em;">Crop</div>
          <div>
            <span style="background: #eff6ff; color: #2563eb; padding: 3px 10px; border-radius: 6px; font-size: 12px; font-weight: 600;">
              ${item.cropName}
            </span>
          </div>

          <div style="font-size: 13px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.025em;">Season</div>
          <div>
            <span style="background: #f0fdf4; color: #16a34a; padding: 3px 10px; border-radius: 6px; font-size: 12px; font-weight: 600;">
              ${item.seasonName} (${item.cultivationYear})
            </span>
          </div>

          <div style="font-size: 13px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.025em;">Area</div>
          <div style="font-size: 14px; font-weight: 600; color: #111827;">${item.area} Acres</div>

          <div style="font-size: 13px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.025em;">Coordinates</div>
          <div style="font-size: 12px; font-family: 'JetBrains Mono', 'Fira Code', monospace; color: #94a3b8;">
            ${item.latitude}, ${item.longitude}
          </div>
        </div>
      </div>
    `;

    this.infoWindow = new google.maps.InfoWindow({
      content: content,
      maxWidth: 400,
    });

    // Handle smooth opening
    if (anchor instanceof google.maps.Marker) {
      this.infoWindow.open(this.map, anchor);
    } else {
      this.infoWindow.setPosition(anchor);
      this.infoWindow.open(this.map);
    }
  }

  clearMap() {
    this.markers.forEach(m => m.setMap(null));
    this.polygons.forEach(p => p.setMap(null));
    this.markers = [];
    this.polygons = [];
    this.selectedPolygon = null;
    this.selectedMarker = null;
  }

  fetchKMLData() {
    // Legacy support or fallback if needed
    this.loadAllPlotsAndKml();
  }

  downloadKML() {
    // Use the existing KML generation endpoint for download
    const cleanFilters: any = {};
    Object.keys(this.filters).forEach(key => {
      if (this.filters[key]) {
        cleanFilters[key] = this.filters[key];
      }
    });

    if (this.projectId) {
      cleanFilters.projectId = this.projectId;
    }

    this.api.fetchKMLBlob({ farmerCodes: this.farmerCodes }, cleanFilters).subscribe({
      next: (blob: Blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `farmer-data-${Date.now()}.kml`;
        a.click();
        URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error("❌ DOWNLOAD ERROR", err);
      }
    });
  }
}
