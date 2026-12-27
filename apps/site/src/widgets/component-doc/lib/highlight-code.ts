// 클라이언트 라이브 코드 강조용 순수 유틸. JSX·HTML 토큰을 span 클래스로 나눈다.
export interface CodeToken {
  kind: "plain" | "comment" | "string" | "tag" | "punct" | "keyword" | "attr";
  text: string;
}

const TOKEN_PATTERN =
  /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|\b(?:import|export|from|const|let|return|function|true|false|null|undefined)\b|<\/?[A-Za-z][\w.-]*|\/>|(?<=[\s{])[\w[\]()-]+(?==)|\{|\})/g;

const KEYWORDS = new Set([
  "import",
  "export",
  "from",
  "const",
  "let",
  "return",
  "function",
  "true",
  "false",
  "null",
  "undefined",
]);

export function tokenizeMarkup(source: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let lastIndex = 0;
  for (const match of source.matchAll(TOKEN_PATTERN)) {
    const idx = match.index ?? 0;
    const tok = match[0];
    if (idx > lastIndex) {
      tokens.push({ kind: "plain", text: source.slice(lastIndex, idx) });
    }
    if (tok.startsWith("<!--") || tok.startsWith("/*")) {
      tokens.push({ kind: "comment", text: tok });
    } else if (tok.startsWith('"') || tok.startsWith("'")) {
      tokens.push({ kind: "string", text: tok });
    } else if (tok.startsWith("<")) {
      const openLen = tok.startsWith("</") ? 2 : 1;
      tokens.push({ kind: "punct", text: tok.slice(0, openLen) });
      tokens.push({ kind: "tag", text: tok.slice(openLen) });
    } else if (tok === "/>" || tok === "{" || tok === "}") {
      tokens.push({ kind: "punct", text: tok });
    } else if (KEYWORDS.has(tok)) {
      tokens.push({ kind: "keyword", text: tok });
    } else {
      tokens.push({ kind: "attr", text: tok });
    }
    lastIndex = idx + tok.length;
  }
  if (lastIndex < source.length) {
    tokens.push({ kind: "plain", text: source.slice(lastIndex) });
  }
  return tokens;
}
