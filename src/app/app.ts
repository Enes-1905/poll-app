import { Component, ViewChild, inject } from '@angular/core';
import { Home } from './components/home/home';
import { CreateSurvey } from './components/create-survey/create-survey';
import { SingleSurvey } from './components/single-survey/single-survey';
import { SurveyService } from './services/survey.service';
import type { Survey } from './models/survey.model';

/**
 * Coordinates navigation between the survey components.
 */
@Component({
  selector: 'app-root',
  imports: [Home, CreateSurvey, SingleSurvey],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly surveyService = inject(SurveyService);

  @ViewChild(Home) private homeComponent?: Home;

  currentPage: 'home' | 'create-survey' | 'single-survey' = 'home';
  currentSurvey?: Survey;

  /**
   * Opens the survey creation page.
   */
  createSurvey(): void {
    this.currentPage = 'create-survey';
  }

  /**
   * Returns to the home page.
   */
  goHome(): void {
    this.currentPage = 'home';
  }

  /**
   * Opens an existing survey.
   *
   * @param id - The identifier of the selected survey.
   */
  openSurvey(id: number): void {
    const survey = this.surveyService.getSurvey(id);
    if (!survey) return;
    this.currentSurvey = survey;
    this.currentPage = 'single-survey';
  }

  /**
   * Opens a newly published survey and resets the home filters.
   *
   * @param id - The identifier of the published survey.
   */
  openPublishedSurvey(id: number): void {
    this.resetHomeFilters();
    this.openSurvey(id);
  }

  /**
   * Restores the default home page filters.
   */
  private resetHomeFilters(): void {
    if (!this.homeComponent) return;
    this.homeComponent.activeTab = 'active';
    this.homeComponent.selectedCategory = 'All Surveys';
  }
}