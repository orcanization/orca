import { sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const testServerDataTable = sqliteTable('test_server_data', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  createdAt: text('created_at').notNull(),
});

