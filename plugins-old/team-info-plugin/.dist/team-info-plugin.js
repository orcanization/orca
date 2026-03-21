// PluginComponent.tsx
import { jsx, jsxs } from "react/jsx-runtime";
var PluginComponent_default = {
  getProps: async (api) => {
    const users = await api.getUsers();
    return { users };
  },
  component: function Component({ users }) {
    return /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx("h2", { children: "Team Status" }),
      users.length == 0 && /* @__PURE__ */ jsx("p", { children: "No users found." }),
      users.length > 0 && /* @__PURE__ */ jsx("ul", { children: users.map((user) => /* @__PURE__ */ jsxs("li", { children: [
        user.displayName,
        " (",
        user.username,
        ")"
      ] }, user.id)) })
    ] });
  }
};

// plugin.ts
var plugin = {
  id: "team-info",
  component: PluginComponent_default
};
var plugin_default = plugin;
export {
  plugin_default as default
};
