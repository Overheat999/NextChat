import React, { useState } from "react";
import { IconButton } from "./button";
import { GeminiSparkleIcon } from "./gemini-icons";
import { Modal, PasswordInput } from "./ui-lib";
import { useAccessStore } from "../store";
import Locale, { getLang } from "../locales";

export function AuthPromptModal(props: { onClose: () => void }) {
  const accessStore = useAccessStore();
  const [accessCode, setAccessCode] = useState(accessStore.accessCode ?? "");
  const [googleApiKey, setGoogleApiKey] = useState(
    accessStore.googleApiKey ?? "",
  );
  const [errorMsg, setErrorMsg] = useState("");

  const lang = getLang();
  const showApiKeyInput = !accessStore.hideUserApiKey;

  const title =
    lang === "cn" ? "访问验证" : lang === "tw" ? "存取驗證" : "Access Required";
  const subtitle = showApiKeyInput
    ? lang === "cn"
      ? "检测到您尚未输入访问密码或密钥，请输入后继续使用。"
      : lang === "tw"
      ? "偵測到您尚未輸入存取密碼或金鑰，請輸入後繼續使用。"
      : "Please enter an access code or your Google API key to continue."
    : lang === "cn"
    ? "检测到您尚未输入访问密码，请输入后继续使用。"
    : lang === "tw"
    ? "偵測到您尚未輸入存取密碼，請輸入後繼續使用。"
    : "Please enter the access code to continue.";
  const emptyError = showApiKeyInput
    ? lang === "cn"
      ? "请输入访问密码或密钥"
      : lang === "tw"
      ? "請輸入存取密碼或金鑰"
      : "Please enter an access code or API key."
    : lang === "cn"
    ? "请输入访问密码"
    : lang === "tw"
    ? "請輸入存取密碼"
    : "Please enter the access code.";

  const handleConfirm = () => {
    const trimmedCode = accessCode.trim();
    const trimmedKey = googleApiKey.trim();
    if (!trimmedCode && (!showApiKeyInput || !trimmedKey)) {
      setErrorMsg(emptyError);
      return;
    }
    accessStore.update((access) => {
      if (trimmedCode) access.accessCode = trimmedCode;
      if (showApiKeyInput && trimmedKey) access.googleApiKey = trimmedKey;
    });
    props.onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleConfirm();
    }
  };

  return (
    <div className="modal-mask">
      <Modal
        title={title}
        onClose={props.onClose}
        actions={[
          <IconButton
            key="cancel"
            text={Locale.UI.Cancel}
            onClick={props.onClose}
            bordered
          />,
          <IconButton
            key="confirm"
            text={Locale.UI.Confirm}
            type="primary"
            onClick={handleConfirm}
          />,
        ]}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "14px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              opacity: 0.85,
            }}
          >
            <span className="no-dark" style={{ display: "inline-flex" }}>
              <GeminiSparkleIcon size={24} />
            </span>
            <span>{subtitle}</span>
          </div>

          {accessStore.needCode && (
            <div
              style={{ display: "flex", flexDirection: "column", gap: "6px" }}
            >
              <label style={{ fontSize: "12px", opacity: 0.7 }}>
                {Locale.Settings.Access.AccessCode.Title}
              </label>
              <PasswordInput
                aria={Locale.Settings.ShowPassword}
                aria-label={Locale.Auth.Input}
                autoFocus
                value={accessCode}
                placeholder={Locale.Auth.Input}
                onKeyDown={handleKeyDown}
                onChange={(e) => {
                  setErrorMsg("");
                  setAccessCode(e.currentTarget.value);
                }}
              />
            </div>
          )}

          {showApiKeyInput && (
            <div
              style={{ display: "flex", flexDirection: "column", gap: "6px" }}
            >
              <label style={{ fontSize: "12px", opacity: 0.7 }}>
                {Locale.Settings.Access.Google.ApiKey.Title}
              </label>
              <PasswordInput
                aria={Locale.Settings.ShowPassword}
                aria-label={Locale.Settings.Access.Google.ApiKey.Placeholder}
                autoFocus={!accessStore.needCode}
                value={googleApiKey}
                placeholder={Locale.Settings.Access.Google.ApiKey.Placeholder}
                onKeyDown={handleKeyDown}
                onChange={(e) => {
                  setErrorMsg("");
                  setGoogleApiKey(e.currentTarget.value);
                }}
              />
            </div>
          )}

          {errorMsg && (
            <div style={{ color: "#d93025", fontSize: "12px" }}>{errorMsg}</div>
          )}
        </div>
      </Modal>
    </div>
  );
}
