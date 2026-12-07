export type Segment = { text: string; kind: "code" | "comment" };

/** Splits a shell/config line at the first `#` so the trailing comment can be dimmed. */
export const splitComment = (line: string): Array<Segment> => {
  const index = line.indexOf("#");

  if (index < 0) {
    return [{ text: line, kind: "code" }];
  }

  if (index === 0) {
    return [{ text: line, kind: "comment" }];
  }

  return [
    { text: line.slice(0, index), kind: "code" },
    { text: line.slice(index), kind: "comment" },
  ];
};

/**
 * A line only gets a `$` when it starts a command: not blank, not a comment,
 * and not the continuation of a previous line ending in a backslash.
 */
export const startsCommand = (lines: Array<string>, index: number, plain: boolean) => {
  const line = lines[index].trim();

  if (plain || line.length === 0 || line.startsWith("#")) {
    return false;
  }

  const previous = lines[index - 1];

  return previous === undefined || !previous.trimEnd().endsWith("\\");
};

export const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
