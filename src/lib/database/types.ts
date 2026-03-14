import type { InferSelectModel, InferInsertModel } from "drizzle-orm";
import {projectTable, sessionTable, taskTable, userTable, workspaceTable} from "@/lib/database/schema"

export type User = InferSelectModel<typeof userTable>; // DB row type
export type NewUser = InferInsertModel<typeof userTable>; // For inserts

export type Workspace = InferSelectModel<typeof workspaceTable>;
export type NewWorkspace = InferInsertModel<typeof workspaceTable>;

export type Project = InferSelectModel<typeof projectTable>;
export type NewProject = InferInsertModel<typeof projectTable>;

export type Task = InferSelectModel<typeof taskTable>;
export type NewTask = InferInsertModel<typeof taskTable>;

export type Session = InferSelectModel<typeof sessionTable>;
export type NewSession = InferInsertModel<typeof sessionTable>;