import { Model } from '@nozbe/watermelondb';
import { field, date, readonly } from '@nozbe/watermelondb/decorators';

export type TaskPriority = 'Low' | 'Medium' | 'High';
export type TaskStatus = 'To Do' | 'In Progress' | 'Completed';

export default class Task extends Model {
  static table = 'tasks';

  @field('title') title!: string;
  @field('description') description!: string;
  @field('priority') priority!: TaskPriority;
  @field('status') status!: TaskStatus;
  @date('due_date') dueDate!: Date | null;
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;
}
