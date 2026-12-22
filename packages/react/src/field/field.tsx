import type { Contract } from "@haekii-studio/ui/contract";
import {
  createContext,
  useContext,
  useId,
  useMemo,
  type HTMLAttributes,
  type ReactNode,
} from "react";

type FieldContract = Contract["field"];

/** 필드가 안쪽 입력 칸에 넘기는 연결. */
interface FieldContextValue {
  controlId: string;
  describedBy: string | undefined;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
}

const FieldContext = createContext<FieldContextValue | null>(null);

interface ControlProps {
  id?: string;
  "aria-describedby"?: string;
  required?: boolean;
  disabled?: boolean;
}

/**
 * 필드 안에 놓인 입력 칸(TextField·Textarea·Select)이 필드의 연결을 받는다.
 * id·필수·비활성은 입력 칸에 직접 준 값이 먼저이고, aria-describedby는 둘을 잇고, 오류 상태는 어느 쪽이든 켜면 켜진다.
 * 필드 밖이면 입력 칸 자신의 값을 그대로 돌려준다.
 */
export function useFieldControl(own: ControlProps, invalid: boolean | undefined) {
  const field = useContext(FieldContext);
  const describedBy =
    [own["aria-describedby"], field?.describedBy].filter(Boolean).join(" ") || undefined;
  return {
    id: own.id ?? field?.controlId,
    "aria-describedby": describedBy,
    required: own.required ?? (field?.required || undefined),
    disabled: own.disabled ?? (field?.disabled || undefined),
    "aria-invalid": invalid || field?.invalid ? true : undefined,
  };
}

/** 폼 필드 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface FieldProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** 라벨 */
  label?: ReactNode;
  /** 도움말. 입력 칸의 aria-describedby로 잇는다 */
  description?: ReactNode;
  /** 오류 문구. 주면 오류 상태가 되고 입력 칸의 aria-describedby로 잇는다 */
  error?: ReactNode;
  /** 필수 입력. 라벨에 *를 보이고 안쪽 입력 칸에 required를 준다 */
  required?: boolean;
  /** 오류 상태. 안쪽 입력 칸에 aria-invalid를 준다 */
  invalid?: boolean;
  /** 비활성. 안쪽 입력 칸에 disabled를 준다 */
  disabled?: boolean;
  /**
   * 배치
   * @default "vertical"
   */
  orientation?: FieldContract["orientation"];
  /** 입력 칸 id. 라벨의 for가 된다. 주지 않으면 만든다 */
  htmlFor?: string;
  /** 도움말 id. 주지 않으면 만든다 */
  descriptionId?: string;
  /** 오류 문구 id. 주지 않으면 만든다 */
  errorId?: string;
  children?: ReactNode;
}

/**
 * 폼 필드. `<div class="hkui-field">` 안에 라벨·입력 칸·도움말·오류 문구를 그린다.
 * 안에 둔 TextField·Textarea·Select는 따로 적지 않아도 라벨의 for, aria-describedby, aria-invalid, required, disabled가 이어진다.
 * 다른 입력 칸을 넣을 때는 htmlFor·descriptionId·errorId로 정한 id를 그 칸에 직접 준다.
 */
export function Field({
  label,
  description,
  error,
  required = false,
  invalid = false,
  disabled = false,
  orientation,
  htmlFor,
  descriptionId,
  errorId,
  className,
  children,
  ...rest
}: FieldProps) {
  const id = useId();
  const controlId = htmlFor ?? `${id}control`;
  const ownDescriptionId = descriptionId ?? `${id}description`;
  const ownErrorId = errorId ?? `${id}error`;
  const hasDescription = description != null && description !== false;
  const hasError = error != null && error !== false;
  const isInvalid = invalid || hasError;
  const describedBy =
    [hasDescription && ownDescriptionId, hasError && ownErrorId].filter(Boolean).join(" ") ||
    undefined;
  const context = useMemo(
    () => ({ controlId, describedBy, invalid: isInvalid, required, disabled }),
    [controlId, describedBy, isInvalid, required, disabled],
  );

  return (
    <FieldContext value={context}>
      <div
        {...rest}
        className={className ? `hkui-field ${className}` : "hkui-field"}
        data-orientation={orientation}
        data-invalid={isInvalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        data-required={required ? "" : undefined}
      >
        {label != null && label !== false && (
          <label className="hkui-field-label" htmlFor={controlId}>
            {label}
            {required && (
              <span className="hkui-field-required" aria-hidden="true">
                *
              </span>
            )}
          </label>
        )}
        {children}
        {hasDescription && (
          <p className="hkui-field-description" id={ownDescriptionId}>
            {description}
          </p>
        )}
        {hasError && (
          <p className="hkui-field-error" id={ownErrorId} role="alert">
            {error}
          </p>
        )}
      </div>
    </FieldContext>
  );
}

/** 필드 묶음 속성. */
export interface FieldGroupProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

/** 필드 묶음. 여러 폼 필드를 같은 간격으로 세로로 쌓는다(`<div class="hkui-field-group">`). */
export function FieldGroup({ className, ...rest }: FieldGroupProps) {
  return (
    <div {...rest} className={className ? `hkui-field-group ${className}` : "hkui-field-group"} />
  );
}
