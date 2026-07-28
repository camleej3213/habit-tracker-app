import AsyncStorage from '@react-native-async-storage/async-storage';
import { Habit } from '../types';

const HABITS_STORAGE_KEY = '@habit_pulse_data';

export const INITIAL_HABITS: Habit[] = [
  {
    id: '1',
    title: 'Morning Water (500ml)',
    category: 'Health',
    color: '#3b82f6',
    streak: 3,
    completedDates: [],
  },
  {
    id: '2',
    title: 'Read 15 Pages',
    category: 'Productivity',
    color: '#8b5cf6',
    streak: 5,
    completedDates: [],
  },
  {
    id: '3',
    title: '30 Min Workout',
    category: 'Fitness',
    color: '#10b981',
    streak: 1,
    completedDates: [],
  },
];

export const loadHabits = async (): Promise<Habit[]> => {
  try {
    if (!AsyncStorage || typeof AsyncStorage.getItem !== 'function') {
      return INITIAL_HABITS;
    }
    const jsonValue = await AsyncStorage.getItem(HABITS_STORAGE_KEY);
    if (jsonValue != null) {
      return JSON.parse(jsonValue);
    }
    await AsyncStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(INITIAL_HABITS));
    return INITIAL_HABITS;
  } catch (e) {
    console.error('Error loading habits:', e);
    return INITIAL_HABITS;
  }
};

export const saveHabits = async (habits: Habit[]): Promise<void> => {
  try {
    if (!AsyncStorage || typeof AsyncStorage.setItem !== 'function') return;
    const jsonValue = JSON.stringify(habits);
    await AsyncStorage.setItem(HABITS_STORAGE_KEY, jsonValue);
  } catch (e) {
    console.error('Error saving habits:', e);
  }
};