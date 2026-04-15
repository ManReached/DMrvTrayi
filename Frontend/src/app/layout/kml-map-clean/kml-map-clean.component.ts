import { Component, OnInit, AfterViewInit } from '@angular/core';
import { ApiService } from '../../services/api.service';

declare const google: any;

@Component({
  selector: 'app-kml-map-clean',
  templateUrl: './kml-map-clean.component.html',
  styleUrls: ['./kml-map-clean.component.scss']
})
export class KmlMapCleanComponent implements OnInit, AfterViewInit {
  map: any;

  constructor(private api: ApiService) {}

  ngOnInit() {
    console.log("✅ COMPONENT LOADED");
    this.fetchKml();
  }

  ngAfterViewInit() {
    this.initMap();
  }

  initMap() {
    this.map = new google.maps.Map(document.getElementById("map"), {
      center: { lat: 17.0, lng: 78.0 },
      zoom: 10
    });
  }

  fetchKml() {
    console.log("🔥 CALLING POST API");
    this.api.getKmlReport({
      dcId: '79de5567-27ba-4e7d-852c-ca3e816b2fc1',
      stateId: '',
      districtId: '',
      blockId: '',
      villageId: '',
      farmerId: '',
      projectId: ''
    }).subscribe({
      next: (res) => {
        console.log("✅ API RESPONSE", res);
        this.parseKml(res);
      },
      error: (err) => {
        console.error("❌ API ERROR", err);
      }
    });
  }

  parseKml(xml: string) {
    const parser = new DOMParser();
    const kml = parser.parseFromString(xml, "text/xml");

    const placemarks = kml.getElementsByTagName("Placemark");

    console.log("📍 TOTAL PLACES:", placemarks.length);

    for (let i = 0; i < placemarks.length; i++) {
      const name = placemarks[i].getElementsByTagName("name")[0]?.textContent;
      const description = placemarks[i].getElementsByTagName("description")[0]?.textContent;

      // POINT (Marker)
      const point = placemarks[i].getElementsByTagName("Point")[0];

      if (point) {
        const coordsEl = point.getElementsByTagName("coordinates")[0];
        if (coordsEl && coordsEl.textContent) {
          const coordText = coordsEl.textContent.trim();
          const [lng, lat] = coordText.split(",");
          this.addMarker(parseFloat(lat), parseFloat(lng), name, description);
        }
      }

      // POLYGON (Land)
      const polygon = placemarks[i].getElementsByTagName("Polygon")[0];

      if (polygon) {
        const coordsEl = polygon.getElementsByTagName("coordinates")[0];
        if (coordsEl && coordsEl.textContent) {
          const coordText = coordsEl.textContent.trim();
          const coords = coordText.split(" ");

          const path = coords.map(c => {
            const [lng, lat] = c.split(",");
            return {
              lat: parseFloat(lat),
              lng: parseFloat(lng)
            };
          });

          this.addPolygon(path, name, description);
        }
      }
    }
  }

  addMarker(lat: number, lng: number, name: string | undefined | null, description: string | undefined | null) {
    const marker = new google.maps.Marker({
      position: { lat, lng },
      map: this.map,
      icon: {
        url: 'assets/images/map-icon.svg',
        scaledSize: new google.maps.Size(28, 28)
      }
    });

    const info = new google.maps.InfoWindow();

    marker.addListener("click", () => {
      info.setContent(`<b>${name || 'No Name'}</b><br/>${description || ''}`);
      info.open(this.map, marker);
    });
  }

  addPolygon(path: any[], name: string | undefined | null, description: string | undefined | null) {
    const polygon = new google.maps.Polygon({
      paths: path,
      strokeColor: "#FFFF00", // Yellow border
      strokeOpacity: 1.0,
      strokeWeight: 2,
      fillColor: "#006400", // Dark green fill
      fillOpacity: 0.5,
      map: this.map
    });

    const info = new google.maps.InfoWindow();

    polygon.addListener("click", (e: any) => {
      info.setContent(`<b>${name || 'No Name'}</b><br/>${description || ''}`);
      info.setPosition(e.latLng);
      info.open(this.map);
    });
  }
}
