import {integer, pgTable, serial, text, timestamp, varchar} from "drizzle-orm/pg-core"

export const workspace = pgTable("workspace", {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
})

export const project = pgTable("project", {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    workspaceId: integer("workspace_id").notNull().references(() => workspace.id)
})

export const tablePlugins = pgTable("plugin", {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
})

export const task = pgTable("task", {
    id: serial("id").primaryKey(),
    projectId: integer("project_id").notNull().references(() => project.id),
    title: text("title").notNull(),
    author: integer("author_id").notNull().references(() => tableUser.id),
    assignee: integer("assignee_id").references(() => tableUser.id),
    priority: integer("priority").notNull().default(1)
})

export const tableUser = pgTable("user", {
    id: serial("id").primaryKey(),
    username: text("name").notNull().unique(),
    displayName: text("display_name").notNull(),
})

export const sessionTable = pgTable('session', {
    id: serial('id').primaryKey(),
    userId: integer('user_id').references(() => tableUser.id),
    token: varchar('token', { length: 512 }),
    expiresAt: timestamp('expires_at')
});