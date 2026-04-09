// import { Component, OnInit } from '@angular/core';
// import { Router } from '@angular/router';
// import { ToastrService } from 'ngx-toastr';
// import { ApiService } from 'src/app/services/api.service';

// @Component({
//   selector: 'app-maps',
//   templateUrl: './maps.component.html',
//   styleUrls: ['./maps.component.scss'],
// })

// export class MapsComponent implements OnInit {
//   dataSourceplot: any;
//     // google maps zoom level
//     // zoom: number = 8;

//     // initial center position for the map
//     lat: number = 22.642688;
//     lng: number = 75.8284288;
// //   display: any;
//   center: google.maps.LatLngLiteral = {
//     // lat: 22.642688,
//     // lng: 75.8284288,
//     lat: 21.7679,
//     lng: 78.8718,
//   };
//   zoom = 5;
// //   DashboardData: any;

//   constructor(
//     private router: Router,
//     private _apiservice: ApiService,
//     private toastrService: ToastrService
//   ) {}

//   ngOnInit(): void {
//     this.loadmarkerApi();
//   }

// //   onTabChange(event: MatTabChangeEvent) {}

//   moveMap(event: google.maps.MapMouseEvent) {
//     if (event.latLng != null) this.center = event.latLng.toJSON();
//   }

//   openInfoWindow(marker: MapMarker) {
//     // this is called when the marker is clicked.
//     this.infoWindow.open(marker);
//   }

//   move(event: google.maps.MapMouseEvent) {
//     if (event.latLng != null) this.display = event.latLng.toJSON();
//   }

//   loadmarkerApi() {
//     this._apiservice.getallplot().subscribe((res: any) => {
//       this.dataSourceplot = res.data;
//       for (let index = 0; index < res.data.length; index++) {
//         const element = res.data[index].plotBoundries;
//         console.log(element);
//       }
//       console.log(this.dataSourceplot);
//     });
//   }
// }

import { Component, OnInit, ViewChild } from '@angular/core';
import { GoogleMap, MapInfoWindow, MapMarker } from '@angular/google-maps';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';

@Component({
  selector: 'app-maps',
  templateUrl: './maps.component.html',
  styleUrls: ['./maps.component.scss'],
})
export class MapsComponent implements OnInit {
  loading = false;
  @ViewChild(GoogleMap, { static: false }) map: GoogleMap;
  @ViewChild(MapInfoWindow, { static: false }) infoWindow: MapInfoWindow;
  mapZoom = 5;
  mapCenter: google.maps.LatLng;
  dataSourceplot: any;
  lat: number = 21.7679;
  lng: number = 78.8718;

  mapOptions: google.maps.MapOptions = {
    mapTypeId: google.maps.MapTypeId.ROADMAP,
    zoomControl: true,
    scrollwheel: false,
    disableDoubleClickZoom: true,
    maxZoom: 20,
    minZoom: 4,
  };

  markerInfoContent = '';
  markerOptions: google.maps.MarkerOptions = {
    draggable: false,
    animation: google.maps.Animation.DROP,
  };

  constructor(private toastr: ToastrService, private _apiservice: ApiService) {}

  ngOnInit() {
    this.getCurrentLocation();
    this.loadmarkerApi();
  }

  mapClicked(event: MouseEvent) {

  }

  // openInfoWindow(event: MapMarker) {
  //   this.infoWindow.open(marker);
  //   this.loadmarkerApi();
  // }

  loadmarkerApi() {
    this._apiservice.getallplot().subscribe((res: any) => {
      this.dataSourceplot = res.data;
      for (let index = 0; index < res.data.length; index++) {
        const element = res.data[index].plotBoundries;
        console.log(element);
      }
      console.log(this.dataSourceplot);
    });
  }

  getCurrentLocation() {
    this.loading = true;
    navigator.geolocation.getCurrentPosition(
      (position: GeolocationPosition) => {
        this.loading = false;
        const point: google.maps.LatLngLiteral = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        this.mapCenter = new google.maps.LatLng(point);
        this.map.panTo(point);

        this.markerInfoContent = "I'm here!";

        this.markerOptions = {
          draggable: false,
          animation: google.maps.Animation.DROP,
        };
      },
      (error) => {
        this.loading = false;

        if (error.PERMISSION_DENIED) {
          this.toastr.error("Couldn't get your location", 'Permission denied');
        } else if (error.POSITION_UNAVAILABLE) {
          this.toastr.error(
            "Couldn't get your location",
            'Position unavailable'
          );
        } else if (error.TIMEOUT) {
          this.toastr.error("Couldn't get your location", 'Timed out');
        } else {
          this.toastr.error(error.message, `Error: ${error.code}`);
        }
      },
      { enableHighAccuracy: true }
    );
  }
}
