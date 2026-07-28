import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  Modal,
  TextInput,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import { Habit } from './src/types';
import { loadHabits, saveHabits } from './src/utils/storage';

export default function App() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<'Health' | 'Productivity' | 'Mindfulness' | 'Fitness'>('Health');

  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    async function initData() {
      const stored = await loadHabits();
      setHabits(stored || []);
    }
    initData();
  }, []);

  const handleToggleHabit = (id: string) => {
    const updated = habits.map((habit) => {
      if (habit.id === id) {
        const isCompleted = habit.completedDates.includes(todayStr);
        let updatedDates: string[];
        let updatedStreak = habit.streak;

        if (isCompleted) {
          updatedDates = habit.completedDates.filter((d: string) => d !== todayStr);
          updatedStreak = Math.max(0, habit.streak - 1);
        } else {
          updatedDates = [...habit.completedDates, todayStr];
          updatedStreak = habit.streak + 1;
        }

        return { ...habit, completedDates: updatedDates, streak: updatedStreak };
      }
      return habit;
    });

    setHabits(updated);
    saveHabits(updated);
  };

  const handleAddHabit = () => {
    if (!newTitle.trim()) return;

    const categoryColors = {
      Health: '#3b82f6',
      Productivity: '#8b5cf6',
      Mindfulness: '#ec4899',
      Fitness: '#10b981',
    };

    const newHabit: Habit = {
      id: Date.now().toString(),
      title: newTitle.trim(),
      category: newCategory,
      color: categoryColors[newCategory],
      streak: 0,
      completedDates: [],
    };

    const updated = [...habits, newHabit];
    setHabits(updated);
    saveHabits(updated);

    setNewTitle('');
    setIsModalOpen(false);
  };

  const handleDeleteHabit = (id: string) => {
    const updated = habits.filter((h) => h.id !== id);
    setHabits(updated);
    saveHabits(updated);
  };

  const completedTodayCount = habits.filter((h) => h.completedDates.includes(todayStr)).length;
  const progressPercent = habits.length > 0 ? Math.round((completedTodayCount / habits.length) * 100) : 0;

  return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerSubtitle}>DAILY ROUTINE</Text>
            <Text style={styles.headerTitle}>HabitPulse</Text>
          </View>
          <TouchableOpacity style={styles.addButton} onPress={() => setIsModalOpen(true)}>
            <Text style={{ color: '#ffffff', fontSize: 24, fontWeight: '700' }}>+</Text>
          </TouchableOpacity>
        </View>

        {/* Daily Progress Banner */}
        <View style={styles.progressCard}>
          <View style={styles.progressTextRow}>
            <Text style={styles.progressTitle}>Today's Goal</Text>
            <Text style={styles.progressPercent}>{progressPercent}%</Text>
          </View>
          <View style={styles.progressBarTrack}>
            <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
          </View>
          <Text style={styles.progressDetail}>
            {completedTodayCount} of {habits.length} habits completed today
          </Text>
        </View>

        {/* Habit List */}
        <FlatList
          data={habits}
          keyExtractor={(item: Habit) => item.id}
          contentContainerStyle={styles.listContainer}
          renderItem={({ item }: { item: Habit }) => {
            const isDone = item.completedDates.includes(todayStr);

            return (
              <View style={styles.habitCard}>
                <TouchableOpacity style={styles.habitMainInfo} onPress={() => handleToggleHabit(item.id)}>
                  <View style={[styles.checkbox, isDone && { backgroundColor: item.color, borderColor: item.color }]}> 
                    {isDone && <Text style={{ color: '#ffffff', fontSize: 18, fontWeight: '700' }}>✓</Text>}
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={[styles.habitTitle, isDone && styles.completedText]}>{item.title}</Text>
                    <View style={styles.badgeRow}>
                      <View style={[styles.categoryBadge, { backgroundColor: item.color + '22' }]}> 
                        <Text style={[styles.categoryText, { color: item.color }]}>{item.category}</Text>
                      </View>
                      <View style={styles.streakBadge}>
                        <Text style={{ color: '#f97316', fontSize: 14 }}>🔥</Text>
                        <Text style={styles.streakText}>{item.streak} day streak</Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => handleDeleteHabit(item.id)} style={styles.deleteButton}>
                  <Text style={{ color: '#52525b', fontSize: 18 }}>🗑</Text>
                </TouchableOpacity>
              </View>
            );
          }}
        />

        {/* Add Habit Modal */}
        <Modal visible={isModalOpen} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>New Habit</Text>

              <TextInput
                style={styles.input}
                placeholder="e.g. Read 15 mins, Drink water"
                placeholderTextColor="#71717a"
                value={newTitle}
                onChangeText={setNewTitle}
              />

              <Text style={styles.label}>Category</Text>
              <View style={styles.categoryRow}>
                {(['Health', 'Productivity', 'Mindfulness', 'Fitness'] as const).map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.catOption, newCategory === cat && styles.catOptionSelected]}
                    onPress={() => setNewCategory(cat)}
                  >
                    <Text style={[styles.catOptionText, newCategory === cat && { color: '#ffffff' }]}>{cat}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.modalActionRow}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setIsModalOpen(false)}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={handleAddHabit}>
                  <Text style={styles.saveBtnText}>Save Habit</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  }

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090b',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
  },
  header: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerSubtitle: {
    color: '#6366f1',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  headerTitle: {
    color: '#f4f4f5',
    fontSize: 28,
    fontWeight: '800',
  },
  addButton: {
    backgroundColor: '#6366f1',
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressCard: {
    backgroundColor: '#18181b',
    marginHorizontal: 20,
    marginVertical: 12,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#27272a',
  },
  progressTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressTitle: {
    color: '#f4f4f5',
    fontSize: 16,
    fontWeight: '600',
  },
  progressPercent: {
    color: '#6366f1',
    fontSize: 18,
    fontWeight: '700',
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: '#27272a',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#6366f1',
    borderRadius: 4,
  },
  progressDetail: {
    color: '#a1a1aa',
    fontSize: 12,
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  habitCard: {
    backgroundColor: '#18181b',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#27272a',
  },
  habitMainInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#52525b',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  habitTitle: {
    color: '#f4f4f5',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#71717a',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  streakText: {
    color: '#a1a1aa',
    fontSize: 12,
  },
  deleteButton: {
    padding: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#18181b',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    borderTopWidth: 1,
    borderColor: '#27272a',
  },
  modalTitle: {
    color: '#f4f4f5',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  input: {
    backgroundColor: '#27272a',
    color: '#ffffff',
    padding: 14,
    borderRadius: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  label: {
    color: '#a1a1aa',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  catOption: {
    backgroundColor: '#27272a',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  catOptionSelected: {
    backgroundColor: '#6366f1',
  },
  catOptionText: {
    color: '#a1a1aa',
    fontSize: 13,
    fontWeight: '600',
  },
  modalActionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#27272a',
    alignItems: 'center',
  },
  cancelBtnText: {
    color: '#a1a1aa',
    fontWeight: '600',
  },
  saveBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#6366f1',
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#ffffff',
    fontWeight: '600',
  },
});