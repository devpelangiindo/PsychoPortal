const allowedTags = new Set([
  "P", "DIV", "BR", "H2", "H3", "UL", "OL", "LI", "STRONG", "B", "EM", "I", "U", "SPAN", "FONT", "BLOCKQUOTE",
]);
const dangerousTags = new Set(["SCRIPT", "STYLE", "IFRAME", "OBJECT", "SVG", "MATH"]);

export function sanitizeReportHtml(value: string) {
  if (typeof DOMParser === "undefined") return escapeHtml(value);
  const parsed = new DOMParser().parseFromString(value, "text/html");
  const cleanChildren = (parent: ParentNode) => {
    for (const element of Array.from(parent.children)) {
      if (!allowedTags.has(element.tagName)) {
        if (dangerousTags.has(element.tagName)) element.remove();
        else {
          cleanChildren(element);
          element.replaceWith(...Array.from(element.childNodes));
        }
        continue;
      }

      const styleValues: string[] = [];
      const style = (element as HTMLElement).style;
      const color = style.color;
      const backgroundColor = style.backgroundColor;
      const textAlign = style.textAlign;
      const fontFamily = style.fontFamily;
      const fontSize = style.fontSize;
      if (isSafeColor(color)) styleValues.push(`color: ${color}`);
      if (isSafeColor(backgroundColor)) styleValues.push(`background-color: ${backgroundColor}`);
      if (["left", "center", "right"].includes(textAlign)) styleValues.push(`text-align: ${textAlign}`);
      if (/^[\w\s,'"-]+$/.test(fontFamily)) styleValues.push(`font-family: ${fontFamily}`);
      if (/^(?:\d+(?:\.\d+)?(?:px|pt|rem|em)|small|medium|large|x-large|xx-large)$/.test(fontSize)) styleValues.push(`font-size: ${fontSize}`);

      const fontAttributes = element.tagName === "FONT" ? {
        face: element.getAttribute("face"),
        color: element.getAttribute("color"),
        size: element.getAttribute("size"),
      } : null;
      for (const attribute of Array.from(element.attributes)) element.removeAttribute(attribute.name);
      if (styleValues.length) element.setAttribute("style", styleValues.join("; "));
      if (fontAttributes) {
        if (fontAttributes.face && /^[\w\s,'"-]+$/.test(fontAttributes.face)) element.setAttribute("face", fontAttributes.face);
        if (fontAttributes.color && isSafeColor(fontAttributes.color)) element.setAttribute("color", fontAttributes.color);
        if (fontAttributes.size && /^[1-7]$/.test(fontAttributes.size)) element.setAttribute("size", fontAttributes.size);
      }
      cleanChildren(element);
    }
  };
  cleanChildren(parsed.body);
  return parsed.body.innerHTML;
}

export function reportEditorValue(value: string) {
  if (!value) return "";
  if (/<\/?(?:p|div|h[1-6]|ul|ol|li|strong|b|em|i|u|span|font|blockquote)\b/i.test(value)) return sanitizeReportHtml(value);
  return `<p>${escapeHtml(value).replace(/\r?\n/g, "<br>")}</p>`;
}

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function isSafeColor(value: string) {
  return /^#[\da-f]{3,8}$/i.test(value) || /^rgb\([\d\s,.%]+\)$/i.test(value);
}
