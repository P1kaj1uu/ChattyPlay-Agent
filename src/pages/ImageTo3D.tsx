import HCaptcha from "@hcaptcha/react-hcaptcha";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  CodeSandboxOutlined,
  DownloadOutlined,
  LoadingOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import styled from "styled-components";
import { Image, message } from "antd";
import { prepare3dImage } from "@/utils/prepare3dImage";
import { DramaPage } from "@/components/drama/styles";
const Page = styled(DramaPage)`
  .upload {
    display: grid;
    place-items: center;
    min-height: 228px;
    padding: 16px;
    border: 1px dashed #bfc7b7;
    border-radius: 12px;
    background: #f5f6f2;
    text-align: center;
    gap: 12px;
    color: #828891;
  }
  .upload:focus-within {
    outline: 2px solid #63758b;
  }
  .upload .ant-image {
    max-width: 100%;
  }
  .upload img {
    outline: 1px solid rgb(0 0 0 / 10%);
    max-width: 100%;
    max-height: 260px;
    object-fit: contain;
    border-radius: 6px;
  }
  .upload-action {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    width: 100%;
    min-height: 188px;
    border: 0;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  .upload-action .anticon {
    font-size: 24px;
  }
  .upload-footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    width: 100%;
  }
  .upload-footer small {
    font-size: 11px;
    line-height: 1.8;
  }
  .options {
    margin-top: 22px;
  }
  .task-id {
    overflow-wrap: anywhere;
  }
  .success {
    color: #4f635a;
  }
`;
class CaptchaError extends Error {}

const ImageTo3D: React.FC = () => {
  const { t, i18n } = useTranslation();
  const text = (key: string) => t(`model3d.${key}`);
  const hcaptchaRef = useRef<HCaptcha | null>(null);
  const captchaReady = useRef(false);
  const captchaPromiseRef = useRef<{
    finish: (token?: string, error?: string) => void;
    execute: () => void;
  } | null>(null);
  const verifyCaptcha = (signal: AbortSignal): Promise<string> => {
    if (signal.aborted) return Promise.reject(new CaptchaError("已取消验证"));
    const sitekey = import.meta.env.VITE_HCAPTCHA_SITE_KEY?.trim();
    if (!sitekey || sitekey.startsWith("your_"))
      return Promise.reject(new CaptchaError("请先配置 hCaptcha Site Key"));
    if (captchaPromiseRef.current)
      return Promise.reject(new CaptchaError("请先完成当前验证"));
    return new Promise((resolve, reject) => {
      const cancel = () => finish(undefined, "已取消验证");
      const timeoutId = setTimeout(
        () =>
          finish(
            undefined,
            captchaReady.current
              ? "验证超时，请重试"
              : "验证码加载超时，请检查网络后重试",
          ),
        120000,
      );
      const finish = (token?: string, error?: string) => {
        if (!captchaPromiseRef.current) return;
        captchaPromiseRef.current = null;
        clearTimeout(timeoutId);
        signal.removeEventListener("abort", cancel);
        hcaptchaRef.current?.resetCaptcha();
        if (token) resolve(token);
        else reject(new CaptchaError(error || "验证失败，请重试"));
      };
      let executed = false;
      const execute = () => {
        if (executed || !captchaReady.current || !hcaptchaRef.current) return;
        executed = true;
        try {
          hcaptchaRef.current.execute();
        } catch {
          finish(undefined, "验证失败，请重试");
        }
      };
      captchaPromiseRef.current = { finish, execute };
      signal.addEventListener("abort", cancel, { once: true });
      execute();
    });
  };
  const [image, setImage] = useState("");
  const [preview, setPreview] = useState("");
  const [processing, setProcessing] = useState(false);
  const previewUrl = useRef("");
  const fileInput = useRef<HTMLInputElement>(null);
  const [format, setFormat] = useState("glb");
  const [detail, setDetail] = useState("medium");
  const [id, setId] = useState("");
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState("queued");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const controller = useRef<AbortController | null>(null);
  const selection = useRef(0);
  useEffect(() => {
    try {
      localStorage.removeItem("chattyplay-model3d-task");
    } catch {
      /* Clear legacy task persistence when available. */
    }
    return () => {
      controller.current?.abort();
      selection.current++;
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    };
  }, []);
  const choose = async (file?: File) => {
    const version = ++selection.current;
    setImage("");
    setError("");
    setPreview("");
    setProcessing(false);
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    previewUrl.current = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("IMAGE_TYPE");
      return;
    }
    if (file.size > 30 * 1024 * 1024) {
      setError("IMAGE_SIZE");
      return;
    }
    previewUrl.current = URL.createObjectURL(file);
    setPreview(previewUrl.current);
    setProcessing(true);
    try {
      const data = await prepare3dImage(file);
      if (selection.current === version) setImage(data);
    } catch {
      if (selection.current === version) setError("IMAGE_PROCESSING");
    } finally {
      if (selection.current === version) setProcessing(false);
    }
  };

  const run = async (resume = false) => {
    if (controller.current || (!resume && !image)) return;
    const abort = new AbortController();
    controller.current = abort;
    setBusy(true);
    setError("");
    const signal = AbortSignal.any([
      abort.signal,
      AbortSignal.timeout(20 * 60 * 1000),
    ]);
    const json = async (path: string, body?: unknown) => {
      const res = await fetch("/api/model3d/" + path, {
        ...(body
          ? {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(body),
            }
          : {}),
        signal,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "PROVIDER_ERROR");
      return data;
    };
    try {
      let taskId = id;
      if (!resume) {
        await verifyCaptcha(abort.signal);
        const task = await json("generate", { image, format, detail });
        if (typeof task.id !== "string" || !/^[\w-]{1,200}$/.test(task.id))
          throw new Error("INVALID_RESPONSE");
        taskId = task.id;
        setId(taskId);
        setUrl("");
        setStatus("queued");
      }
      while (true) {
        const task = await json("tasks/" + encodeURIComponent(taskId));
        signal.throwIfAborted();
        setStatus(task.status);
        if (task.status === "succeeded") {
          if (typeof task.url !== "string" || !task.url.startsWith("https://"))
            throw new Error("INVALID_RESPONSE");
          setUrl(task.url);
          break;
        }
        await new Promise<void>((resolve, reject) => {
          const cancel = () => {
            clearTimeout(timer);
            reject(signal.reason);
          };
          const timer = setTimeout(() => {
            signal.removeEventListener("abort", cancel);
            resolve();
          }, 5000);
          signal.addEventListener("abort", cancel, { once: true });
          if (signal.aborted) cancel();
        });
      }
    } catch (cause) {
      if (!abort.signal.aborted) {
        if (cause instanceof CaptchaError) message.error(cause.message);
        else {
          const code = signal.aborted
            ? "TIMEOUT"
            : cause instanceof Error
              ? cause.message
              : "PROVIDER_ERROR";
          setError(
            i18n.exists(`model3d.errors.${code}`) ? code : "PROVIDER_ERROR",
          );
        }
      }
    } finally {
      controller.current = null;
      if (!abort.signal.aborted) setBusy(false);
    }
  };
  return (
    <Page>
      <HCaptcha
        ref={hcaptchaRef}
        sitekey={import.meta.env.VITE_HCAPTCHA_SITE_KEY || ""}
        size="invisible"
        onReady={() => {
          captchaReady.current = true;
          captchaPromiseRef.current?.execute();
        }}
        onVerify={(token) => captchaPromiseRef.current?.finish(token)}
        onError={() =>
          captchaPromiseRef.current?.finish(undefined, "验证失败，请重试")
        }
        onExpire={() =>
          captchaPromiseRef.current?.finish(undefined, "验证已过期，请重新验证")
        }
        onChalExpired={() =>
          captchaPromiseRef.current?.finish(undefined, "验证已过期，请重新验证")
        }
        onClose={() =>
          captchaPromiseRef.current?.finish(undefined, "已取消验证")
        }
      />
      <header>
        <h1>{text("title")}</h1>
        <p className="description">{text("subtitle")}</p>
      </header>
      <div className="content">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void run();
          }}
        >
          <label className="label" htmlFor="model3d-image">
            {text("image")}
          </label>
          <div className="upload">
            <input
              ref={fileInput}
              id="model3d-image"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              hidden
              disabled={busy}
              onChange={(e) => {
                void choose(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            {preview ? (
              <>
                <Image
                  src={preview}
                  alt={text("image")}
                  style={{
                    maxHeight: 260,
                    objectFit: "contain",
                    maxWidth: "100%",
                  }}
                />
                <div className="upload-footer">
                  <small>{text("previewHint")}</small>
                  <button
                    type="button"
                    className="button"
                    disabled={busy}
                    onClick={() => fileInput.current?.click()}
                  >
                    <UploadOutlined />
                    {text("replace")}
                  </button>
                </div>
              </>
            ) : (
              <button
                type="button"
                className="upload-action"
                disabled={busy}
                onClick={() => fileInput.current?.click()}
              >
                <UploadOutlined />
                <span>{text("upload")}</span>
              </button>
            )}
          </div>
          <p className="download-note">{text("requirements")}</p>
          <div className="options">
            <label>
              <span className="label">{text("format")}</span>
              <select
                value={format}
                disabled={busy}
                onChange={(e) => setFormat(e.target.value)}
              >
                {["glb", "obj", "usd", "usdz"].map((v) => (
                  <option key={v} value={v}>
                    {v.toUpperCase()}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="label">{text("detail")}</span>
              <select
                value={detail}
                disabled={busy}
                onChange={(e) => setDetail(e.target.value)}
              >
                {["low", "medium", "high"].map((v) => (
                  <option key={v} value={v}>
                    {text(v)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="buttons">
            <button
              className="button primary"
              disabled={busy || processing || !image}
            >
              {busy || processing ? (
                <LoadingOutlined />
              ) : (
                <CodeSandboxOutlined />
              )}
              {text(
                processing ? "processing" : busy ? "generating" : "generate",
              )}
            </button>
            {busy && (
              <button
                type="button"
                className="button"
                onClick={() => {
                  controller.current?.abort();
                  setBusy(false);
                }}
              >
                {text("stop")}
              </button>
            )}
          </div>
          {error && (
            <div className="error" role="alert">
              {text(`errors.${error}`)}
            </div>
          )}
        </form>
        <div className="result">
          <span className="label">{text("result")}</span>
          <div className="preview" aria-busy={busy}>
            <div className={`empty ${url ? "success" : ""}`} role="status">
              {busy ? <LoadingOutlined /> : <CodeSandboxOutlined />}
              <span>{text(busy ? status : url ? "ready" : "empty")}</span>
              {url && (
                <a
                  className="button"
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  download
                >
                  <DownloadOutlined />
                  {text("download")}
                </a>
              )}
            </div>
          </div>
          {id && (
            <div className="result-footer">
              <span className="result-info task-id">
                {text("task")} {id}
              </span>
              {!busy && (
                <button
                  className="button"
                  type="button"
                  onClick={() => void run(true)}
                >
                  {text("resume")}
                </button>
              )}
            </div>
          )}
          <p className="download-note">{text("note")}</p>
        </div>
      </div>
    </Page>
  );
};
export default ImageTo3D;
