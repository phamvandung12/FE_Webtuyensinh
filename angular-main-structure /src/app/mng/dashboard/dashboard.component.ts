import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CkeEditorComponent } from '@component-shared/cke-editor/cke-editor.component';
import { UploadFileComponent } from '@component-shared/upload-file-id/upload-file.component';
import { UrlConstant } from '@constants/url.constant';
import langDataEn from '@languages/en.json';
import langDataVi from '@languages/vi.json';
import { FileService } from '@services/common/file.service';
import { LatexService } from '@services/common/latex.service';
import { BreadCrumb } from '@widget/breadcrumb/breadcrumb.model';
import { BreadcrumbComponent } from '@widget/breadcrumb/breadcumb.component';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    NzGridModule,
    NzModalModule,
    NzButtonModule,
    FormsModule,
    BreadcrumbComponent,
    UploadFileComponent,
    CkeEditorComponent,
    RouterLink,
  ],
})
export class DashboardComponent implements OnInit {
  private fbd = inject(FormBuilder);
  private fileSvc = inject(FileService);
  latexSvc = inject(LatexService);
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);
  readonly UrlConstant = UrlConstant;

  // Ngon ngu hien thi //////////
  langData: Record<string, string> = (localStorage.getItem('language') === 'en' ? langDataEn : langDataVi).MNG.DASHBOARD;
  ///////////////////////////////

  breadcrumbObj: BreadCrumb = new BreadCrumb({
    heading: this.langData.DASHBOARD,
    listBreadcrumb: [
      {
        title: this.langData.DANH_MUC,
        link: UrlConstant.ROUTE.MANAGEMENT.CATEGORIES,
      },
    ],
  });

  ckeData = 'đề bài: &lt;la-tex&gt;\\( \\exp \\biggl( 2x \\biggl( 1 - \\frac{\\hat{r}}{2x\\mu} - \\log \\frac{\\hat{r}}{2x\\mu} \\biggl) \\biggl) \\)&lt;/la-tex&gt;';

  // Upload file /////////////////////////////////////////
  setListIdFileToForm = this.fileSvc.setListIdFileToForm;
  setIdFileToForm = this.fileSvc.setIdFileToForm;
  extractFileFromListId = this.fileSvc.extractFileFromListId;
  // End Upload file //////////////////////////////////////

  exampleForm!: FormGroup;

  counts: Record<string, number> = {
    articles: 0,
    categories: 0,
    videos: 0,
    catalogues: 0,
    banners: 0,
    links: 0,
    accounts: 0,
  };

  constructor() {
    this.latexSvc.loadScript();
  }

  // Prevent reaload page
  // @HostListener('window:beforeunload', ['$event'])
  // beforeUnloadHander(e: BeforeUnloadEvent) {
  //   const confirmationMessage = '-';
  //   e.returnValue = confirmationMessage;
  //   return confirmationMessage;
  // }
  // // Prevent change router
  // canDeactivate(): Promise<boolean> {
  //   return new Promise(resolve => {
  //     this.nzModalSvc.confirm({
  //       nzTitle: 'Are you sure to leave this page?<br>Changes you made may not be saved.',
  //       nzOnOk: () => resolve(true),
  //       nzOnCancel: () => resolve(false),
  //     });
  //   });
  // }

  ngOnInit(): void {
    this.exampleForm = this.fbd.group({
      fieldOneFile: ['1', [Validators.required]],
      fieldMultiFile: [['1', '2'], [Validators.required]],
      dataCke: [''],
    });

    this.loadCounts();
  }

  viewFormValue() {
    console.log('FORM VALUE', this.exampleForm.value);
  }

  patchFormValue() {
    this.exampleForm.patchValue({
      dataCke: 'New CKEditor data',
    });
  }

  private countFromResponse(res: any): number {
    if (!res) return 0;
    if (Array.isArray(res)) return res.length;
    if (res.data && Array.isArray(res.data)) return res.data.length;
    return 0;
  }

  private loadCounts(): void {
    const calls = {
      articles: this.http.get('/rest/article'),
      categories: this.http.get('/rest/category'),
      videos: this.http.get('/rest/video'),
      catalogues: this.http.get('/rest/catalogue'),
      banners: this.http.get('/rest/banner'),
      links: this.http.get('/rest/link'),
      accounts: this.http.get('/rest/account'),
    } as const;

    forkJoin(calls).subscribe({
      next: (res) => {
        this.counts.articles = this.countFromResponse(res.articles);
        this.counts.categories = this.countFromResponse(res.categories);
        this.counts.videos = this.countFromResponse(res.videos);
        this.counts.catalogues = this.countFromResponse(res.catalogues);
        this.counts.banners = this.countFromResponse(res.banners);
        this.counts.links = this.countFromResponse(res.links);
        this.counts.accounts = this.countFromResponse(res.accounts);
        this.cdr.detectChanges();
      },
      error: () => {
        // ignore errors on dashboard counts
      },
    });
  }
}
