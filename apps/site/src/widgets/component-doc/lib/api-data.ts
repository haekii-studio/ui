// 빌드 타임 서버 전용: React·Angular api.json에서 컴포넌트 하나의 API 표 데이터를 뽑는다.
import angularApi from "@haekii-studio/ui-angular/api.json";
import reactApi from "@haekii-studio/ui-react/api.json";
import type { Impl } from "@/entities/catalog";

interface ApiPropRow {
  name: string;
  type: string | null;
  defaultValue: string | null;
  description: string | null;
}

export interface ApiTableData {
  ident: string;
  props: ApiPropRow[];
}

const QUOTED = /^(["'])(.*)\1$/;

export function extractApiData(impl: Impl, name: string): ApiTableData {
  const react = impl === "react" ? reactApi.find((item) => item.name === name) : undefined;
  const angular = impl === "angular" ? angularApi.find((item) => item.name === name) : undefined;
  const entry = react ?? angular;
  if (!entry) throw new Error(`${impl} api.json에 없는 이름입니다: ${name}`);
  return {
    ident: react ? `<${react.name} />` : (angular?.selector ?? entry.name),
    props: entry.props.map((prop) => ({
      name: prop.name,
      type: prop.type,
      defaultValue: prop.default?.replace(QUOTED, "$2") ?? null,
      description: prop.description,
    })),
  };
}
