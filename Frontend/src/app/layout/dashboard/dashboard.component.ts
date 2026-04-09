import { Component, OnInit, ViewChild } from '@angular/core';
import { GoogleMap, MapInfoWindow } from '@angular/google-maps';
import { MatTabChangeEvent } from '@angular/material/tabs';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { UserService } from 'src/app/services/helper/user.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  display: any;
  DashboardData: any;
  dataSourceplot: any;
  loading = false;
  @ViewChild(GoogleMap, { static: false }) map: GoogleMap;
  @ViewChild(MapInfoWindow, { static: false }) infoWindow: MapInfoWindow;
  zoom : number;
  public markers: any[];
  public mark: any[];
  mapCenter: google.maps.LatLng;
  // {center: new google.maps.LatLng(this.latitute, this.longitute),zoom:13,};
  // mapCenter: {lat: 37.421995, lng: -122.084092};
  lat:  any;
  lng:  any;
  plotData: any = [];

  mapOptions: google.maps.MapOptions = {
    mapTypeId: google.maps.MapTypeId.ROADMAP,
    // zoomControl: true,
    // scrollwheel: false,
    // disableDoubleClickZoom: true,
    maxZoom: 12,
    minZoom: 2,
  };

  markerInfoContent = '';
  markerOptions: google.maps.MarkerOptions = {
    draggable: false,
    animation: google.maps.Animation.DROP,
  };

  
  constructor(
    private router: Router,
    private _apiservice : ApiService,
    private toastrService: ToastrService,
    private user: UserService
  ) {
    this.markers = [];
    this.mark = [];
    this.zoom = 6;
  }

  ngOnInit(): void {
    // this.markerfunction();
    this.getallPlotApifunction();
    this.loadData();
    this.user.getPosition().then((pos: any) => {
      this.lat = pos.lat;
      this.lng = pos.lng;
    });
  }


  markerfunction() {
    // this.getallPlotApifunction();
    // this.markers.push({
    //   position: {
    //     lat: 11.155652643268542,
    //     lng: 85.59674196690321
    //   },
    //   label: {
    //     color: "black",
    //     text: "MRV"
    //   }
    // });

    // this.markers.push({
    //   position: {
    //     lat: 11.155652643268542,
    //     lng: 85.59674196690321
    //   },
    //   // label: {
    //   //   color: "black",
    //   //   text: "MRV"
    //   // }
    // });

    // this.markers.push({
    //   position: {
    //     lat: 14.155533174262388,
    //     lng: 76.5967392846942
    //   },
    //   // label: {
    //   //   color: "black",
    //   //   text: "MRV"
    //   // }
    // });

    // this.markers.push({
    //   position: {
    //     lat: 18.15551437,
    //     lng: 83.596527
    //   },
    //   // label: {
    //   //   color: "black",
    //   //   text: "MRV",
    //   //   font: "15px"
    //   // }
    // });

    // this.markers.push({
    //   position: {
    //     lat: 18.75454541,
    //     lng: 75.45698752
    //   },
    //   // label: {
    //   //   color: "black",
    //   //   text: "MRV",
    //   //   font: "15px"
    //   // }
    // });

    // this.markers.push({
    //   position: {
    //     lat: 20.75454541,
    //     lng: 70.45698752
    //   },
    //   // label: {
    //   //   color: "black",
    //   //   text: "MRV",
    //   //   font: "15px"
    //   // }
    // });
  }
  

  firstLat: any;
  firstLong: any;

  getallPlotApifunction() {
    this._apiservice.getallplot().subscribe((res: any) => {
      this.plotData = res.data;
      console.log(this.plotData);
      for (let index = 0; index < this.plotData.length; index++) {
        const element = this.plotData[index];
        // let position = {
        //   lati : parseFloat(element.latitude),
        //   long : parseFloat(element.longitude)   
        // }
        // this.getallPlotApifunction();
        this.markers.push({
          position: {
            lat: parseFloat(element.latitude),
            lng: parseFloat(element.longitude)  
          },
          // label: {
          //   color: "black",
          //   text: "MRV"
          // },
          icon: {
            // url: 'https://storage.googleapis.com/spatialized-io-assets/logos/spatialized-logo.png',
            url: 'assets/images/map-marker.png',
            scaledSize: new google.maps.Size(28, 28),
            // anchor: new google.maps.Point(18, 18),
          },
        });
        // this.firstLat = parseFloat(element.latitude);
        // this.firstLong = parseFloat(element.longitude);
        // this.markers.push(position);
        // console.log(position)
        console.log(this.markers)
        // console.log(this.firstLong)
      }
    });
  }

  onTabChange(event: MatTabChangeEvent) {
  }
  
  loadData() {
    this._apiservice.getDashboardData().subscribe((res: any) => {
      this.DashboardData = res.data;
      console.log(this.DashboardData);
    });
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

  // getCurrentLocation() {
  //   this.loading = true;
  //   navigator.geolocation.getCurrentPosition(
  //     (position: GeolocationPosition) => {
  //       this.loading = false;
  //       const point: google.maps.LatLngLiteral = {
  //         lat: position.coords.latitude,
  //         lng: position.coords.longitude,
  //       };

  //       this.mapCenter = new google.maps.LatLng(point);
  //       this.map.panTo(point);

  //       this.markerInfoContent = "I'm here!";

  //       this.markerOptions = {
  //         draggable: false,
  //         animation: google.maps.Animation.DROP,
  //       };
  //     },
  //     (error) => {
  //       this.loading = false;

  //       if (error.PERMISSION_DENIED) {
  //         this.toastrService.error("Couldn't get your location", 'Permission denied');
  //       } else if (error.POSITION_UNAVAILABLE) {
  //         this.toastrService.error(
  //           "Couldn't get your location",
  //           'Position unavailable'
  //         );
  //       } else if (error.TIMEOUT) {
  //         this.toastrService.error("Couldn't get your location", 'Timed out');
  //       } else {
  //         this.toastrService.error(error.message, `Error: ${error.code}`);
  //       }
  //     },
  //     { enableHighAccuracy: true }
  //   );
  // }

}
