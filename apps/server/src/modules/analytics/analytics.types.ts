export interface PollAnalytics {
  totalResponses: number;

  questions: {
    questionId: string;

    question: string;

    options: {
      optionId: string;

      text: string;

      votes: number;
    }[];
  }[];
}