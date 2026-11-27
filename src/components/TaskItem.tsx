import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from './glass/GlassCard';
import { Task } from '../types/task';
import { THEME } from '../constants/theme';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggle,
  onDelete,
}) => {
  const priorityInfo = THEME.priorities[task.priority] || THEME.priorities.medium;
  const categoryInfo =
    THEME.categories.find((c) => c.key === task.category) || THEME.categories[0];

  return (
    <GlassCard
      style={[
        styles.card,
        task.completed && styles.cardCompleted,
      ]}
      borderColor={task.completed ? 'rgba(255, 255, 255, 0.08)' : THEME.glass.border}
      borderRadius={20}
    >
      <View style={styles.row}>
        {/* Checkbox */}
        <TouchableOpacity
          onPress={() => onToggle(task.id)}
          style={[
            styles.checkbox,
            task.completed ? styles.checkboxCompleted : styles.checkboxIncomplete,
          ]}
          activeOpacity={0.7}
        >
          {task.completed && (
            <Ionicons name="checkmark" size={16} color={THEME.colors.success} />
          )}
        </TouchableOpacity>

        {/* Task Details */}
        <View style={styles.content}>
          <TouchableOpacity
            onPress={() => onToggle(task.id)}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.title,
                task.completed && styles.titleCompleted,
              ]}
              numberOfLines={2}
            >
              {task.title}
            </Text>

            {Boolean(task.description) && (
              <Text
                style={[
                  styles.description,
                  task.completed && styles.descriptionCompleted,
                ]}
                numberOfLines={2}
              >
                {task.description}
              </Text>
            )}
          </TouchableOpacity>

          {/* Badges / Metadata Row */}
          <View style={styles.metaRow}>
            {/* Category Badge */}
            <View
              style={[
                styles.tag,
                { backgroundColor: 'rgba(255, 255, 255, 0.06)' },
              ]}
            >
              <Ionicons
                name={categoryInfo.icon as any}
                size={11}
                color={categoryInfo.color}
                style={styles.tagIcon}
              />
              <Text style={[styles.tagText, { color: categoryInfo.color }]}>
                {categoryInfo.label}
              </Text>
            </View>

            {/* Priority Badge */}
            <View
              style={[
                styles.tag,
                {
                  backgroundColor: priorityInfo.bg,
                  borderColor: priorityInfo.border,
                  borderWidth: 0.5,
                },
              ]}
            >
              <View
                style={[styles.priorityDot, { backgroundColor: priorityInfo.glow }]}
              />
              <Text style={[styles.tagText, { color: priorityInfo.color }]}>
                {priorityInfo.label}
              </Text>
            </View>

            {/* Due Date if present */}
            {Boolean(task.dueDate) && (
              <View
                style={[
                  styles.tag,
                  { backgroundColor: 'rgba(255, 255, 255, 0.05)' },
                ]}
              >
                <Ionicons
                  name="calendar-outline"
                  size={11}
                  color={THEME.text.muted}
                  style={styles.tagIcon}
                />
                <Text style={styles.tagText}>{task.dueDate}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Delete Action Button */}
        <TouchableOpacity
          onPress={() => onDelete(task.id)}
          style={styles.deleteButton}
          activeOpacity={0.6}
        >
          <Ionicons
            name="trash-outline"
            size={18}
            color="rgba(244, 63, 94, 0.75)"
          />
        </TouchableOpacity>
      </View>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 6,
    padding: 14,
  },
  cardCompleted: {
    opacity: 0.65,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
    marginRight: 12,
  },
  checkboxIncomplete: {
    borderColor: 'rgba(255, 255, 255, 0.35)',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  checkboxCompleted: {
    borderColor: THEME.colors.success,
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
  },
  content: {
    flex: 1,
    paddingRight: 8,
  },
  title: {
    color: THEME.text.primary,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
  },
  titleCompleted: {
    color: THEME.text.muted,
    textDecorationLine: 'line-through',
  },
  description: {
    color: THEME.text.secondary,
    fontSize: 12,
    marginTop: 3,
    lineHeight: 16,
  },
  descriptionCompleted: {
    color: THEME.text.subtle,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  tagIcon: {
    marginRight: 4,
  },
  tagText: {
    color: THEME.text.secondary,
    fontSize: 11,
    fontWeight: '500',
  },
  priorityDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginRight: 5,
  },
  deleteButton: {
    padding: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(244, 63, 94, 0.08)',
    marginTop: 2,
  },
});
