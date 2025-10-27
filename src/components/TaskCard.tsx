import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { format } from 'date-fns';
import withObservables from '@nozbe/with-observables';
import Task from '../database/models/Task';

interface TaskCardProps {
  task: Task;
  onPress: () => void;
  onLongPress: () => void;
}

const TaskCardComponent: React.FC<TaskCardProps> = ({ task, onPress, onLongPress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const getPriorityColor = () => {
    switch (task.priority) {
      case 'High':
        return '#FF6B6B';
      case 'Medium':
        return '#FFB84D';
      case 'Low':
        return '#4ECDC4';
      default:
        return '#95A5A6';
    }
  };

  const getStatusColor = () => {
    switch (task.status) {
      case 'Completed':
        return '#2ECC71';
      case 'In Progress':
        return '#3498DB';
      case 'To Do':
        return '#95A5A6';
      default:
        return '#95A5A6';
    }
  };

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      useNativeDriver: true,
    }).start();
  }, []);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        onPress={onPress}
        onLongPress={onLongPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
        style={styles.card}>
        <View style={[styles.priorityBar, { backgroundColor: getPriorityColor() }]} />

        <View style={styles.content}>
          <View style={styles.header}>
            <Text
              style={[
                styles.title,
                task.status === 'Completed' && styles.completedTitle,
              ]}
              numberOfLines={1}>
              {task.title}
            </Text>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor() }]}>
              <Text style={styles.statusText}>{task.status}</Text>
            </View>
          </View>

          {task.description ? (
            <Text style={styles.description} numberOfLines={2}>
              {task.description}
            </Text>
          ) : null}

          <View style={styles.footer}>
            <View style={styles.priorityContainer}>
              <View style={[styles.priorityDot, { backgroundColor: getPriorityColor() }]} />
              <Text style={styles.priorityText}>{task.priority} Priority</Text>
            </View>

            {task.dueDate && (
              <Text style={styles.dueDate}>
                Due: {format(new Date(task.dueDate), 'MMM dd, yyyy')}
              </Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    flexDirection: 'row',
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  priorityBar: {
    width: 6,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2C3E50',
    flex: 1,
    marginRight: 8,
  },
  completedTitle: {
    textDecorationLine: 'line-through',
    color: '#95A5A6',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  description: {
    fontSize: 14,
    color: '#7F8C8D',
    marginBottom: 12,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priorityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  priorityText: {
    fontSize: 12,
    color: '#95A5A6',
    fontWeight: '500',
  },
  dueDate: {
    fontSize: 12,
    color: '#95A5A6',
    fontWeight: '500',
  },
});

const enhance = withObservables(['task'], ({ task }) => ({
  task: task.observe(),
}));

export default enhance(TaskCardComponent);
