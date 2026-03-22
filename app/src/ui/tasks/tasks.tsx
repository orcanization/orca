import {HostSidebarItem} from "../../plugin-engine/load-plugins"
import {TasksTable} from "./TasksTable"
import {CheckCircle} from "@untitledui/icons"

export const taskSidebarItem: HostSidebarItem = {
    icon: CheckCircle,
    id: "tasks",
    pluginId: "tasks",
    render: () => <TasksTable></TasksTable>,
    title: "Tasks",
}