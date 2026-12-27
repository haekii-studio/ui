import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@astrojs/react";
import { defineConfig } from "astro/config";
import astroToc from "astro-better-toc";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  site: "https://ui.haekii.org",
  output: "static",
  prefetch: {
    defaultStrategy: "hover",
  },
  // 렌더된 HTML의 article 안 제목(h2)으로 문서 오른쪽 빠른 목차를 채운다.
  // React는 컴포넌트 문서에서 React 어댑터 견본을 아일랜드로 그릴 때 쓴다.
  integrations: [astroToc(), react()],
  devToolbar: {
    enabled: false,
  },
  server: {
    host: true,
    port: 5176,
  },
  vite: {
    // 패키지의 api.json(속성 표 데이터)과 소스를 개발 서버에서도 묶어 읽는다.
    // 묶지 않으면 Node가 JSON·TS를 일반 모듈로 불러오려다 실패한다.
    ssr: {
      noExternal: ["@haekii-studio/ui", "@haekii-studio/ui-react", "@haekii-studio/ui-angular"],
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src"),
        // 토큰 문서가 테마·sys 원본 CSS를 글로 옮겨 적지 않고 빌드 때 읽어 그리도록 원본 폴더를 연다.
        "@hkui-styles-src": path.resolve(__dirname, "../../packages/ui/src/styles"),
      },
    },
  },
});
