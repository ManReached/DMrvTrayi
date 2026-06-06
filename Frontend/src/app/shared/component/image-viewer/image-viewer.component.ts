import { Component, OnInit, OnDestroy, HostListener, ViewChild, ElementRef } from '@angular/core';
import { ImageViewerService, ImageViewerState } from '../../services/image-viewer.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-image-viewer',
  templateUrl: './image-viewer.component.html',
  styleUrls: ['./image-viewer.component.scss']
})
export class ImageViewerComponent implements OnInit, OnDestroy {
  @ViewChild('imageElement') imageElement!: ElementRef<HTMLImageElement>;
  
  state: ImageViewerState = { isOpen: false, images: [], currentIndex: 0 };
  private sub!: Subscription;

  // Transform states
  scale = 1;
  translateX = 0;
  translateY = 0;
  
  // Drag states
  isDragging = false;
  startX = 0;
  startY = 0;
  
  // Fullscreen state
  isFullscreen = false;

  constructor(public viewerService: ImageViewerService) {}

  ngOnInit() {
    this.sub = this.viewerService.state$.subscribe(state => {
      this.state = state;
      if (state.isOpen) {
        this.resetTransform();
      }
    });
  }

  ngOnDestroy() {
    if (this.sub) {
      this.sub.unsubscribe();
    }
  }

  close() {
    this.viewerService.close();
    if (this.isFullscreen) {
      this.toggleFullscreen();
    }
  }

  next(event?: Event) {
    if (event) event.stopPropagation();
    this.viewerService.next();
    this.resetTransform();
  }

  previous(event?: Event) {
    if (event) event.stopPropagation();
    this.viewerService.previous();
    this.resetTransform();
  }

  zoomIn(event?: Event) {
    if (event) event.stopPropagation();
    this.scale = Math.min(this.scale + 0.25, 4);
  }

  zoomOut(event?: Event) {
    if (event) event.stopPropagation();
    this.scale = Math.max(this.scale - 0.25, 0.5);
  }

  resetTransform(event?: Event) {
    if (event) event.stopPropagation();
    this.scale = 1;
    this.translateX = 0;
    this.translateY = 0;
  }

  toggleFullscreen(event?: Event) {
    if (event) event.stopPropagation();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => {
        this.isFullscreen = true;
      }).catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        this.isFullscreen = false;
      }
    }
  }

  getTransform() {
    return `translate(${this.translateX}px, ${this.translateY}px) scale(${this.scale})`;
  }

  // --- Mouse / Touch Event Handlers for Drag & Pan ---
  
  onMouseDown(event: MouseEvent) {
    event.preventDefault(); // Prevent default dragging of image
    this.isDragging = true;
    this.startX = event.clientX - this.translateX;
    this.startY = event.clientY - this.translateY;
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent) {
    if (!this.isDragging || !this.state.isOpen) return;
    this.translateX = event.clientX - this.startX;
    this.translateY = event.clientY - this.startY;
  }

  @HostListener('document:mouseup')
  onMouseUp() {
    this.isDragging = false;
  }

  onWheel(event: WheelEvent) {
    event.preventDefault();
    if (event.deltaY < 0) {
      this.zoomIn();
    } else {
      this.zoomOut();
    }
  }

  // --- Keyboard navigation ---
  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (!this.state.isOpen) return;

    if (event.key === 'Escape') {
      this.close();
    } else if (event.key === 'ArrowRight') {
      this.next();
    } else if (event.key === 'ArrowLeft') {
      this.previous();
    } else if (event.key === '=' || event.key === '+') {
      this.zoomIn();
    } else if (event.key === '-') {
      this.zoomOut();
    }
  }
}
