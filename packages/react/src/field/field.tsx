import type { Contract } from "@haekii-studio/ui/contract";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";

type FieldContract = Contract["field"];

/** 필드가 안쪽 입력 칸에 넘기는 연결. */
interface FieldContextValue {
  controlId: string;
  labelId: string;
  describedBy: string | undefined;
  invalid: boolean;
  warning: boolean;
  valid: boolean;
  required: boolean;
  disabled: boolean;
  size: FieldContract["size"] | undefined;
  registerButtonControl: () => () => void;
}

const FieldContext = createContext<FieldContextValue | null>(null);

interface ControlProps {
  id?: string;
  "aria-describedby"?: string;
  required?: boolean;
  disabled?: boolean;
}

interface ControlStateOptions {
  warning?: boolean;
  valid?: boolean;
  /** button 기반 트리거(DatePicker·TimePicker)처럼 네이티브 required·aria-required를 쓸 수 없을 때 true */
  buttonTrigger?: boolean;
}

/**
 * 필드 안에 놓인 입력 칸이 필드의 연결을 받는다.
 * id·필수·비활성은 입력 칸에 직접 준 값이 먼저이고, aria-describedby는 둘을 잇고, 상태 우선순위는 invalid > warning > valid다.
 * 필드 밖이면 입력 칸 자신의 값을 그대로 돌려준다.
 */
export function useFieldControl(
  own: ControlProps,
  invalid: boolean | undefined,
  options?: ControlStateOptions,
) {
  const field = useContext(FieldContext);
  const registerButtonControl = field?.registerButtonControl;
  const isButtonTrigger = Boolean(options?.buttonTrigger);
  useEffect(() => {
    if (!isButtonTrigger || !registerButtonControl) return;
    return registerButtonControl();
  }, [isButtonTrigger, registerButtonControl]);

  const describedBy =
    [own["aria-describedby"], field?.describedBy].filter(Boolean).join(" ") || undefined;
  const isInvalid = Boolean(invalid || field?.invalid);
  const isWarning = !isInvalid && Boolean(options?.warning || field?.warning);
  const isValid = !isInvalid && !isWarning && Boolean(options?.valid || field?.valid);
  return {
    id: own.id ?? field?.controlId,
    "aria-describedby": describedBy,
    required: own.required ?? (field?.required || undefined),
    disabled: own.disabled ?? (field?.disabled || undefined),
    "aria-invalid": isInvalid ? true : undefined,
    "data-warning": isWarning ? "" : undefined,
    "data-valid": isValid ? "" : undefined,
  };
}

/** 필드 라벨 id 등 보조 연결이 필요한 복합 입력(RadioGroup 등)용 훅. */
export function useFieldLabelId(): string | undefined {
  return useContext(FieldContext)?.labelId;
}

/** 폼 필드 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface FieldProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** 라벨 */
  label?: ReactNode;
  /** 도움말. 입력 칸의 aria-describedby로 잇는다 */
  description?: ReactNode;
  /** 오류 문구. 주면 오류 상태가 되고 입력 칸의 aria-describedby로 잇는다 */
  error?: ReactNode;
  /** 경고 문구. 주면 경고 상태가 되고 입력 칸의 aria-describedby로 잇는다 */
  warningMessage?: ReactNode;
  /** 성공 문구. 주면 성공 상태가 되고 입력 칸의 aria-describedby로 잇는다 */
  successMessage?: ReactNode;
  /** 글자 수 등 보조 카운터 표시 자리 */
  counter?: ReactNode;
  /** 필수 입력. 라벨에 *를 보이고 안쪽 입력 칸에 required를 준다 */
  required?: boolean;
  /** 오류 상태. 안쪽 입력 칸에 aria-invalid를 준다 */
  invalid?: boolean;
  /** 경고 상태. 오류 상태가 아닐 때 안쪽 입력 칸에 data-warning을 준다 */
  warning?: boolean;
  /** 성공 상태. 오류·경고 상태가 아닐 때 안쪽 입력 칸에 data-valid를 준다 */
  valid?: boolean;
  /** 비활성. 안쪽 입력 칸에 disabled를 준다 */
  disabled?: boolean;
  /**
   * 배치
   * @default "vertical"
   */
  orientation?: FieldContract["orientation"];
  /**
   * 안쪽 입력 칸 크기. 가로 배치에서 라벨 세로 중앙을 맞춘다
   * @default "m"
   */
  size?: FieldContract["size"];
  /** 입력 칸 id. 라벨의 for가 된다. 주지 않으면 만든다 */
  htmlFor?: string;
  /** 도움말 id. 주지 않으면 만든다 */
  descriptionId?: string;
  /** 오류 문구 id. 주지 않으면 만든다 */
  errorId?: string;
  /** 경고 문구 id. 주지 않으면 만든다 */
  warningId?: string;
  /** 성공 문구 id. 주지 않으면 만든다 */
  successId?: string;
  children?: ReactNode;
}

/**
 * 폼 필드. `<div class="hkui-field">` 안에 라벨·입력 칸·도움말·상태 문구를 그린다.
 * 안에 둔 폼 컨트롤은 따로 적지 않아도 라벨, aria-describedby, aria-invalid, data-warning, data-valid, required, disabled가 이어진다.
 * 버튼 기반 트리거(DatePicker·TimePicker)는 ARIA 규격상 aria-required를 달지 않고 라벨 안 숨김 텍스트 "(필수)"로 알린다.
 */
export function Field({
  label,
  description,
  error,
  warningMessage,
  successMessage,
  counter,
  required = false,
  invalid = false,
  warning = false,
  valid = false,
  disabled = false,
  orientation,
  size,
  htmlFor,
  descriptionId,
  errorId,
  warningId,
  successId,
  className,
  children,
  ...rest
}: FieldProps) {
  const id = useId();
  const controlId = htmlFor ?? `${id}control`;
  const labelId = `${id}label`;
  const ownDescriptionId = descriptionId ?? `${id}description`;
  const ownErrorId = errorId ?? `${id}error`;
  const ownWarningId = warningId ?? `${id}warning`;
  const ownSuccessId = successId ?? `${id}success`;
  const [buttonControlCount, setButtonControlCount] = useState(0);
  const registerButtonControl = useCallback(() => {
    setButtonControlCount((count) => count + 1);
    return () => setButtonControlCount((count) => Math.max(0, count - 1));
  }, []);

  const hasDescription = description != null && description !== false;
  const hasError = error != null && error !== false;
  const hasWarning = warningMessage != null && warningMessage !== false;
  const hasSuccess = successMessage != null && successMessage !== false;
  const hasCounter = counter != null && counter !== false;
  const isInvalid = invalid || hasError;
  const isWarning = !isInvalid && (warning || hasWarning);
  const isValid = !isInvalid && !isWarning && (valid || hasSuccess);
  const describedBy =
    [
      hasDescription && ownDescriptionId,
      hasWarning && ownWarningId,
      hasSuccess && ownSuccessId,
      hasError && ownErrorId,
    ]
      .filter(Boolean)
      .join(" ") || undefined;
  const context = useMemo(
    () => ({
      controlId,
      labelId,
      describedBy,
      invalid: isInvalid,
      warning: isWarning,
      valid: isValid,
      required,
      disabled,
      size,
      registerButtonControl,
    }),
    [
      controlId,
      labelId,
      describedBy,
      isInvalid,
      isWarning,
      isValid,
      required,
      disabled,
      size,
      registerButtonControl,
    ],
  );

  return (
    <FieldContext value={context}>
      <div
        {...rest}
        className={className ? `hkui-field ${className}` : "hkui-field"}
        data-orientation={orientation}
        data-size={size}
        data-invalid={isInvalid ? "" : undefined}
        data-warning={isWarning ? "" : undefined}
        data-valid={isValid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        data-required={required ? "" : undefined}
      >
        {label != null && label !== false && (
          <label className="hkui-field-label" id={labelId} htmlFor={controlId}>
            {label}
            {required && (
              <>
                <span className="hkui-field-required" aria-hidden="true">
                  *
                </span>
                {buttonControlCount > 0 && <span className="hkui-field-sr-only"> (필수)</span>}
              </>
            )}
          </label>
        )}
        {children}
        {hasDescription && (
          <p className="hkui-field-description" id={ownDescriptionId}>
            {description}
          </p>
        )}
        {hasWarning && (
          <p className="hkui-field-warning" id={ownWarningId} role="status">
            {warningMessage}
          </p>
        )}
        {hasSuccess && (
          <p className="hkui-field-success" id={ownSuccessId} role="status">
            {successMessage}
          </p>
        )}
        {hasError && (
          <p className="hkui-field-error" id={ownErrorId} role="alert">
            {error}
          </p>
        )}
        {hasCounter && <span className="hkui-field-counter">{counter}</span>}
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
