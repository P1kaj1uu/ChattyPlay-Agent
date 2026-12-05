import React, { useEffect, useRef, useState } from "react";
import {
  DownloadOutlined,
  LoadingOutlined,
  VideoCameraOutlined,
} from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { DramaPage } from "@/components/drama/styles";

interface Draft {
  prompt: string;
}
interface Result {
  url: string;
  filename: string;
}
function pause(signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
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

const AIDrama: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [draft, setDraft] = useState<Draft>({ prompt: "" });
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const controller = useRef<AbortController | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mounted = useRef(true);
  const text = (key: string) => t(`drama.${key}`);

  useEffect(() => {
    mounted.current = true;
    try {
      localStorage.removeItem("chattyplay-text-video-draft");
    } catch {
      /* Clear legacy drafts when storage is available. */
    }
    return () => {
      mounted.current = false;
      controller.current?.abort();
    };
  }, []);

  const generate = async (event: React.FormEvent) => {
    event.preventDefault();
    if (controller.current) return;
    if (draft.prompt.trim().length < 4) {
      setError("PROMPT_SHORT");
      return;
    }
    const abort = new AbortController();
    controller.current = abort;
    setLoading(true);
    setError("");
    videoRef.current?.pause();
    try {
      const response = await fetch("/api/drama/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
        signal: AbortSignal.any([abort.signal, AbortSignal.timeout(250000)]),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(
          typeof data.error === "string" ? data.error : "NETWORK_ERROR",
        );
      }
      const submission = await response.json();
      if (
        typeof submission.id !== "string" ||
        !/^[\w-]{1,200}$/.test(submission.id)
      )
        throw new Error("INVALID_MEDIA_RESPONSE");
      const deadline = Date.now() + 15 * 60 * 1000;
      while (true) {
        if (Date.now() > deadline) throw new Error("GENERATION_TIMEOUT");
        await pause(abort.signal);
        const poll = await fetch(
          `/api/drama/tasks/${encodeURIComponent(submission.id)}`,
          { signal: abort.signal },
        );
        const data = await poll.json();
        if (!poll.ok) throw new Error(data.error || "PROVIDER_ERROR");
        if (data.status !== "SUCCESS") continue;
        if (typeof data.url !== "string" || !data.url.startsWith("https://"))
          throw new Error("INVALID_MEDIA_RESPONSE");
        if (!mounted.current) return;
        setResult({ url: data.url, filename: `video-${Date.now()}.mp4` });
        break;
      }
    } catch (cause) {
      if (mounted.current && !abort.signal.aborted) {
        const code = cause instanceof Error ? cause.message : "NETWORK_ERROR";
        setError(i18n.exists(`drama.errors.${code}`) ? code : "NETWORK_ERROR");
      }
    } finally {
      controller.current = null;
      if (mounted.current) setLoading(false);
    }
  };

  return (
    <DramaPage aria-label={text("title")}>
      <header>
        <h1>{text("title")}</h1>
        <p className="description">{text("subtitle")}</p>
      </header>
      <div className="content">
        <form onSubmit={generate}>
          <label className="label" htmlFor="drama-prompt">
            {text("prompt")}
          </label>
          <textarea
            id="drama-prompt"
            value={draft.prompt}
            disabled={loading}
            maxLength={512}
            placeholder={text("placeholder")}
            aria-describedby={error ? "drama-error" : undefined}
            aria-invalid={error === "PROMPT_SHORT"}
            onChange={(event) => {
              setDraft({ ...draft, prompt: event.target.value });
              setError("");
            }}
          />
          <div className="prompt-footer">
            <button
              type="button"
              className="text-button"
              disabled={loading || !draft.prompt}
              onClick={() => {
                setDraft({ ...draft, prompt: "" });
                setError("");
              }}
            >
              {text("clear")}
            </button>
            <span>{draft.prompt.length} / 512</span>
          </div>
          <div className="examples">
            <span>{text("examples")}</span>
            {[0, 1, 2].map((index) => (
              <button
                type="button"
                className="example"
                key={index}
                disabled={loading}
                onClick={() => {
                  setDraft({
                    ...draft,
                    prompt: t(`drama.examplePrompts.${index}`),
                  });
                  setError("");
                }}
              >
                {t(`drama.exampleNames.${index}`)}
              </button>
            ))}
          </div>
          <div className="buttons">
            <button
              className="button primary"
              type="submit"
              disabled={loading || draft.prompt.trim().length < 4}
            >
              {loading ? <LoadingOutlined /> : <VideoCameraOutlined />}
              {text(loading ? "generating" : result ? "retry" : "generate")}
            </button>
            {loading && (
              <button
                className="button"
                type="button"
                onClick={() => controller.current?.abort()}
              >
                {text("cancel")}
              </button>
            )}
          </div>
          {error && (
            <div className="error" id="drama-error" role="alert">
              <p>
                {error === "PROMPT_SHORT"
                  ? text("promptShort")
                  : text(`errors.${error}`)}
              </p>
              {result && error !== "DECODE_ERROR" && (
                <p>{text("keepResult")}</p>
              )}
            </div>
          )}
        </form>
        <div className="result">
          <span className="label">{text("preview")}</span>
          <div
            className={`preview ${result ? "has-video" : ""}`}
            aria-busy={loading}
          >
            {result ? (
              <video
                key={result.url}
                ref={videoRef}
                src={result.url}
                controls
                playsInline
                muted={false}
                preload="metadata"
                aria-label={text("preview")}
                onError={() => setError("DECODE_ERROR")}
              />
            ) : (
              <div className="empty">
                <VideoCameraOutlined />
                <span>{text("empty")}</span>
              </div>
            )}
            {loading && (
              <div className="loading" role="status">
                <LoadingOutlined />
                <span>{text("waiting")}</span>
                <small>{text("waitingHint")}</small>
              </div>
            )}
          </div>
          {result && (
            <>
              <div className="result-footer">
                <span className="result-info" role="status">
                  {text("ready")}
                </span>
                <a
                  className="button"
                  href={result.url}
                  download={result.filename}
                >
                  <DownloadOutlined />
                  {text("download")}
                </a>
              </div>
              <p className="download-note">{text("session")}</p>
            </>
          )}
        </div>
      </div>
    </DramaPage>
  );
};
export default AIDrama;
