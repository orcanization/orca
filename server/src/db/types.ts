import type {InferInsertModel, InferSelectModel} from "drizzle-orm"
import {tableProjects, tableSessions, type tableUsers, tableTasks, tableWorkspaces} from "./schema.js"

export type User = InferSelectModel<typeof tableUsers>; // DB row type
export type NewUser = InferInsertModel<typeof tableUsers>; // For inserts

export type Workspace = InferSelectModel<typeof tableWorkspaces>;
export type NewWorkspace = InferInsertModel<typeof tableWorkspaces>;

export type Project = InferSelectModel<typeof tableProjects>;
export type NewProject = InferInsertModel<typeof tableProjects>;

export type Task = InferSelectModel<typeof tableTasks>;
export type NewTask = InferInsertModel<typeof tableTasks>;

export type Session = InferSelectModel<typeof tableSessions>;
export type NewSession = InferInsertModel<typeof tableSessions>;