/**
 * Represents an answer in a survey draft.
 */
export interface SurveyAnswer {
  id: number;
  text: string;
}

/**
 * Represents a published answer with voting information.
 */
export interface ResultAnswer {
  text: string;
  votes: number;
  selected: boolean;
}