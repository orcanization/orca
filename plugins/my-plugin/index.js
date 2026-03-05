typeof window < "u" && ((window.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add("5");
const d = 2, a = "http://www.w3.org/1999/xhtml";
var u, s;
// @__NO_SIDE_EFFECTS__
function i(e) {
  return (
      /** @type {TemplateNode | null} */
      s.call(e)
  );
}
function c(e, t) {
  return /* @__PURE__ */ i(e);
}
function f(e, t, n) {
  return (
      /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
      document.createElementNS(a, e, void 0)
  );
}
let _ = null;
const m = (
    // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
    globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
      /** @param {string} html */
      createHTML: (e) => e
    })
);
function p(e) {
  return (
      /** @type {string} */
      m?.createHTML(e) ?? e
  );
}
function v(e) {
  var t = f("template");
  return t.innerHTML = p(e.replaceAll("<!>", "<!---->")), t.content;
}
function h(e, t) {
  var n = (
      /** @type {Effect} */
      _
  );
  n.nodes === null && (n.nodes = { start: e, end: t, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function w(e, t) {
  var n = (t & d) !== 0, r, l = !e.startsWith("<!>");
  return () => {
    r === void 0 && (r = v(l ? e : "<!>" + e), r = /** @type {TemplateNode} */
        /* @__PURE__ */ i(r));
    var o = (
        /** @type {TemplateNode} */
        n || u ? document.importNode(r, !0) : r.cloneNode(!0)
    );
    return h(o, o), o;
  };
}
function T(e, t) {
  e !== null && e.before(
      /** @type {Node} */
      t
  );
}
var g = /* @__PURE__ */ w('<div style="border: 2px solid teal; padding: 1rem;"><h2></h2></div>');
function E(e) {
  var t = g(), n = c(t);
  n.textContent = "Hello from plugin", T(e, t);
}
const x = {
  name: "my-plugin",
  version: "1.0.0",
  component: E
};
export {
  x as default
};
