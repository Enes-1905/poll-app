import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the home page title', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-home h1')?.textContent)
      .toContain('Collect Feedback,');
  });

  it('should open the survey creation page', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.createSurvey();
    expect(app.currentPage).toBe('create-survey');
  });

  it('should return to the home page', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.createSurvey();
    app.goHome();
    expect(app.currentPage).toBe('home');
  });
});