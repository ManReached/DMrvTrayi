import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ImageItem {
  url: string;
  label?: string;
}

export interface ImageViewerState {
  isOpen: boolean;
  images: ImageItem[];
  currentIndex: number;
}

@Injectable({
  providedIn: 'root'
})
export class ImageViewerService {
  private state = new BehaviorSubject<ImageViewerState>({
    isOpen: false,
    images: [],
    currentIndex: 0
  });

  state$ = this.state.asObservable();

  open(images: ImageItem[], startIndex: number = 0) {
    this.state.next({
      isOpen: true,
      images,
      currentIndex: startIndex
    });
    // Prevent background scrolling
    document.body.style.overflow = 'hidden';
  }

  close() {
    this.state.next({
      isOpen: false,
      images: [],
      currentIndex: 0
    });
    // Restore background scrolling
    document.body.style.overflow = '';
  }

  next() {
    const current = this.state.value;
    if (current.images.length > 0) {
      const nextIndex = (current.currentIndex + 1) % current.images.length;
      this.state.next({ ...current, currentIndex: nextIndex });
    }
  }

  previous() {
    const current = this.state.value;
    if (current.images.length > 0) {
      const prevIndex = (current.currentIndex - 1 + current.images.length) % current.images.length;
      this.state.next({ ...current, currentIndex: prevIndex });
    }
  }
}
