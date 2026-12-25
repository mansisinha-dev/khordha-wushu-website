import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

export default function PasswordInput({
  id,
  value,
  onChange,
  required = false,
  minLength,
  maxLength = 72,
  autoComplete = "current-password",
  placeholder = "",
}) {
  const [visible, setVisible] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!visible) return undefined;
    const timer = setTimeout(() => setVisible(false), 3000);
    return () => clearTimeout(timer);
  }, [visible]);

  return (
    <div
      ref={wrapRef}
      className="password-field"
      onBlur={(e) => {
        if (visible && !wrapRef.current?.contains(e.relatedTarget)) {
          setVisible(false);
        }
      }}
    >
      <input
        id={id}
        type={visible ? "text" : "password"}
        className="input password-field__input"
        required={required}
        minLength={minLength}
        maxLength={maxLength}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
      />
      <button
        type="button"
        className="password-field__toggle"
        aria-label={visible ? "Hide password" : "Peek password (3s)"}
        title={visible ? "Hide password" : "Peek password for 3 seconds"}
        onClick={() => setVisible((prev) => !prev)}
      >
        <Icon name={visible ? "eye" : "eyeOff"} size={16} />
      </button>
    </div>
  );
}
