import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Output,
  inject,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SurveyService } from '../../services/survey.service';
import type { Survey } from '../../models/survey.model';
import type {
  SurveyQuestion,
  ResultQuestion,
} from '../../models/question.model';
import type { SurveyAnswer } from '../../models/answer.model';

/**
 * Manages the creation, validation and publication of surveys.
 */
@Component({
  selector: 'app-create-survey',
  imports: [FormsModule],
  templateUrl: './create-survey.html',
  styleUrl: './create-survey.scss',
})
export class CreateSurvey {
  private readonly surveyService = inject(SurveyService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly toastDuration = 5000;

  @Output() homeRequested = new EventEmitter<void>();
  @Output() surveyPublished = new EventEmitter<number>();

  private validationToastTimer?: ReturnType<typeof setTimeout>;
  private publishToastTimer?: ReturnType<typeof setTimeout>;
  private publishedSurvey?: Survey;
  private nextQuestionId = 1;
  private nextAnswerId = 1;

  surveyName = '';
  surveyEndDate = '';
  surveyCategory = '';
  surveyDescription = '';

  publishToastVisible = false;
  validationToastVisible = false;
  surveyCategoryOpen = false;

  surveyCategoryOptions = [
    'Team Activities',
    'Health & Wellness',
    'Gaming & Entertainment',
    'Education & Learning',
    'Lifestyle & Preferences',
    'Technology & Innovation',
  ];

  questions: SurveyQuestion[] = [this.createQuestion()];

  /**
   * Creates an empty question with two answers.
   *
   * @returns The initialized survey question.
   */
  private createQuestion(): SurveyQuestion {
    return {
      id: this.nextQuestionId++,
      text: '',
      multipleAnswers: false,
      answers: [
        this.createAnswer(),
        this.createAnswer(),
      ],
    };
  }

  /**
   * Adds a new question to the survey draft.
   */
  addQuestion(): void {
    this.questions.push(this.createQuestion());
  }

  /**
   * Removes a question while keeping at least one.
   *
   * @param questionId - The identifier of the question to remove.
   */
  removeQuestion(questionId: number): void {
    if (this.questions.length <= 1) return;
    this.questions = this.questions.filter(
      (question) => question.id !== questionId,
    );
  }

  /**
   * Creates an empty answer.
   *
   * @returns The initialized survey answer.
   */
  private createAnswer(): SurveyAnswer {
    return {
      id: this.nextAnswerId++,
      text: '',
    };
  }

  /**
   * Adds an answer while keeping a maximum of six.
   *
   * @param question - The question receiving the new answer.
   */
  addAnswer(question: SurveyQuestion): void {
    if (question.answers.length >= 6) return;
    question.answers.push(this.createAnswer());
  }

  /**
   * Removes an answer while keeping at least two.
   *
   * @param question - The question containing the answer.
   * @param answerId - The identifier of the answer to remove.
   */
  removeAnswer(
    question: SurveyQuestion,
    answerId: number,
  ): void {
    if (question.answers.length <= 2) return;
    question.answers = question.answers.filter(
      (answer) => answer.id !== answerId,
    );
  }

  /**
   * Converts an answer index into an alphabetical label.
   *
   * @param index - The zero-based answer index.
   * @returns The alphabetical answer label.
   */
  getAnswerLabel(index: number): string {
    let label = '';
    do {
      label = String.fromCharCode(65 + (index % 26)) + label;
      index = Math.floor(index / 26) - 1;
    } while (index >= 0);
    return label;
  }

  /**
   * Clears the survey name.
   */
  clearSurveyName(): void {
    this.surveyName = '';
  }

  /**
   * Clears the optional survey end date.
   */
  clearSurveyEndDate(): void {
    this.surveyEndDate = '';
  }

  /**
   * Clears the optional survey description.
   */
  clearSurveyDescription(): void {
    this.surveyDescription = '';
  }

  /**
   * Opens or closes the category dropdown.
   */
  toggleSurveyCategory(): void {
    this.surveyCategoryOpen = !this.surveyCategoryOpen;
  }

  /**
   * Selects a category and closes the dropdown.
   *
   * @param category - The selected survey category.
   */
  selectSurveyCategory(category: string): void {
    this.surveyCategory = category;
    this.surveyCategoryOpen = false;
  }

  /**
   * Validates and publishes the current survey draft.
   */
  showPublishToast(): void {
    if (this.publishToastVisible || !this.isDraftValid()) return;
    this.closeValidationToast();
    const survey = this.buildPublishedSurvey();
    this.surveyService.addSurvey(survey);
    this.publishedSurvey = survey;
    this.publishToastVisible = true;
    this.startPublishTimer();
  }

  /**
   * Starts the automatic publish notification timeout.
   */
  private startPublishTimer(): void {
    this.publishToastTimer = setTimeout(() => {
      this.closePublishToast();
      this.changeDetector.markForCheck();
    }, this.toastDuration);
  }

  /**
   * Closes the validation notification and clears its timer.
   */
  closeValidationToast(): void {
    clearTimeout(this.validationToastTimer);
    this.validationToastTimer = undefined;
    this.validationToastVisible = false;
  }

  /**
   * Displays a temporary validation notification.
   */
  private showValidationToast(): void {
    this.closeValidationToast();
    this.validationToastVisible = true;
    this.validationToastTimer = setTimeout(() => {
      this.closeValidationToast();
      this.changeDetector.markForCheck();
    }, this.toastDuration);
  }

  /**
   * Validates all required survey information and questions.
   *
   * @returns Whether the survey draft is valid.
   */
  private isDraftValid(): boolean {
    const valid = this.isSurveyInfoValid() &&
      this.isEndDateValid() &&
      this.questions.length > 0 &&
      this.questions.every((question) => this.isQuestionValid(question));
    if (!valid) this.showValidationToast();
    return valid;
  }

  /**
   * Validates the survey name, category and description.
   *
   * @returns Whether the survey information is valid.
   */
  private isSurveyInfoValid(): boolean {
    return this.isTextValid(this.surveyName, 40) &&
      this.surveyCategoryOptions.includes(this.surveyCategory) &&
      this.surveyDescription.length <= 250;
  }

  /**
   * Validates a question and its available answers.
   *
   * @param question - The question to validate.
   * @returns Whether the question is valid.
   */
  private isQuestionValid(question: SurveyQuestion): boolean {
    return this.isTextValid(question.text, 100) &&
      question.answers.length >= 2 &&
      question.answers.length <= 6 &&
      question.answers.every((answer) => this.isTextValid(answer.text, 50));
  }

  /**
   * Checks whether a required text meets its character limit.
   *
   * @param text - The text to validate.
   * @param maxLength - The maximum allowed character count.
   * @returns Whether the text is valid.
   */
  private isTextValid(text: string, maxLength: number): boolean {
    return text.trim().length > 0 && text.length <= maxLength;
  }

  /**
   * Returns the earliest allowed survey end date.
   *
   * @returns Today's date in YYYY-MM-DD format.
   */
  get minEndDate(): string {
    return this.surveyService.dateWithOffset(0);
  }

  /**
   * Checks whether the optional end date is valid.
   *
   * @returns Whether the end date is empty, today or in the future.
   */
  private isEndDateValid(): boolean {
    if (!this.surveyEndDate) return true;
    const date = new Date(this.surveyEndDate + 'T00:00:00');
    return Number.isFinite(date.getTime()) &&
      this.surveyEndDate >= this.minEndDate;
  }

  /**
   * Converts the current draft into a published survey.
   *
   * @returns The initialized published survey.
   */
  private buildPublishedSurvey(): Survey {
    return {
      id: this.surveyService.generateSurveyId(),
      title: this.surveyName.trim(),
      category: this.surveyCategory,
      description: this.surveyDescription.trim(),
      endDate: this.surveyEndDate,
      daysLeft: this.calculateDaysLeft(),
      status: 'active',
      questions: this.questions.map((question) => this.toResultQuestion(question)),
      completed: false,
    };
  }

  /**
   * Calculates the remaining days until the survey deadline.
   *
   * @returns The number of remaining days.
   */
  private calculateDaysLeft(): number {
    if (!this.surveyEndDate) return 0;
    const end = new Date(this.surveyEndDate + 'T23:59:59');
    return Math.max(
      0,
      Math.ceil((end.getTime() - Date.now()) / 86400000),
    );
  }

  /**
   * Converts a draft question into a published question.
   *
   * @param question - The draft question to convert.
   * @returns The initialized result question.
   */
  private toResultQuestion(question: SurveyQuestion): ResultQuestion {
    return {
      id: question.id,
      text: question.text.trim(),
      multipleAnswers: question.multipleAnswers,
      answers: question.answers.map((answer) => ({
        text: answer.text.trim(),
        votes: 0,
        selected: false,
      })),
    };
  }

  /**
   * Closes the publish notification and opens the published survey.
   */
  closePublishToast(): void {
    if (!this.publishToastVisible) return;
    this.clearPublishToast();
    if (!this.publishedSurvey) return;
    const id = this.publishedSurvey.id;
    this.resetDraft();
    this.surveyPublished.emit(id);
  }

  /**
   * Clears the publish notification and its timer.
   */
  private clearPublishToast(): void {
    clearTimeout(this.publishToastTimer);
    this.publishToastTimer = undefined;
    this.publishToastVisible = false;
  }

  /**
   * Resets the survey creation form.
   */
  private resetDraft(): void {
    this.surveyName = '';
    this.surveyEndDate = '';
    this.surveyCategory = '';
    this.surveyDescription = '';
    this.surveyCategoryOpen = false;
    this.questions = [this.createQuestion()];
    this.publishedSurvey = undefined;
  }

  /**
   * Closes the creation view and requests the home page.
   */
  goHome(): void {
    this.closeValidationToast();
    if (this.publishToastVisible) {
      this.clearPublishToast();
      this.resetDraft();
    }
    this.homeRequested.emit();
  }

  /**
   * Clears pending timers when the component is destroyed.
   */
  ngOnDestroy(): void {
    clearTimeout(this.validationToastTimer);
    clearTimeout(this.publishToastTimer);
  }
}