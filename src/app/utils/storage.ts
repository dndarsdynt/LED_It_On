import { Question } from '../types/flowchart';

const STORAGE_KEY = 'flowchart_questions';

export const saveQuestion = (question: Question): void => {
  const questions = getQuestions();
  const existingIndex = questions.findIndex(q => q.id === question.id);
  
  if (existingIndex >= 0) {
    questions[existingIndex] = question;
  } else {
    questions.push(question);
  }
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(questions));
};

export const getQuestions = (): Question[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];
  
  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
};

export const getQuestionById = (id: string): Question | undefined => {
  const questions = getQuestions();
  return questions.find(q => q.id === id);
};
