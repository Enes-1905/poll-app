import { Injectable } from '@angular/core';
import type { Survey } from '../models/survey.model';
import type { ResultQuestion } from '../models/question.model';
import {
  DEMO_SURVEYS,
  TEAM_QUESTIONS,
  GAMING_QUESTIONS,
  WELLNESS_QUESTIONS,
} from '../data/survey.data';

/**
 * Manages surveys, deadlines, categories and local storage.
 */
@Injectable({
  providedIn: 'root',
})
export class SurveyService {
  private readonly storageKey = 'poll-app-surveys-v1';
  private nextSurveyId = 7;

  surveys: Survey[] = DEMO_SURVEYS.map((survey) => ({ ...survey }));

  categories = [
    'All Surveys',
    'Team activities',
    'Gaming',
    'Healthy Lifestyle',
  ];

  /**
   * Initializes stored surveys and updates their deadlines.
   */
  constructor() {
    this.loadStoredSurveys();
    this.initializeDeadlines();
    this.saveSurveys();
  }

  /**
   * Initializes and updates the deadlines of all surveys.
   */
  private initializeDeadlines(): void {
    this.surveys.forEach((survey) => {
      if (survey.id <= 6 && !survey.endDate) {
        const offset = survey.id <= 3
          ? survey.daysLeft - 1
          : -survey.daysLeft - 1;
        survey.endDate = this.dateWithOffset(offset);
      }
      this.refreshSurveyDeadline(survey);
    });
  }

  /**
   * Creates a formatted date relative to today.
   *
   * @param offset - The number of days relative to today.
   * @returns The date in YYYY-MM-DD format.
   */
  dateWithOffset(offset: number): string {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
  }

  /**
   * Returns the deadline timestamp of a survey.
   *
   * @param survey - The survey to evaluate.
   * @returns The deadline timestamp or Infinity.
   */
  deadlineTime(survey: Survey): number {
    return survey.endDate
      ? new Date(survey.endDate + 'T23:59:59.999').getTime()
      : Infinity;
  }

  /**
   * Checks whether a survey has ended.
   *
   * @param survey - The survey to evaluate.
   * @returns Whether the survey has ended.
   */
  isPast(survey: Survey): boolean {
    return survey.status === 'past' ||
      this.deadlineTime(survey) <= Date.now();
  }

  /**
   * Updates the status and remaining days of a survey.
   *
   * @param survey - The survey to update.
   */
  private refreshSurveyDeadline(survey: Survey): void {
    const remaining = this.deadlineTime(survey) - Date.now();
    survey.status = this.isPast(survey) ? 'past' : 'active';
    survey.daysLeft = Number.isFinite(remaining)
      ? Math.max(0, Math.ceil(remaining / 86400000))
      : 0;
  }

  /**
   * Creates a survey copy with updated deadline information.
   *
   * @param survey - The original survey.
   * @returns The updated survey copy.
   */
  withCurrentDeadline(survey: Survey): Survey {
    const copy = { ...survey };
    this.refreshSurveyDeadline(copy);
    return copy;
  }

  /**
   * Loads previously saved surveys from local storage.
   */
  private loadStoredSurveys(): void {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (!stored) return;
      const surveys: Survey[] = JSON.parse(stored);
      if (!Array.isArray(surveys) || surveys.length < 6) return;
      this.surveys = surveys;
      this.restoreSurveyMetadata();
    } catch (error) {
      console.warn('Could not load saved surveys.', error);
    }
  }

  /**
   * Restores survey identifiers and available categories.
   */
  private restoreSurveyMetadata(): void {
    this.nextSurveyId =
      Math.max(6, ...this.surveys.map((survey) => survey.id)) + 1;
    this.surveys.forEach((survey) => {
      this.addCategory(survey.category);
    });
  }

  /**
   * Adds a category if it does not already exist.
   *
   * @param category - The category to add.
   */
  private addCategory(category: string): void {
    if (!this.categories.includes(category)) {
      this.categories.push(category);
    }
  }

  /**
   * Saves all surveys to local storage.
   */
  saveSurveys(): void {
    try {
      localStorage.setItem(
        this.storageKey,
        JSON.stringify(this.surveys),
      );
    } catch (error) {
      console.warn('Could not save surveys.', error);
    }
  }

  /**
   * Generates the next unique survey identifier.
   *
   * @returns The next available survey identifier.
   */
  generateSurveyId(): number {
    return this.nextSurveyId++;
  }

  /**
   * Adds and saves a newly published survey.
   *
   * @param survey - The published survey.
   */
  addSurvey(survey: Survey): void {
    this.surveys.push(survey);
    this.addCategory(survey.category);
    this.saveSurveys();
  }

  /**
   * Finds a survey and initializes its demo questions if needed.
   *
   * @param id - The survey identifier.
   * @returns The requested survey or undefined.
   */
  getSurvey(id: number): Survey | undefined {
    const survey = this.surveys.find((item) => item.id === id);
    if (!survey) return undefined;
    if (!survey.questions && id >= 1 && id <= 6) {
      this.prepareDemoSurvey(survey);
    }
    return survey.questions ? survey : undefined;
  }

  /**
   * Initializes the content of a demo survey.
   *
   * @param survey - The demo survey to initialize.
   */
  private prepareDemoSurvey(survey: Survey): void {
    if (survey.id === 2 || survey.id === 4) {
      this.prepareGamingSurvey(survey);
      return;
    }
    if (survey.id === 3 || survey.id === 5) {
      this.prepareWellnessSurvey(survey);
      return;
    }
    this.prepareTeamSurvey(survey);
  }

  /**
   * Initializes a gaming survey.
   *
   * @param survey - The gaming survey.
   */
  private prepareGamingSurvey(survey: Survey): void {
    survey.description =
      'Share your gaming preferences and help us discover what players enjoy most.';
    survey.questions = this.copyQuestions(GAMING_QUESTIONS);
  }

  /**
   * Initializes a wellness survey.
   *
   * @param survey - The wellness survey.
   */
  private prepareWellnessSurvey(survey: Survey): void {
    survey.description =
      'Share your everyday habits and preferences for a healthier lifestyle.';
    survey.questions = this.copyQuestions(WELLNESS_QUESTIONS);
  }

  /**
   * Initializes a team activity survey.
   *
   * @param survey - The team activity survey.
   */
  private prepareTeamSurvey(survey: Survey): void {
    survey.description =
      'We want to create team activities that everyone will enjoy – ' +
      'share your preferences and ideas in our survey to help us ' +
      'plan better experiences together.';
    survey.questions = this.copyQuestions(TEAM_QUESTIONS);
  }

  /**
   * Copies questions and answers to prevent shared voting state.
   *
   * @param questions - The original demo questions.
   * @returns Independent copies of the questions and answers.
   */
  private copyQuestions(questions: ResultQuestion[]): ResultQuestion[] {
    return questions.map((question) => ({
      ...question,
      answers: question.answers.map((answer) => ({ ...answer })),
    }));
  }
}
