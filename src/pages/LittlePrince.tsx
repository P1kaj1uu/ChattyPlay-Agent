import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { FullscreenOutlined, LoadingOutlined } from "@ant-design/icons";
import styled from "styled-components";
import { Empty } from "antd";
const Page = styled.section`
  overflow: hidden;
  border: 1px solid #e4e6e0;
  border-radius: 16px;
  background: #fff;
  header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    padding: 18px 22px;
  }
  h1 {
    margin: 0;
    color: #2c302a;
    font-size: 20px;
    font-weight: 600;
  }
  .actions {
    display: flex;
    gap: 16px;
    align-items: center;
  }
  button,
  a {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 0;
    font: inherit;
    font-size: 12px;
    color: #687561;
    background: none;
    border: 0;
    cursor: pointer;
    text-decoration: none;
  }
  button:hover,
  a:hover {
    color: #303a2c;
  }
  button:focus-visible,
  a:focus-visible {
    outline: 2px solid #687561;
    outline-offset: 4px;
  }
  .stage {
    position: relative;
    background: #10131a;
  }
  .loading {
    position: absolute;
    inset: 0;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 14px;
    background: #10131a;
    color: #c9d0c0;
    font-size: 13px;
  }
  .loading .anticon {
    font-size: 26px;
  }
  @media (prefers-reduced-motion: reduce) {
    .loading .anticon-spin {
      animation: none;
    }
  }
  .unavailable {
    display: grid;
    place-items: center;
    width: 100%;
    height: 75vh;
    min-height: 580px;
    background: #fff;
    padding: 24px;
  }
  button:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  .stage:fullscreen {
    display: flex;
  }
  .stage:fullscreen .unavailable {
    height: 100vh;
    min-height: 0;
  }
  iframe {
    display: block;
    width: 100%;
    height: 75vh;
    min-height: 580px;
    border: 0;
  }
  .stage:fullscreen iframe {
    height: 100vh;
    min-height: 0;
  }
  .mobile-note {
    display: none;
    padding: 0 18px 16px;
    margin: 0;
    color: #7b8076;
    font-size: 12px;
    line-height: 1.8;
  }
  @media (max-width: 900px), (pointer: coarse) {
    .mobile-note {
      display: block;
    }
  }
  @media (max-width: 600px) {
    border-radius: 9px;
    header {
      padding: 16px;
    }
    h1 {
      font-size: 18px;
    }
    .actions {
      gap: 12px;
    }
    iframe,
    .unavailable {
      min-height: 440px;
      height: 70vh;
    }
  }
`;
function gameUrl(): string | undefined {
  try {
    const value = import.meta.env.VITE_GAMES_API_URL?.trim();
    if (!value || value.startsWith("your_")) return undefined;
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) &&
      !url.username &&
      !url.password
      ? url.href
      : undefined;
  } catch {
    return undefined;
  }
}
const LittlePrince: React.FC = () => {
  const { t } = useTranslation();
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const source = gameUrl();
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">(
    source ? "loading" : "unavailable",
  );
  const loading = status === "loading";
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finishLoading = (next: "ready" | "unavailable") => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
    setStatus(next);
  };
  useEffect(() => {
    // Cross-origin frames do not reliably emit errors, so always bound the wait.
    if (!source) return;
    timer.current = setTimeout(() => finishLoading("unavailable"), 30000);
    return () => {
      if (timer.current !== null) clearTimeout(timer.current);
    };
  }, [source]);
  const fullscreen = async () => {
    try {
      await stage.current?.requestFullscreen();
      frame.current?.focus();
    } catch {
      frame.current?.focus();
    }
  };
  return (
    <Page aria-label={t("littlePrince.title")}>
      {status !== "unavailable" && (
        <>
          <header>
            <h1>{t("littlePrince.title")}</h1>
            <div className="actions">
              <button type="button" onClick={() => void fullscreen()}>
                <FullscreenOutlined />
                {t("littlePrince.fullscreen")}
              </button>
            </div>
          </header>
          <p className="mobile-note">{t("littlePrince.desktopNote")}</p>
        </>
      )}
      <div ref={stage} className="stage" aria-busy={loading}>
        {loading && (
          <div className="loading" role="status">
            <LoadingOutlined />
            <span>{t("littlePrince.loading")}</span>
          </div>
        )}
        {status === "unavailable" ? (
          <div className="unavailable" role="status">
            <Empty description={t("littlePrince.unavailable")} />
          </div>
        ) : (
          <iframe
            ref={frame}
            src={source}
            title={t("littlePrince.title")}
            onLoad={() => finishLoading("ready")}
            onError={() => finishLoading("unavailable")}
            allow="autoplay; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        )}
      </div>
    </Page>
  );
};
export default LittlePrince;
