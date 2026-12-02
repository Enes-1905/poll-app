import { Component, EventEmitter, Output, inject } from '@angular/core';
import { SurveyService } from '../../services/survey.service';
import type { Survey } from '../../models/survey.model';

/**
 * Displays the survey overview, category filters and highlight carousel.
 */
@Component({
  selector: 'app-home',
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private readonly surveyService = inject(SurveyService);

  @Output() createRequested = new EventEmitter<void>();
  @Output() surveyRequested = new EventEmitter<number>();

  activeTab: 'active' | 'past' = 'active';
  categoriesOpen = false;
  selectedCategory = 'All Surveys';

  carouselDragging = false;
  private carouselPointerId: number | null = null;
  private carouselStartX = 0;
  private carouselStartScroll = 0;
  private carouselMoved = false;

  /**
   * Returns all available survey categories.
   *
   * @returns The available categories.
   */
  get categories(): string[] {
    return this.surveyService.categories;
  }

  /**
   * Returns the three active surveys with the nearest deadlines.
   *
   * @returns The sorted highlight surveys.
   */
  get highlightSurveys(): Survey[] {
    return this.surveyService.surveys
      .filter((survey) => !this.surveyService.isPast(survey) && survey.endDate)
      .sort((a, b) =>
        this.surveyService.deadlineTime(a) -
        this.surveyService.deadlineTime(b),
      )
      .slice(0, 3)
      .map((survey) => this.surveyService.withCurrentDeadline(survey));
  }

  /**
   * Returns surveys matching the selected tab and category.
   *
   * @returns The filtered surveys.
   */
  get filteredSurveys(): Survey[] {
    return this.surveyService.surveys
      .filter((survey) => this.matchesFilters(survey))
      .map((survey) => this.surveyService.withCurrentDeadline(survey));
  }

  /**
   * Checks whether a survey matches the current filters.
   *
   * @param survey - The survey to evaluate.
   * @returns Whether the survey matches both filters.
   */
  private matchesFilters(survey: Survey): boolean {
    const status = this.surveyService.isPast(survey) ? 'past' : 'active';
    const matchesTab = status === this.activeTab;
    const matchesCategory =
      this.selectedCategory === 'All Surveys' ||
      survey.category === this.selectedCategory;
    return matchesTab && matchesCategory;
  }

  /**
   * Changes the active survey tab.
   *
   * @param tab - The tab to display.
   */
  setTab(tab: 'active' | 'past'): void {
    this.activeTab = tab;
  }

  /**
   * Opens or closes the category dropdown.
   */
  toggleCategories(): void {
    this.categoriesOpen = !this.categoriesOpen;
  }

  /**
   * Selects a category and closes the dropdown.
   *
   * @param category - The selected category.
   */
  selectCategory(category: string): void {
    this.selectedCategory = category;
    this.categoriesOpen = false;
  }

  /**
   * Requests navigation to the survey creation component.
   */
  createSurvey(): void {
    this.createRequested.emit();
  }

  /**
   * Requests navigation to a selected survey.
   *
   * @param id - The selected survey identifier.
   */
  openSurvey(id: number): void {
    this.surveyRequested.emit(id);
  }

  /**
   * Initializes mouse dragging on the highlight carousel.
   *
   * @param event - The pointer event starting the drag.
   */
  startCarouselDrag(event: PointerEvent): void {
    const carousel = event.currentTarget as HTMLElement;
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    this.carouselMoved = false;
    if (carousel.scrollWidth <= carousel.clientWidth) return;
    this.carouselPointerId = event.pointerId;
    this.carouselStartX = event.clientX;
    this.carouselStartScroll = carousel.scrollLeft;
  }

  /**
   * Updates the carousel position during mouse dragging.
   *
   * @param event - The pointer movement event.
   */
  moveCarouselDrag(event: PointerEvent): void {
    if (this.carouselPointerId !== event.pointerId) return;
    const carousel = event.currentTarget as HTMLElement;
    const distance = event.clientX - this.carouselStartX;
    if (!this.carouselMoved && Math.abs(distance) < 6) return;
    this.carouselMoved = true;
    this.carouselDragging = true;
    carousel.classList.add('is-dragging');
    carousel.setPointerCapture(event.pointerId);
    carousel.scrollLeft = this.carouselStartScroll - distance;
    event.preventDefault();
  }

  /**
   * Ends the current carousel drag and releases the pointer.
   *
   * @param event - The pointer event ending the drag.
   */
  endCarouselDrag(event: PointerEvent): void {
    if (this.carouselPointerId !== event.pointerId) return;
    const carousel = event.currentTarget as HTMLElement;
    this.carouselPointerId = null;
    this.carouselDragging = false;
    carousel.classList.remove('is-dragging');
    if (carousel.hasPointerCapture(event.pointerId)) {
      carousel.releasePointerCapture(event.pointerId);
    }
  }

  /**
   * Ends an inactive drag when the pointer leaves the carousel.
   *
   * @param event - The pointer leave event.
   */
  leaveCarouselDrag(event: PointerEvent): void {
    if (!this.carouselDragging) this.endCarouselDrag(event);
  }

  /**
   * Opens a highlight survey unless the click follows a drag.
   *
   * @param event - The mouse click event.
   * @param id - The selected survey identifier.
   */
  openHighlightSurvey(event: MouseEvent, id: number): void {
    if (this.carouselMoved && event.detail !== 0) {
      this.carouselMoved = false;
      return;
    }
    this.openSurvey(id);
  }
}