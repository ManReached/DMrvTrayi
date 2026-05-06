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
    createdAt: ''
  };

  farmerCodesStr: string = '';
  farmerCodes: string[] = [];
  searchSubject: Subject<string> = new Subject<string>();

  seasonsList = ['Rabi', 'Kharif', 'Zaid'];
  yearsList: string[] = [];
  projectId: string = '';

  constructor(private api: ApiService) {
    const currentYear = new Date().getFullYear();
    this.yearsList = [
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
    console.log("✅ COMPONENT LOADED");
  }

  ngAfterViewInit() {
    this.initMap();
    // Load default KML
    this.fetchKMLData();
  }

  initMap() {
    this.map = new google.maps.Map(document.getElementById("map"), {
      center: { lat: 17.0, lng: 78.0 },
      zoom: 10
    });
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
    this.fetchKMLData();
  }

  resetFilters() {
    this.filters = {
      cultivationYear: '',
      seasonName: '',
      createdAt: ''
    };
    this.farmerCodesStr = '';
    this.farmerCodes = [];
    
    // Uncheck checkboxes
    const checkboxes = document.querySelectorAll('.form-check-input');
    checkboxes.forEach((cb: any) => cb.checked = false);

    this.fetchKMLData();
  }

  fetchKMLData() {
    console.log("🔥 CALLING KML API");
    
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
        this.blobData = blob;
        this.loadKMLToMap(blob);
      },
      error: (err) => {
        console.error("❌ API ERROR", err);
        if (this.kmlLayer) {
          this.kmlLayer.setMap(null);
          this.kmlLayer = null;
        }
        this.blobData = null;
      }
    });
  }

  loadKMLToMap(blob: Blob) {
    if (this.kmlLayer) {
      this.kmlLayer.setMap(null);
      this.kmlLayer = null;
    }

    // Convert blob to File and upload to get a public URL for Google Maps KML Layer
    const file = new File([blob], `map_${Date.now()}.kml`, { type: 'application/vnd.google-earth.kml+xml' });
    const formData = new FormData();
    formData.append('image', file); // The backend upload endpoint expects 'image'

    this.api.addImages(formData).subscribe({
      next: (res: any) => {
        if (res.status && res.data && res.data.url) {
          const publicUrl = res.data.url;
          console.log("✅ KML Uploaded to public URL:", publicUrl);

          this.kmlLayer = new google.maps.KmlLayer({
            url: publicUrl,
            map: this.map,
            preserveViewport: false,
            suppressInfoWindows: false
          });
        }
      },
      error: (err) => {
        console.error("❌ Failed to upload KML to temporary storage", err);
      }
    });
  }

  downloadKML() {
    if (!this.blobData) {
      console.warn("No KML data available to download");
      return;
    }
    const url = URL.createObjectURL(this.blobData);
    const a = document.createElement("a");
    a.href = url;
    a.download = `farmer-data.kml`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
