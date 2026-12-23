export function renderBody(body, values) {
  const escape = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  return body.replace(
    /__(CSRF|PAGE_URL|EMAIL_HASH|PHONE_HASH|QUERY_[a-z_]+)__/g,
    (_, key) => escape(values[key]),
  );
}
