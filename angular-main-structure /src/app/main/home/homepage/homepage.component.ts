import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, ViewChild } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { NzCarouselComponent, NzCarouselModule } from 'ng-zorro-antd/carousel';
import { combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';

type ApiResponse<T> = {
  data: T;
  success: boolean;
  totalItems: number;
  errorCode?: string | null;
};

type Banner = {
  id: number;
  title: string;
  imageLink: string;
  link: string;
  priority: number;
  status: number;
};

type Category = {
  id: number;
  code: string;
  name: string;
  selected: boolean;
  status: number;
};

type LinkRecord = {
  id: number;
  facebook: string;
  youtube: string;
  googlePlus: string;
  introductionYoutube: string;
};

type Video = {
  id: number;
  title: string;
  link: string;
  priority: number;
  status: number;
};

type Catalogue = {
  id: number;
  code: string;
  name: string;
  selected: boolean;
  status: number;
};

type Article = {
  id: number;
  code: string;
  title: string;
  description: string;
  imageLink: string;
  views: number;
  createdDate: string;
  category?: {
    code: string;
    name: string;
  };
};

@Component({
  selector: 'app-homepage',
  standalone: true,
  imports: [CommonModule, NzCarouselModule],
  templateUrl: './homepage.component.html',
  styleUrl: './homepage.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomepageComponent {
  private http = inject(HttpClient);
  private sanitizer = inject(DomSanitizer); // Inject Sanitizer để xử lý bảo mật URL

  @ViewChild('myCarousel', { static: false }) myCarousel?: NzCarouselComponent;

  banners$ = this.http.get<ApiResponse<Banner[]>>('/rest/banner').pipe(
    map((res) => (res.data ?? []).filter((item) => item.status === 1)),
    map((items) => items.sort((a, b) => a.priority - b.priority)),
  );

  categories$ = this.http.get<ApiResponse<Category[]>>('/rest/category').pipe(
    map((res) => (res.data ?? []).filter((item) => item.status === 1 && item.selected)),
    map((items) => items.sort((a, b) => a.name.localeCompare(b.name))),
  );

  catalogues$ = this.http.get<ApiResponse<Catalogue[]>>('/rest/catalogue').pipe(
    map((res) => (res.data ?? []).filter((item) => item.status === 1)),
    map((items) => items.sort((a, b) => Number(b.selected) - Number(a.selected))),
  );

  links$ = this.http.get<ApiResponse<LinkRecord[]>>('/rest/link').pipe(
    map((res) => res.data ?? []),
    map((items) => items[0] ?? null),
  );

  videos$ = this.http.get<ApiResponse<Video[]>>('/rest/video').pipe(
    map((res) => (res.data ?? []).filter((item) => item.status === 1)),
    map((items) => items.sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0))),
  );

  // Xử lý video URL an toàn để hiển thị trên Iframe
  videoEmbedUrl$ = combineLatest([this.videos$, this.links$]).pipe(
    map(([videos, link]) => {
      const targetLink = videos[0]?.link ?? link?.introductionYoutube;
      return this.getSafeEmbedUrl(targetLink);
    })
  );

  articles$ = this.http
    .get<ApiResponse<Article[]>>('/rest/article', {
      params: new HttpParams({
        fromObject: {
          start: '0',
          limit: '6',
        },
      }),
    })
    .pipe(map((res) => res.data ?? []));

  getProgramClass(index: number): string {
    const classes = [
      'program--blue',
      'program--violet',
      'program--pink',
      'program--orange',
      'program--teal'
    ];
    return classes[index] || 'program--blue';
  }

  // Chuyển đổi link YouTube thường sang link Embed và bọc bằng Sanitizer
  private getSafeEmbedUrl(link?: string): SafeResourceUrl {
    if (!link) {
      return this.sanitizer.bypassSecurityTrustResourceUrl('');
    }

    const match = link.match(/(?:youtu\.be\/|v=)([\w-]{6,})/);
    let finalUrl = link;

    if (match?.[1]) {
      finalUrl = `https://www.youtube.com/embed/${match[1]}`;
    }

    // Trả về định dạng SafeResourceUrl để Angular cho phép hiển thị iframe
    return this.sanitizer.bypassSecurityTrustResourceUrl(finalUrl);
  }

  onNext(): void {
    this.myCarousel?.next();
  }

  onPre(): void {
    this.myCarousel?.pre();
  }
}