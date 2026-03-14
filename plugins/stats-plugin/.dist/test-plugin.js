// IndexComponent.tsx
import { jsxs } from "react/jsx-runtime";
function Component({ name }) {
  return /* @__PURE__ */ jsxs("div", { children: [
    "Hello ",
    name,
    " from plugin"
  ] });
}

// plugin.ts
var plugin_default = {
  id: "hello",
  component: Component
};
export {
  plugin_default as default
};
