// React·Angular 어댑터가 같은 값을 쓰도록 컴포넌트 CSS 머리말의 "속성" 묶음을 계약 파일로 낸다.
//   dist/contract.js   — 컴포넌트별 값 목록과 기본값(사이트 견본표가 읽는다)
//   dist/contract.d.ts — 같은 값의 유니온 타입(어댑터가 속성 타입으로 쓴다)
// 값 목록의 원천은 CSS 머리말 한 곳이고, 여기서는 옮겨 적지 않고 읽기만 한다.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const COMPONENTS = "src/styles/components";
// "data-variant   accent(기본) · filled · outlined · filled-outlined · plain   뜻" 줄. 값 목록이 없는 줄은 켜고 끄는 속성이다.
const LINE = /^\s*\*\s+data-([\w-]+)(?:\s{2,}(.*))?$/;
const VALUE_LIST = /^[\w-]+(\(기본\))?( · [\w-]+(\(기본\))?)*$/;

const camel = (name) => name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase());

function readAttributes(file) {
  // 줄바꿈이 CRLF로 바뀐 작업 트리에서도 머리말을 읽도록 LF로 맞춘다.
  const css = readFileSync(`${COMPONENTS}/${file}`, "utf8").replace(/\r\n/g, "\n");
  const block = css.match(/\* 속성\n([\s\S]*?)\n \*\n/)?.[1] ?? "";
  const attributes = {};
  for (const line of block.split("\n")) {
    const match = line.match(LINE);
    if (!match) continue;
    const head = (match[2] ?? "").split(/\s{2,}/)[0].trim();
    if (!VALUE_LIST.test(head)) {
      attributes[camel(match[1])] = { kind: "flag" };
      continue;
    }
    const tokens = head.split(" · ");
    attributes[camel(match[1])] = {
      kind: "enum",
      values: tokens.map((token) => token.replace("(기본)", "")),
      default: tokens.find((token) => token.endsWith("(기본)"))?.replace("(기본)", "") ?? null,
    };
  }
  return attributes;
}

const contract = Object.fromEntries(
  readdirSync(COMPONENTS)
    .filter((file) => file.endsWith(".css"))
    .sort()
    .map((file) => [camel(file.replace(/\.css$/, "")), readAttributes(file)]),
);

const types = Object.entries(contract).map(([component, attributes]) => {
  const fields = Object.entries(attributes)
    .filter(([, attribute]) => attribute.kind === "enum")
    .map(
      ([name, attribute]) => `    ${name}: ${attribute.values.map((v) => `"${v}"`).join(" | ")};`,
    );
  return fields.length > 0
    ? `  ${component}: {\n${fields.join("\n")}\n  };`
    : `  ${component}: Record<never, never>;`;
});

mkdirSync("dist", { recursive: true });
writeFileSync("dist/contract.js", `export default ${JSON.stringify(contract, null, 2)};\n`);
writeFileSync(
  "dist/contract.d.ts",
  [
    "// packages/ui/scripts/contract.mjs가 컴포넌트 CSS 머리말에서 만든다. 손으로 고치지 않는다.",
    "export interface Contract {",
    ...types,
    "}",
    "",
    "export type ContractAttribute =",
    '  | { kind: "flag" }',
    '  | { kind: "enum"; values: readonly string[]; default: string | null };',
    "",
    "declare const contract: Record<keyof Contract, Record<string, ContractAttribute>>;",
    "export default contract;",
    "",
  ].join("\n"),
);
console.log(`dist/contract: 컴포넌트 ${Object.keys(contract).length}개`);
