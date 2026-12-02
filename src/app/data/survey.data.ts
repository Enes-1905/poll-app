import type { Survey } from '../models/survey.model';
import type { ResultQuestion } from '../models/question.model';

/**
 * Contains the initial demo surveys.
 */
export const DEMO_SURVEYS: Survey[] = [
  {
    id: 1,
    category: 'Team activities',
    title: "Let's Plan the Next Team Event Together",
    daysLeft: 1,
    status: 'active',
  },
  {
    id: 2,
    category: 'Gaming',
    title: 'Gaming habits and favorite games!',
    daysLeft: 3,
    status: 'active',
  },
  {
    id: 3,
    category: 'Healthy Lifestyle',
    title: 'Healthier future: Fit & wellness survey!',
    daysLeft: 2,
    status: 'active',
  },
  {
    id: 4,
    category: 'Gaming',
    title: 'Gaming habits and favorite games!',
    daysLeft: 3,
    status: 'active',
  },
  {
    id: 5,
    category: 'Healthy Lifestyle',
    title: 'Healthier future: Fit & wellness survey!',
    daysLeft: 2,
    status: 'active',
  },
  {
    id: 6,
    category: 'Team activities',
    title: "Let's Plan the Next Team Event Together",
    daysLeft: 1,
    status: 'active',
  },
];

/**
 * Creates a demo question with unselected answers.
 *
 * @param id - The unique question identifier.
 * @param text - The question text.
 * @param multipleAnswers - Whether multiple answers are allowed.
 * @param options - The available answer texts.
 * @returns The initialized result question.
 */
function createDemoQuestion(
  id: number,
  text: string,
  multipleAnswers: boolean,
  options: string[],
): ResultQuestion {
  return {
    id,
    text,
    multipleAnswers,
    answers: options.map((text) => ({
      text,
      votes: 0,
      selected: false,
    })),
  };
}

/**
 * Contains the questions for team activity surveys.
 */
export const TEAM_QUESTIONS: ResultQuestion[] = [
  createDemoQuestion(
    1,
    'Which date would work best for you?',
    true,
    [
      '19.09.2025, Friday',
      '10.10.2025, Friday',
      '11.10.2025, Saturday',
      '31.10.2025, Friday',
    ],
  ),
  createDemoQuestion(
    2,
    'Choose the activities you prefer',
    true,
    [
      'Outdoor adventure like kayaking',
      'Office Costume Party',
      'Bowling, mini-golf, volleyball',
      'Beach party, Music & cocktails',
      'Escape room',
    ],
  ),
  createDemoQuestion(
    3,
    "What's most important to you in a team event?",
    false,
    [
      'Team bonding',
      'Food and drinks',
      'Trying something new',
      'Keeping it low-key and stress-free',
    ],
  ),
  createDemoQuestion(
    4,
    'How long would you prefer the event to last?',
    false,
    ['Half a day', 'Full day', 'Evening only'],
  ),
];

/**
 * Contains the questions for gaming surveys.
 */
export const GAMING_QUESTIONS: ResultQuestion[] = [
  createDemoQuestion(
    1,
    'What is your favorite gaming platform?',
    false,
    ['PC', 'PlayStation', 'Xbox', 'Nintendo Switch', 'Mobile'],
  ),
  createDemoQuestion(
    2,
    'Which game genres do you prefer?',
    true,
    ['Action', 'Sports', 'Role-playing', 'Strategy', 'Adventure'],
  ),
  createDemoQuestion(
    3,
    'How often do you play video games?',
    false,
    ['Daily', 'Several times a week', 'Once a week', 'Rarely', 'Never'],
  ),
  createDemoQuestion(
    4,
    'Which game mode do you prefer?',
    false,
    ['Single-player', 'Multiplayer', 'Both'],
  ),
];

/**
 * Contains the questions for wellness surveys.
 */
export const WELLNESS_QUESTIONS: ResultQuestion[] = [
  createDemoQuestion(
    1,
    'How often do you exercise?',
    false,
    ['Daily', 'Several times a week', 'Once a week', 'Rarely', 'Never'],
  ),
  createDemoQuestion(
    2,
    'Which activities do you enjoy?',
    true,
    ['Walking', 'Running', 'Strength training', 'Yoga', 'Cycling'],
  ),
  createDemoQuestion(
    3,
    'Which wellness goals matter most to you?',
    true,
    ['Balanced nutrition', 'Better sleep', 'More exercise', 'Less stress'],
  ),
  createDemoQuestion(
    4,
    'How much time do you spend on relaxation daily?',
    false,
    [
      'Less than 15 minutes',
      '15–30 minutes',
      '30–60 minutes',
      'More than an hour',
    ],
  ),
];