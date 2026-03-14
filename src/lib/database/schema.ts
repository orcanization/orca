import {integer, pgTable, serial, text, timestamp, varchar} from "drizzle-orm/pg-core"

export const workspaceTable = pgTable("workspace", {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
})

export const projectTable = pgTable("project", {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    workspaceId: integer("workspace_id").notNull().references(() => workspaceTable.id)
})

export const taskTable = pgTable("task", {
    id: serial("id").primaryKey(),
    projectId: integer("project_id").notNull().references(() => projectTable.id),
    title: text("title").notNull(),
    author: integer("author_id").notNull().references(() => userTable.id),
    assignee: integer("assignee_id").references(() => userTable.id),
    priority: integer("priority").notNull().default(1)
})

export const userTable = pgTable("user", {
    id: serial("id").primaryKey(),
    username: text("name").notNull().unique(),
    displayName: text("display_name").notNull(),
})

export const sessionTable = pgTable('session', {
    id: serial('id').primaryKey(),
    userId: integer('user_id').references(() => userTable.id),
    token: varchar('token', { length: 512 }),
    expiresAt: timestamp('expires_at')
});