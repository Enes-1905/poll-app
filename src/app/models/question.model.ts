import type { SurveyAnswer, ResultAnswer } from './answer.model';

/**
 * Represents a question in a survey draft.
 */
export interface SurveyQuestion {
  id: number;
  text: string;
  multipleAnswers: boolean;
  answers: SurveyAnswer[];
}

/**
 * Represents a published survey question.
 */
export interface ResultQuestion {
  id: number;
  text: string;
  multipleAnswers: boolean;
  answers: ResultAnswer[];
}