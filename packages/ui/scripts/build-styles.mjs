// 배포용 CSS 번들. index.css가 @import로 잇는 파일을 모두 합쳐 dist/hkui.css 하나로 낸다.
// 쓰는 쪽 브라우저가 파일을 여러 번 요청하지 않게 하려는 것이다.
// 기본 테마(neutral)는 이미 dist/hkui.css에 들어 있으며, 별도 옵트인 테마 번들은 두지 않는다.
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { bundle } from "lightningcss";

const { code } = bundle({ filename: "src/styles/index.css", minify: true });
mkdirSync("dist", { recursive: true });
writeFileSync("dist/hkui.css", code);
// Tailwind 전용 문법(@theme·@custom-variant)은 번들러를 거치지 않고 원문 그대로 복사한다.
copyFileSync("src/tailwind.css", "dist/tailwind.css");
// 이전 빌드에서 남은 옵트인 테마 산출물을 정리한다.
rmSync("dist/themes", { recursive: true, force: true });
