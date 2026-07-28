export interface Habit {
  id: string;
  title: string;
  category: 'Health' | 'Productivity' | 'Mindfulness' | 'Fitness';
  color: string;
  streak: number;
  completedDates: string[];
}