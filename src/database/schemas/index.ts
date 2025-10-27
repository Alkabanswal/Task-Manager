import { appSchema } from '@nozbe/watermelondb';
import { taskSchema } from './taskSchema';

export default appSchema({
  version: 1,
  tables: [taskSchema],
});
