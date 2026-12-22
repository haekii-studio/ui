#!/usr/bin/env node
/**
 * 주간 점검: 보안 취약점 · 의존성 · 프레임워크 지원 범위 · 정적 검사 · 민감 정보 노출을 살펴 이슈 본문을 만든다 (외부 의존성 0).
 *
 * GitHub Actions(.github/workflows/weekly-audit.yml)가 실행하고, 결과로 inbox:audit 이슈를 만들거나 닫는다.
 * 브라우저가 없는 환경에서도 돌도록 pnpm test(실제 브라우저 테스트)는 하지 않는다.
 *
 *   node scripts/audit.mjs                       # 마크다운을 표준 출력으로
 *   node scripts/audit.mjs --out /tmp/audit.json # { hasFindings, markdown }을 파일로
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";

const STATIC_CHECKS = ["lint", "format:check", "build", "knip", "typecheck"];
const SEVERITIES = ["critical", "high", "moderate", "low"];

function run(command) {
  const result = spawnSync(command, { shell: true, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return { code: result.status ?? 1, stdout: result.stdout ?? "", stderr: result.stderr ?? "" };
}

// 출력에 실행한 컴퓨터의 경로가 섞이지 않게 저장소 위치를 가린다.
function tail(text, lines = 15) {
  return text.replaceAll(process.cwd(), ".").trimEnd().split("\n").slice(-lines).join("\n");
}

function auditVulnerabilities() {
  const { stdout } = run("pnpm audit --json");
  try {
    const counts = JSON.parse(stdout).metadata?.vulnerabilities ?? {};
    const advisories = Object.values(JSON.parse(stdout).advisories ?? {}).map((item) => ({
      name: item.module_name,
      severity: item.severity,
      title: item.title,
      patched: item.patched_versions,
      url: item.url,
    }));
    return { counts, advisories, error: null };
  } catch {
    return {
      counts: {},
      advisories: [],
      error: tail(stdout || "pnpm audit 결과를 읽지 못했습니다.", 5),
    };
  }
}

// 고정 버전(예: lightningcss 1.33.0)과 범위 버전이 섞여 있어 current와 latest를 직접 비교한다.
function outdatedPackages() {
  const { stdout } = run("pnpm outdated -r --format json");
  let data;
  try {
    data = JSON.parse(stdout || "{}");
  } catch {
    return [];
  }
  return Object.entries(data).map(([name, info]) => {
    const [curMajor, curMinor] = String(info.current).split(".");
    const [newMajor, newMinor] = String(info.latest).split(".");
    const level = curMajor !== newMajor ? "major" : curMinor !== newMinor ? "minor" : "patch";
    return { name, current: info.current, latest: info.latest, level };
  });
}

// React·Angular 어댑터가 받는 프레임워크 범위(peerDependencies)와 직접 쓰는 Zag.js 어댑터(dependencies)가
// 그 패키지의 최신 major를 받는지 본다.
// 쓰는 쪽은 최신 React·Angular로 올리는데 어댑터가 받지 못하면 설치 경고나 동작 차이가 난다.
const FRAMEWORKS = [
  { adapter: "packages/react/package.json", framework: "react" },
  { adapter: "packages/react/package.json", framework: "@zag-js/react", from: "dependencies" },
  { adapter: "packages/angular/package.json", framework: "@angular/core" },
  { adapter: "packages/angular/package.json", framework: "@zag-js/vanilla", from: "dependencies" },
];

function frameworkSupport() {
  return FRAMEWORKS.filter(({ adapter }) => fs.existsSync(adapter)).map(
    ({ adapter, framework, from = "peerDependencies" }) => {
      const range = JSON.parse(fs.readFileSync(adapter, "utf8"))[from]?.[framework] ?? "";
      const latest = run(`npm view ${framework} version`).stdout.trim();
      const majors = [...range.matchAll(/(\d+)(?:\.\d+)*/g)].map((match) => Number(match[1]));
      const latestMajor = Number(latest.split(".")[0]);
      return {
        adapter: adapter.split("/")[1],
        framework,
        range,
        latest: latest || "확인 못 함",
        covered: Boolean(latest) && majors.length > 0 && Math.max(...majors) >= latestMajor,
      };
    },
  );
}

function staticChecks() {
  return STATIC_CHECKS.map((script) => {
    const result = run(`pnpm ${script}`);
    return { script, ok: result.code === 0, output: tail(`${result.stdout}\n${result.stderr}`) };
  });
}

// 공개 저장소라 서버 주소·토큰이 커밋되면 안 된다. 의심되는 줄만 짚고 값은 가린다.
// SVG path 문자열("M…")의 연속된 축약 소수점 좌표는 IPv4 오탐을 막기 위해 IPv4 검사에서만 제외한다.
const SVG_PATH_LITERAL = /"M-?\d[\d.,\sA-Za-z-]*"/g;
const OCTET = "(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)";
const IPV4 = new RegExp(
  `(?<![.\\d])(?!127\\.0\\.0\\.1(?![.\\d]))(?!0\\.0\\.0\\.0(?![.\\d]))(?:${OCTET}\\.){3}${OCTET}(?![.\\d])`,
);

function sensitiveLeaks() {
  const files = run("git ls-files").stdout.split("\n").filter(Boolean);
  const patterns = [
    { kind: "IPv4 주소", regex: IPV4, stripSvgPath: true },
    {
      kind: "토큰·키 값",
      regex: /\b(?:token|secret|password|api[_-]?key)\b\s*[:=]\s*["']?[\w-]{16,}/i,
    },
    { kind: "개인 키", regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  ];
  const hits = [];
  for (const file of files) {
    if (/\.(png|jpe?g|gif|webp|ico|woff2?|lock|ya?ml)$/.test(file) || !fs.existsSync(file))
      continue;
    const lines = fs.readFileSync(file, "utf8").split("\n");
    lines.forEach((line, index) => {
      for (const { kind, regex, stripSvgPath } of patterns) {
        const target = stripSvgPath ? line.replace(SVG_PATH_LITERAL, '""') : line;
        if (regex.test(target)) hits.push({ file, line: index + 1, kind });
      }
    });
  }
  return hits;
}

function toMarkdown({ vulns, outdated, frameworks, checks, leaks }) {
  const out = [
    "## 주간 점검 결과",
    "",
    `실행: ${new Date().toISOString().slice(0, 10)} · 커밋 ${run("git rev-parse --short HEAD").stdout.trim()}`,
    "",
  ];

  out.push("### 보안 취약점 (pnpm audit)", "");
  if (vulns.error) out.push("결과를 읽지 못했습니다.", "", "```", vulns.error, "```");
  else if (vulns.advisories.length === 0) out.push("없음");
  else {
    out.push(`심각도별: ${SEVERITIES.map((s) => `${s} ${vulns.counts[s] ?? 0}`).join(" · ")}`, "");
    out.push("| 패키지 | 심각도 | 내용 | 고친 버전 |", "| --- | --- | --- | --- |");
    for (const a of vulns.advisories)
      out.push(`| ${a.name} | ${a.severity} | [${a.title}](${a.url}) | ${a.patched} |`);
  }

  out.push("", "### 의존성 새 버전", "");
  if (outdated.length === 0) out.push("없음");
  else {
    out.push("patch는 주간 정비가 올리고, minor 이상은 사람이 검토합니다.", "");
    out.push("| 패키지 | 지금 | 최신 | 단계 |", "| --- | --- | --- | --- |");
    for (const p of outdated) out.push(`| ${p.name} | ${p.current} | ${p.latest} | ${p.level} |`);
  }

  out.push("", "### 프레임워크 지원 범위 (React · Angular 어댑터)", "");
  if (frameworks.length === 0) out.push("어댑터 없음");
  else {
    out.push("어댑터가 받는 범위가 최신 major를 받지 못하면 올릴지 사람이 정합니다.", "");
    out.push(
      "| 어댑터 | 프레임워크 | 받는 범위 | 최신 | 최신 major 지원 |",
      "| --- | --- | --- | --- | --- |",
    );
    for (const f of frameworks)
      out.push(
        `| ${f.adapter} | ${f.framework} | \`${f.range}\` | ${f.latest} | ${f.covered ? "예" : "**아니요**"} |`,
      );
  }

  out.push("", "### 정적 검사", "");
  for (const c of checks) out.push(`- ${c.ok ? "통과" : "**실패**"}: \`pnpm ${c.script}\``);
  for (const c of checks.filter((check) => !check.ok))
    out.push(
      "",
      `<details><summary>pnpm ${c.script} 출력</summary>`,
      "",
      "```",
      c.output,
      "```",
      "",
      "</details>",
    );

  out.push("", "### 민감 정보 노출", "");
  if (leaks.length === 0) out.push("없음");
  else for (const l of leaks) out.push(`- \`${l.file}:${l.line}\` ${l.kind} (값은 적지 않습니다)`);

  out.push(
    "",
    "브라우저 테스트(`pnpm test`)는 서버에 브라우저가 없어 이 점검에서 빼고, 로컬 `pnpm check`가 맡습니다.",
  );
  return out.join("\n");
}

const result = {
  vulns: auditVulnerabilities(),
  outdated: outdatedPackages(),
  frameworks: frameworkSupport(),
  checks: staticChecks(),
  leaks: sensitiveLeaks(),
};
const hasFindings =
  Boolean(result.vulns.error) ||
  result.vulns.advisories.length > 0 ||
  result.outdated.some((p) => p.level !== "patch") ||
  result.frameworks.some((f) => !f.covered) ||
  result.checks.some((c) => !c.ok) ||
  result.leaks.length > 0;
const markdown = toMarkdown(result);

const outIndex = process.argv.indexOf("--out");
if (outIndex !== -1) {
  fs.writeFileSync(process.argv[outIndex + 1], JSON.stringify({ hasFindings, markdown }, null, 2));
  console.log(`hasFindings=${hasFindings} → ${process.argv[outIndex + 1]}`);
} else {
  console.log(markdown);
}
