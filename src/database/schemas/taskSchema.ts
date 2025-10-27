import { tableSchema } from '@nozbe/watermelondb';

export const taskSchema = tableSchema({
  name: 'tasks',
  columns: [
    { name: 'title', type: 'string' },
    { name: 'description', type: 'string' },
    { name: 'priority', type: 'string' },
    { name: 'status', type: 'string' },
    { name: 'due_date', type: 'number', isOptional: true },
    { name: 'created_at', type: 'number' },
    { name: 'updated_at', type: 'number' },
  ],
});
