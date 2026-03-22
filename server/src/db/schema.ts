import {integer, pgTable, serial, text, timestamp, varchar} from "drizzle-orm/pg-core"

export const tableWorkspaces = pgTable("workspace", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
})

export const tableProjects = pgTable("project", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  workspaceId: integer("workspace_id").notNull().references(() => tableWorkspaces.id)
})

export const tableTasks = pgTable("task", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => tableProjects.id),
  title: text("title").notNull(),
  author: integer("author_id").notNull().references(() => tableUsers.id),
  assignee: integer("assignee_id").references(() => tableUsers.id),
  priority: integer("priority").notNull().default(1)
})

export const tableUsers = pgTable("user", {
  id: serial("id").primaryKey(),
  username: text("name").notNull().unique(),
  displayName: text("display_name").notNull(),
})

export const tableSessions = pgTable('session', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => tableUsers.id),
  token: varchar('token', { length: 512 }),
  expiresAt: timestamp('expires_at')
});