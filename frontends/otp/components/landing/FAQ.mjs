import { createElement as h, useEffect, useRef, useState } from "react";
const plus =
  "M8.75 3.75a.75.75 0 0 0-1.5 0v3.5h-3.5a.75.75 0 0 0 0 1.5h3.5v3.5a.75.75 0 0 0 1.5 0v-3.5h3.5a.75.75 0 0 0 0-1.5h-3.5v-3.5Z";
const minus = "M3.75 7.25a.75.75 0 0 0 0 1.5h8.5a.75.75 0 0 0 0-1.5h-8.5Z";
export default function FAQ({ config }) {
  const [open, setOpen] = useState(null),
    [height, setHeight] = useState(0);
  const panels = useRef(new Map());
  useEffect(() => {
    const panel = panels.current.get(open);
    if (!panel) return;
    let active = true;
    const measure = () => {
      if (!active) return;
      // Read the final padding, not an intermediate transition-all animation frame.
      const transition = panel.style.transition;
      panel.style.transition = "none";
      const box = getComputedStyle(panel);
      const inner = panel.firstElementChild;
      const innerStyle = getComputedStyle(inner);
      const size =
        inner.getBoundingClientRect().height +
        parseFloat(innerStyle.marginTop || 0) +
        parseFloat(innerStyle.marginBottom || 0) +
        parseFloat(box.paddingTop || 0) +
        parseFloat(box.paddingBottom || 0) +
        parseFloat(box.borderTopWidth || 0) +
        parseFloat(box.borderBottomWidth || 0);
      panel.style.transition = transition;
      setHeight(Math.ceil(size));
    };
    measure();
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    return () => {
      active = false;
      window.removeEventListener("resize", measure);
    };
  }, [open]);
  return h(
    "section",
    config.attributes,
    h("h3", config.heading.attributes, config.heading.text),
    h(
      "div",
      config.wrapper,
      ...config.items.map((item) => {
        const expanded = open === item.id;
        const questionId = `faq-question-${item.id}`;
        return h(
          "div",
          { ...item.card, key: item.id },
          h(
            "button",
            {
              ...item.button,
              id: questionId,
              type: "button",
              "aria-expanded": expanded,
              "aria-controls": item.panel.id,
              onClick: () => {
                setHeight(0);
                setOpen((current) => (current === item.id ? null : item.id));
              },
            },
            h("span", item.label.attributes, item.label.text),
            h(
              "span",
              { ...item.icon, "aria-hidden": true },
              h(
                "svg",
                {
                  xmlns: "http://www.w3.org/2000/svg",
                  viewBox: "0 0 16 16",
                  fill: "currentColor",
                  className: "w-4 h-4",
                },
                h("path", { d: expanded ? minus : plus }),
              ),
            ),
          ),
          h(
            "div",
            {
              ...item.panel,
              ref: (element) => {
                if (element) panels.current.set(item.id, element);
                else panels.current.delete(item.id);
              },
              role: "region",
              "aria-labelledby": questionId,
              "aria-hidden": !expanded,
              className:
                item.panel.className +
                (expanded ? " mt-2 pt-4 border-t border-gray-300" : ""),
              style: {
                ...item.panel.style,
                maxHeight: expanded ? `${height}px` : "0px",
              },
            },
            h(
              "div",
              item.inner,
              ...item.answer.map((block, index) =>
                h(
                  block.tag,
                  { ...block.attributes, key: index },
                  block.items
                    ? block.items.map((text, i) => h("li", { key: i }, text))
                    : block.text,
                ),
              ),
            ),
          ),
        );
      }),
    ),
  );
}
