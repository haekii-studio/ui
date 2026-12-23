// 배포용 CSS 번들. index.css가 @import로 잇는 파일을 모두 합쳐 dist/hkui.css 하나로 낸다.
// 쓰는 쪽 브라우저가 파일을 여러 번 요청하지 않게 하려는 것이다.
// 기본 테마 밖의 테마는 기본 번들을 키우지 않도록 dist/themes/<이름>.css로 따로 내고, 쓰는 쪽이 골라 불러온다.
import { copyFileSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { bundle } from "lightningcss";

const { code } = bundle({ filename: "src/styles/index.css", minify: true });
mkdirSync("dist", { recursive: true });
writeFileSync("dist/hkui.css", code);
// Tailwind 전용 문법(@theme·@custom-variant)은 번들러를 거치지 않고 원문 그대로 복사한다.
copyFileSync("src/tailwind.css", "dist/tailwind.css");

const THEMES_DIR = "src/styles/themes";
rmSync("dist/themes", { recursive: true, force: true });
mkdirSync("dist/themes", { recursive: true });
for (const file of readdirSync(THEMES_DIR)) {
  // 기본 테마(neutral)는 이미 dist/hkui.css에 들어 있다.
  if (!file.endsWith(".css") || file === "neutral.css") continue;
  const theme = bundle({ filename: `${THEMES_DIR}/${file}`, minify: true });
  writeFileSync(`dist/themes/${file}`, theme.code);
}
