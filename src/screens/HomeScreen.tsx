import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  StatusBar,
} from 'react-native';
import { database } from '../database';
import Task, { TaskStatus } from '../database/models/Task';
import TaskCard from '../components/TaskCard';
import { HomeScreenProps } from '../types/navigation';
import withObservables from '@nozbe/with-observables';

type FilterType = 'All' | TaskStatus;

interface HomeScreenComponentProps extends HomeScreenProps {
  tasks: Task[];
}

const HomeScreenComponent: React.FC<HomeScreenComponentProps> = ({
  navigation,
  tasks,
}) => {
  const [filter, setFilter] = useState<FilterType>('All');

  const getFilteredTasks = () => {
    if (filter === 'All') {
      return tasks;
    }
    return tasks.filter(task => task.status === filter);
  };

  const handleStatusChange = async (task: Task) => {
    const statusOptions: TaskStatus[] = ['To Do', 'In Progress', 'Completed'];
    const currentIndex = statusOptions.indexOf(task.status);
    const nextStatus = statusOptions[(currentIndex + 1) % statusOptions.length];

    await database.write(async () => {
      await task.update(t => {
        t.status = nextStatus;
      });
    });
  };

  const handleDeleteTask = (task: Task) => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await database.write(async () => {
              await task.markAsDeleted();
            });
          },
        },
      ],
      { cancelable: true }
    );
  };

  const handleLongPress = (task: Task) => {
    Alert.alert(
      'Task Options',
      'What would you like to do?',
      [
        {
          text: 'Edit',
          onPress: () => navigation.navigate('EditTask', { taskId: task.id }),
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => handleDeleteTask(task),
        },
        { text: 'Cancel', style: 'cancel' },
      ],
      { cancelable: true }
    );
  };

  const filteredTasks = getFilteredTasks();

  const renderFilterButton = (label: FilterType) => (
    <TouchableOpacity
      style={[styles.filterButton, filter === label && styles.filterButtonActive]}
      onPress={() => setFilter(label)}>
      <Text
        style={[
          styles.filterButtonText,
          filter === label && styles.filterButtonTextActive,
        ]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#3498DB" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Tasks</Text>
        <Text style={styles.headerSubtitle}>
          {filteredTasks.length} {filter !== 'All' ? filter.toLowerCase() : ''} task
          {filteredTasks.length !== 1 ? 's' : ''}
        </Text>
      </View>

      <View style={styles.filterContainer}>
        {renderFilterButton('All')}
        {renderFilterButton('To Do')}
        {renderFilterButton('In Progress')}
        {renderFilterButton('Completed')}
      </View>

      <FlatList
        data={filteredTasks}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onPress={() => handleStatusChange(item)}
            onLongPress={() => handleLongPress(item)}
          />
        )}
        contentContainerStyle={[
          styles.listContent,
          filteredTasks.length === 0 && styles.emptyListContent,
        ]}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No tasks yet!</Text>
            <Text style={styles.emptySubtext}>
              Tap the + button to create your first task
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddTask')}
        activeOpacity={0.8}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
  },
  header: {
    backgroundColor: '#3498DB',
    padding: 20,
    paddingTop: 60,
    paddingBottom: 24,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#ECF0F1',
  },
  filterContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginHorizontal: 4,
    borderRadius: 20,
    backgroundColor: '#F5F6FA',
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#3498DB',
  },
  filterButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#7F8C8D',
  },
  filterButtonTextActive: {
    color: '#fff',
  },
  listContent: {
    paddingVertical: 8,
  },
  emptyListContent: {
    flex: 1,
    justifyContent: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#95A5A6',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#BDC3C7',
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#3498DB',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  fabText: {
    fontSize: 32,
    color: '#fff',
    fontWeight: '300',
  },
});

const enhance = withObservables([], () => ({
  tasks: database.collections.get<Task>('tasks').query().observe(),
}));

export default enhance(HomeScreenComponent);
