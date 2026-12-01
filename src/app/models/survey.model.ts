import { ResultQuestion } from './question.model';

/**
 * Represents a published survey.
 */
export interface Survey {
  id: number;
  category: string;
  title: string;
  daysLeft: number;
  status: 'active' | 'past';
  endDate?: string;
  description?: string;
  questions?: ResultQuestion[];
  completed?: boolean;
}