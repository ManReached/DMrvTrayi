import { Component, OnInit , QueryList, ViewChild, ViewChildren } from '@angular/core';
import { ApiService } from 'src/app/services/api.service';
import { MapInfoWindow, MapMarker } from "@angular/google-maps";

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  @ViewChildren(MapInfoWindow) infoWindowsView: QueryList<MapInfoWindow>;
  @ViewChild(MapInfoWindow, { static: false }) infoWindow: MapInfoWindow;

  firstLat: any;
  firstLong: any;
  DashboardData: any;
  userName: string = 'User';
  dataSourceplot: any;
  loading = false;
  public markers: any[];
  public mark: any[];
  mapCenter: google.maps.LatLng;
  plotData: any = [];
  infoWindows: MapInfoWindow[] = [];

  mapOptions: google.maps.MapOptions = {
    mapTypeId: google.maps.MapTypeId.ROADMAP,
    center: { lat: 22.6379589, lng: 75.8432163 },
    zoom: 5,
  };

  infoContent = '';

  constructor(private _apiservice: ApiService) {
    this.markers = [];
    this.mark = [];
  }

  //ngOninit Function
  ngOnInit(): void {
    try {
      const raw = localStorage.getItem('user') || localStorage.getItem('userDetails');
      if (raw) {
        const parsed = JSON.parse(raw);
        this.userName = parsed?.data?.fullName || parsed?.fullName || 'User';
      }
    } catch (e) {
      console.error('Error parsing user data', e);
    }
    
    this.getallPlotApifunction();
    this.loadData();
    this.loadDashboardOverview();
  }

  // get All Plot with marker APIs Function 
  getallPlotApifunction() {
    this._apiservice.getallplot().subscribe((res: any) => {
      this.plotData = res.data;
      for (let index = 0; index < this.plotData.length; index++) {
        const element = this.plotData[index];
        this.markers.push({
          position: {
            lat: parseFloat(element.latitude),
            lng: parseFloat(element.longitude),
          },
          icon: {
            url: 'assets/images/map-icon.svg',
            scaledSize: new google.maps.Size(28, 28),
          },
          datas: {
            p : element.landmarkOrAddress,
          }
        });
      }
    });
  }

  // get All count APIs Function
  loadData() {
    this._apiservice.getDashboardData().subscribe((res: any) => {
      this.DashboardData = res.data;
    });
  }

  dashboardOverviewData: any = null;
  overviewLoading: boolean = false;

  loadDashboardOverview() {
    this.overviewLoading = true;
    this._apiservice.getDashboardOverview().subscribe({
      next: (res: any) => {
        if (res && res.status) {
          this.dashboardOverviewData = res.data;
        }
        this.overviewLoading = false;
      },
      error: (err) => {
        console.error('Error fetching dashboard overview', err);
        this.overviewLoading = false;
      }
    });
  }

  calculatePercentage(part: number, total: number): string {
    if (!total || total === 0) return '0.00';
    return ((part / total) * 100).toFixed(2);
  }

  public openInfoWindow(marker: MapMarker,content: any) {
    console.log(marker);
    // console.log(infoWindow);
    this.infoContent = content; // Set info window content
    this.infoWindow.open(marker);
  }  

  // openInfo(marker: MapMarker, content) {
  //   this.infoContent = content;
  //   this.infoWindow.open(marker);
  // }

  // mapClick(event: MouseEvent) {
  //   this.center = event.latLng.toJSON(); // Update the map center to the clicked position
  //   this.infoContent = `Clicked Location: ${event.latLng.lat()}, ${event.latLng.lng()}`; // Set info window content
  // }
}
