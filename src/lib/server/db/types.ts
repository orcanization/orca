import type { InferSelectModel, InferInsertModel } from "drizzle-orm";
import {project, sessionTable, task, type tableUser, workspace} from "$lib/server/db/schema"

export type User = InferSelectModel<typeof tableUser>; // DB row type
export type NewUser = InferInsertModel<typeof tableUser>; // For inserts

export type Workspace = InferSelectModel<typeof workspace>;
export type NewWorkspace = InferInsertModel<typeof workspace>;

export type Project = InferSelectModel<typeof project>;
export type NewProject = InferInsertModel<typeof project>;

export type Task = InferSelectModel<typeof task>;
export type NewTask = InferInsertModel<typeof task>;

export type Session = InferSelectModel<typeof sessionTable>;
export type NewSession = InferInsertModel<typeof sessionTable>;
