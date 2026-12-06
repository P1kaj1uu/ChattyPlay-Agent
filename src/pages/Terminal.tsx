import { sshTerminal } from '../components/terminal/connection';
import { useTranslation } from "react-i18next";
import { useEffect, useRef, useState } from "react";
import {
  shortcutKey,
  appKeys,
  isMacClient,
} from "../components/terminal/keyboard";
import TerminalPane from "../components/terminal/TerminalPane";
import {
  themes,
  type Handle,
  type Session,
  type Theme,
} from "../components/terminal/types";
import { TerminalStyles } from "../components/terminal/TerminalStyles";
import {
  Plus,
  X,
  Search,
  Settings2,
  Columns2,
  ChevronDown,
  TerminalSquare,
  Copy,
  Download,
  Trash2,
  ArrowUpRight,
  Maximize2,
  RotateCcw,
  ClipboardPaste,
} from "../components/terminal/icons";
import "../components/terminal/vendor/xterm.css";

let nextId = 1;

export default function Terminal() {
  const { t } = useTranslation();
  const [sessions, setSessions] = useState<Session[]>(() => [
    { id: nextId++, title: "shell" },
  ]);
  const [active, setActive] = useState(() => sessions[0].id);
  const mac = isMacClient();
  const mod = mac ? "⌘" : "Ctrl+Shift+";
  const [shellName, setShellName] = useState("shell");
  const [statuses, setStatuses] = useState<Record<number, string>>({});
  const [fontSize, setFontSize] = useState(
    () => Number(localStorage.getItem("terminal-font")) || 14,
  );
  const [theme, setTheme] = useState<Theme>(() =>
    (localStorage.getItem("terminal-theme") as Theme) in themes
      ? (localStorage.getItem("terminal-theme") as Theme)
      : "graphite",
  );
  const [settings, setSettings] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [split, setSplit] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [menu, setMenu] = useState(false);
  const [toast, setToast] = useState<{ key: string; values?: Record<string, string | number> } | null>(null);
  const handles = useRef(new Map<number, Handle>());
  const add = () => {
    const id = nextId++;
    setSessions((s) => [...s, { id, title: shellName }]);
    setActive(id);
    setMinimized(false);
  };
  const close = (id: number) => {
    if (sessions.length === 1) {
      setSessions([]);
      setMinimized(true);
      return;
    }
    setSessions((s) => s.filter((t) => t.id !== id));
    if (active === id) setActive(sessions.find((s) => s.id !== id)!.id);
  };
  const notify = (key: string, values?: Record<string, string | number>) => {
    setToast({ key, values });
  };
  const copy = async () => {
    try {
      const text = handles.current.get(active)?.terminal.getSelection();
      if (!text) {
        notify("terminal.selectFirst");
        return;
      }
      await navigator.clipboard.writeText(text);
      notify("terminal.copied");
    } catch {
      notify("terminal.clipboardUnavailable");
    }
  };
  const paste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      const term = handles.current.get(active)?.terminal;
      term?.paste(text);
      term?.focus();
      setMenu(false);
    } catch {
      notify("terminal.pastePermission");
    }
  };
  const exportText = () => {
    const term = handles.current.get(active)?.terminal;
    if (!term) return;
    const lines = Array.from(
      { length: term.buffer.active.length },
      (_, i) => term.buffer.active.getLine(i)?.translateToString(true) || "",
    ).join("\n");
    const url = URL.createObjectURL(new Blob([lines], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `terminal-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    setMenu(false);
  };
  useEffect(() => {
    localStorage.setItem("terminal-font", String(fontSize));
    localStorage.setItem("terminal-theme", theme);
  }, [fontSize, theme]);
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 2600);
      return () => clearTimeout(timer);
    }
  }, [toast]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (
        !workspace.current?.contains(document.activeElement) ||
        !workspace.current?.getClientRects().length
      )
        return;
      if (e.key === "Escape") {
        setSettings(false);
        setSearchOpen(false);
        setMenu(false);
      }
      const k = shortcutKey(e, mac);
      if (!k) return;
      if (appKeys.includes(k)) e.preventDefault();
      if (k === "t") add();
      if (k === "w") close(active);
      if (k === "f") setSearchOpen((v) => !v);
      if (k === ",") setSettings((v) => !v);
      if (k === "d") {
        if (sessions.length < 2) add();
        setSplit((v) => !v);
      }
      if (k === "k") handles.current.get(active)?.terminal.clear();
      if (k === "=") setFontSize((v) => Math.min(24, v + 1));
      if (k === "-") setFontSize((v) => Math.max(10, v - 1));
      if (k === "0") setFontSize(14);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  const workspace = useRef<HTMLDivElement>(null);
  const status = sshTerminal && !sessions.find(item => item.id === active)?.ssh ? "idle" : statuses[active] || "connecting";
  return (
    <TerminalStyles
      ref={workspace}
      tabIndex={-1}
      className={`desktop ${maximized ? "maximized" : ""}`}
    >
      <header className="menubar">
        <div className="menu-left">
          <TerminalSquare size={15} />
          <b>{t(sshTerminal ? "terminal.sshTitle" : "terminal.title")}</b>
          <button onClick={add}>Shell</button>
          <button onClick={() => setMenu((v) => !v)}>{t("terminal.edit")} </button>
          <button onClick={() => setSettings((v) => !v)}>{t("terminal.view")} </button>
          <button onClick={() => setMaximized((v) => !v)}>{t("terminal.window")} </button>
          <button
            onClick={() =>
              notify(
                "terminal.helpShortcuts", { mod },
              )
            }
          >
            {t("terminal.help")}
          </button>
        </div>
        <span className="menu-right">
          {t(sshTerminal ? "terminal.sshWorkspace" : "terminal.workspace")}  <span>{mac ? "⌘" : "Ctrl"}</span>
        </span>
      </header>
      <main className={`window ${minimized ? "minimized" : ""}`}>
        <div className="titlebar" onDoubleClick={() => setMaximized((v) => !v)}>
          <div className="traffic">
            <button
              className="red"
              aria-label={t("terminal.closeWindow")}
              onClick={() => { setSessions([]); setMinimized(true); }}
            >
              <X size={9} />
            </button>
            <button
              className="yellow"
              aria-label={t("terminal.minimize")}
              onClick={() => setMinimized(true)}
            >
              −
            </button>
            <button
              className="green"
              aria-label={t("terminal.maximize")}
              onClick={() => setMaximized((v) => !v)}
            >
              <Maximize2 size={8} />
            </button>
          </div>
          <div className="window-title">
            <TerminalSquare size={14} />
            <span>{t(sshTerminal ? "terminal.sshTitle" : "terminal.title")}</span>
            <span className="title-dash">—</span>
            <span className="title-path">{t(sshTerminal ? "terminal.sshShell" : "terminal.localShell")} </span>
          </div>
          <button
            className="icon"
            title={t("terminal.settings")}
            onClick={() => setSettings((v) => !v)}
          >
            <Settings2 size={16} />
          </button>
        </div>
        <div className="tabbar">
          <div className="tabs">
            {sessions.map((session, i) => (
              <div
                key={session.id}
                className={`tab ${active === session.id ? "selected" : ""}`}
              >
                <button
                  className="tab-select"
                  onClick={() => setActive(session.id)}
                >
                  <TerminalSquare size={14} />
                  <span>{session.title}</span>
                  <small>{String(i + 1).padStart(2, "0")}</small>
                </button>
                <button
                  className="tab-close"
                  aria-label={t("terminal.closeTab", { number: i + 1 })}
                  onClick={() => close(session.id)}
                >
                  <X size={12} />
                </button>
              </div>
            ))}
            <button
              className="icon add-tab"
              title={`${t("terminal.newTab")} ${mod}T`}
              onClick={add}
            >
              <Plus size={17} />
            </button>
          </div>
          <div className="tab-tools">
            <button
              className={`icon ${split ? "enabled" : ""}`}
              title={`${t("terminal.split")} ${mod}D`}
              onClick={() => {
                if (sessions.length < 2) add();
                setSplit((v) => !v);
              }}
            >
              <Columns2 size={16} />
            </button>
            <button
              className="icon"
              title={`${t("terminal.find")} ${mod}F`}
              onClick={() => setSearchOpen((v) => !v)}
            >
              <Search size={16} />
            </button>
            <span className="tool-divider" />
            <button
              className="icon"
              title={t("terminal.more")}
              onClick={() => setMenu((v) => !v)}
            >
              <ChevronDown size={16} />
            </button>
          </div>
        </div>
        {menu && (
          <div className="dropdown">
            {sshTerminal && <button onClick={() => {
              const id = nextId++;
              setSessions(previous => previous.map(item => item.id === active ? { id, title: 'shell' } : item));
              setActive(id); setMenu(false);
            }}>{t('terminal.sshEdit')}</button>}

            <button onClick={copy}>
              <Copy size={14} />
              {t("terminal.copySelection")}
            </button>
            <button onClick={paste}>
              <ClipboardPaste size={14} />
              {t("terminal.paste")}
            </button>
            <button onClick={exportText}>
              <Download size={14} />
              {t("terminal.export")}
            </button>
            <button
              onClick={() => {
                handles.current.get(active)?.terminal.clear();
                setMenu(false);
              }}
            >
              <Trash2 size={14} />
              {t("terminal.clearBuffer")}  <kbd>{mod} K</kbd>
            </button>
            <button
              onClick={() => {
                const id = nextId++;
                setSessions((s) =>
                  s.map((t) =>
                    t.id === active ? { id, title: shellName, ...(sshTerminal ? { ssh: t.ssh } : {}) } : t,
                  ),
                );
                setActive(id);
                setMenu(false);
              }}
            >
              <RotateCcw size={14} />
              {t(sshTerminal ? "terminal.sshReconnect" : "terminal.newShell")}
            </button>
          </div>
        )}
        {searchOpen && (
          <form
            className="search-box"
            onSubmit={(e) => {
              e.preventDefault();
              handles.current.get(active)?.search.findNext(query);
            }}
          >
            <Search size={15} />
            <input
              autoFocus
              value={query}
              placeholder={t("terminal.searchPlaceholder")}
              onChange={(e) => {
                setQuery(e.target.value);
                handles.current.get(active)?.search.findNext(e.target.value);
              }}
            />
            <button
              type="button"
              title={t("terminal.previous")}
              onClick={() =>
                handles.current.get(active)?.search.findPrevious(query)
              }
            >
              ↑
            </button>
            <button title={t("terminal.next")}>↓</button>
            <button
              type="button"
              aria-label={t("terminal.closeSearch")}
              onClick={() => setSearchOpen(false)}
            >
              <X size={14} />
            </button>
          </form>
        )}
        <div
          className={`terminal-area ${split ? "split" : ""}`}
          style={{ background: themes[theme].background }}
        >
          {sessions.map((session) => {
            const visible =
              session.id === active ||
              (split &&
                session.id === sessions.find((s) => s.id !== active)?.id);
            return (
              <section
                key={session.id}
                className={`pane ${visible ? "" : "hidden"} ${session.id === active ? "active-pane" : ""}`}
                onMouseDown={() => setActive(session.id)}
              >
                {split && (
                  <div className="pane-label">
                    <TerminalSquare size={12} />
                    {session.title}
                    <span>
                      {t(session.id === active ? "terminal.currentSession" : "terminal.independentSession")}
                    </span>
                  </div>
                )}
                <TerminalPane
                  session={session}
                  active={session.id === active}
                  fontSize={fontSize}
                  theme={theme}
                  onConnect={ssh => setSessions(previous => previous.map(item => item.id === session.id ? { ...item, ssh } : item))}
                  onShellName={(id, name) => {
                    setShellName(name);
                    setSessions(previous => previous.map(item => item.id === id ? { ...item, title: name } : item));
                  }}
                  register={(id, handle) => {
                    if (handle) handles.current.set(id, handle);
                    else handles.current.delete(id);
                  }}
                  onNotice={notify}
                  onStatus={(id, value) =>
                    setStatuses((s) => ({ ...s, [id]: value }))
                  }
                />
              </section>
            );
          })}
        </div>
        <footer className="statusbar">
          <div>
            <span
              className={`status-dot ${status === "connected" ? "online" : ""}`}
            />
            <span>{t(`terminal.status.${status}`)}</span>
            <span className="footer-divider" />
            <span>{shellName}</span>
            <span className="muted">UTF-8</span>
          </div>
          <div>
            <span className="muted">{t("terminal.sessions", { count: sessions.length })}</span>
            <span className="footer-divider" />
            <span className="muted">{mod} T</span>
            <span>{t("terminal.newTab")}</span>
            <span className="footer-divider" />
            <button onClick={() => setSettings(true)}>
              {fontSize}px <Settings2 size={12} />
            </button>
          </div>
        </footer>
      </main>
      <div className="desktop-caption">
        <span className="caption-line" />
        <span>{t("terminal.caption")} </span>
        <span className="caption-line" />
      </div>
      {minimized && (
        <button className="restore" onClick={() => { if (!sessions.length) add(); else setMinimized(false); }}>
          <TerminalSquare size={22} />
          {t(sshTerminal ? "terminal.sshTitle" : "terminal.title")}
          <ArrowUpRight size={15} />
        </button>
      )}
      {settings && (
        <div className="modal-backdrop" onMouseDown={() => setSettings(false)}>
          <div className="settings" onMouseDown={(e) => e.stopPropagation()}>
            <div className="settings-title">
              <div>
                <small>{t("terminal.preferences")} </small>
                <h2>{t("terminal.settingsTitle")} </h2>
              </div>
              <button
                className="icon"
                onClick={() => setSettings(false)}
                aria-label={t("terminal.closeSettings")}
              >
                <X size={18} />
              </button>
            </div>
            <label>{t("terminal.appearance")} </label>
            <div className="theme-options">
              {(["graphite", "midnight", "paper"] as Theme[]).map((themeKey) => (
                <button
                  key={themeKey}
                  className={theme === themeKey ? "chosen" : ""}
                  onClick={() => setTheme(themeKey)}
                >
                  <div
                    className="theme-preview"
                    style={{
                      background: themes[themeKey].background,
                      color: themes[themeKey].foreground,
                    }}
                  >
                    <span>❯</span> echo hello
                    <br />
                    <span>hello, world_</span>
                  </div>
                  {t(`terminal.themes.${themeKey}`)}
                </button>
              ))}
            </div>
            <div className="setting-row">
              <div>
                <label>{t("terminal.fontSize")} </label>
                <p>{t("terminal.fontFamily")} </p>
              </div>
              <div className="font-control">
                <button aria-label={t("terminal.decreaseFont")} onClick={() => setFontSize((s) => Math.max(10, s - 1))}>
                  −
                </button>
                <span>{fontSize}px</span>
                <button aria-label={t("terminal.increaseFont")} onClick={() => setFontSize((s) => Math.min(24, s + 1))}>
                  +
                </button>
              </div>
            </div>
            <div className="shortcut-list">
              <span>
                {t("terminal.newTab")} <kbd>{mod} T</kbd>
              </span>
              <span>
                {t("terminal.toggleSplit")} <kbd>{mod} D</kbd>
              </span>
              <span>
                {t("terminal.findContent")} <kbd>{mod} F</kbd>
              </span>
              <span>
                {t("terminal.clear")} <kbd>{mod} K</kbd>
              </span>
            </div>
            <p className="settings-note">
              {t("terminal.shortcutNote")}
              <br />
              {t(sshTerminal ? "terminal.sshSessionNote" : "terminal.sessionNote")}
            </p>
          </div>
        </div>
      )}
      {toast && (
        <div className="toast" role="status">
          {t(toast.key, toast.values)}
        </div>
      )}
    </TerminalStyles>
  );
}
