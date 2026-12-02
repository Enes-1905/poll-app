import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { SurveyService } from '../../services/survey.service';
import type { Survey } from '../../models/survey.model';
import type { ResultQuestion } from '../../models/question.model';
import type { ResultAnswer } from '../../models/answer.model';

/**
 * Displays individual surveys and manages voting and results.
 */
@Component({
  selector: 'app-single-survey',
  templateUrl: './single-survey.html',
  styleUrl: './single-survey.scss',
})
export class SingleSurvey {
  private readonly surveyService = inject(SurveyService);

  @Input({ required: true }) survey!: Survey;
  @Output() homeRequested = new EventEmitter<void>();
@Output() createRequested = new EventEmitter<void>();
  /**
   * Returns the title of the current survey.
   *
   * @returns The survey title.
   */
  get singleSurveyTitle(): string {
    return this.survey.title;
  }

  /**
   * Returns the category of the current survey.
   *
   * @returns The survey category.
   */
  get singleSurveyCategory(): string {
    return this.survey.category;
  }

  /**
   * Returns the deadline of the current survey.
   *
   * @returns The survey end date or an empty string.
   */
  get singleSurveyEndDate(): string {
    return this.survey.endDate ?? '';
  }

  /**
   * Returns the description of the current survey.
   *
   * @returns The survey description.
   */
  get singleSurveyDescription(): string {
    return this.survey.description ?? '';
  }

  /**
   * Returns the questions of the current survey.
   *
   * @returns The available result questions.
   */
  get resultQuestions(): ResultQuestion[] {
    return this.survey.questions ?? [];
  }

  /**
   * Checks whether the survey is completed or expired.
   *
   * @returns Whether voting is completed.
   */
  get surveyCompleted(): boolean {
    return this.isCurrentSurveyPast() ||
      (this.survey.completed ?? false);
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
   * Toggles an answer while respecting the question selection mode.
   *
   * @param question - The question containing the answer.
   * @param answer - The answer to toggle.
   */
  toggleResultAnswer(
    question: ResultQuestion,
    answer: ResultAnswer,
  ): void {
    if (this.surveyCompleted || this.isCurrentSurveyPast()) return;
    const wasSelected = answer.selected;
    if (!question.multipleAnswers) {
      this.clearResultSelections(question);
    }
    answer.selected = !wasSelected;
  }

  /**
   * Clears all selected answers of a question.
   *
   * @param question - The question to reset.
   */
  private clearResultSelections(question: ResultQuestion): void {
    question.answers.forEach((answer) => {
      answer.selected = false;
    });
  }

  /**
   * Calculates the total displayed votes of a question.
   *
   * @param question - The question to evaluate.
   * @returns The total number of displayed votes.
   */
  getTotalVotes(question: ResultQuestion): number {
    return question.answers.reduce(
      (total, answer) => total + this.getDisplayedVotes(answer),
      0,
    );
  }

  /**
   * Calculates the percentage of votes for an answer.
   *
   * @param question - The question containing the answer.
   * @param answer - The answer to evaluate.
   * @returns The rounded vote percentage.
   */
  getAnswerPercentage(
    question: ResultQuestion,
    answer: ResultAnswer,
  ): number {
    const totalVotes = this.getTotalVotes(question);
    if (totalVotes === 0) return 0;
    return Math.round(
      (this.getDisplayedVotes(answer) / totalVotes) * 100,
    );
  }

  /**
   * Returns saved votes including the current voting preview.
   *
   * @param answer - The answer to evaluate.
   * @returns The displayed number of votes.
   */
  private getDisplayedVotes(answer: ResultAnswer): number {
    const preview = !this.surveyCompleted &&
      !this.isCurrentSurveyPast() &&
      answer.selected;
    return answer.votes + (preview ? 1 : 0);
  }

  /**
   * Checks whether the current survey has expired.
   *
   * @returns Whether the survey deadline has passed.
   */
  isCurrentSurveyPast(): boolean {
    return this.surveyService.isPast(this.survey);
  }

  /**
   * Checks whether every question has a selected answer.
   *
   * @returns Whether the survey can be completed.
   */
  canCompleteSurvey(): boolean {
    if (this.isCurrentSurveyPast()) return false;
    return this.resultQuestions.every((question) =>
      question.answers.some((answer) => answer.selected),
    );
  }

  /**
   * Saves the selected votes and completes the current survey.
   */
  completeSurvey(): void {
    if (this.surveyCompleted || !this.canCompleteSurvey()) return;
    this.resultQuestions.forEach((question) => {
      this.addQuestionVotes(question);
    });
    this.survey.completed = true;
    this.surveyService.saveSurveys();
  }

  /**
   * Adds votes to all selected answers of a question.
   *
   * @param question - The question receiving the votes.
   */
  private addQuestionVotes(question: ResultQuestion): void {
    question.answers.forEach((answer) => {
      if (answer.selected) answer.votes++;
    });
  }

  /**
   * Requests navigation back to the home page.
   */
  goHome(): void {
    this.homeRequested.emit();
  }
  /**
 * Requests navigation to the survey creation page.
 */
createSurvey(): void {
  this.createRequested.emit();
}
}