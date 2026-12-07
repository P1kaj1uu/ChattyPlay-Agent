import styled from "styled-components";
export const TerminalStyles = styled.div`
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  color: #c8cbd2;
  position: relative;
  border-radius: 14px;
  overflow: hidden;
  &,
  * {
    box-sizing: border-box;
  }
  button,
  input {
    font: inherit;
  }
  button {
    border: 0;
    color: inherit;
    background: none;
    cursor: pointer;
  }
  button:focus-visible {
    outline: 2px solid #a8c68b;
    outline-offset: -2px;
  }
  button:disabled {
    opacity: 0.4;
  }
  button svg {
    flex-shrink: 0;
  }
  & {
    height: max(560px, calc(100dvh - 220px));
    min-height: 400px;
    background: radial-gradient(
      ellipse at 48% 25%,
      #35383f 0%,
      #292c32 45%,
      #202329 100%
    );
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .menubar {
    height: 36px;
    flex-shrink: 0;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 23px;
    background: #22242ac7;
    border-bottom: 1px solid #ffffff06;
    font-size: 12px;
    color: #c6c8ce;
  }
  .menu-left {
    display: flex;
    align-items: center;
    gap: 24px;
  }
  .menu-left b {
    font-size: 13px;
    color: #f0f0f2;
    margin-left: -12px;
  }
  .menu-left button {
    font-size: 12px;
    padding: 6px 0;
  }
  .menu-right {
    display: flex;
    gap: 20px;
    color: #8d929b;
    font-size: 11px;
  }
  .window {
    width: calc(100% - 128px);
    max-width: 1380px;
    height: calc(100% - 154px);
    margin-top: 54px;
    display: flex;
    flex-direction: column;
    border: 1px solid #5d606749;
    border-radius: 11px;
    overflow: hidden;
    background: #191b20;
    box-shadow:
      0 38px 100px #0006,
      0 8px 26px #0004;
    position: relative;
    transition:
      width 0.2s,
      height 0.2s,
      margin 0.2s;
  }
  .titlebar {
    height: 46px;
    flex-shrink: 0;
    background: linear-gradient(#33363d, #2c2f35);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 16px;
    border-bottom: 1px solid #191b2080;
    position: relative;
    user-select: none;
  }
  .traffic {
    display: flex;
    gap: 8px;
    z-index: 1;
  }
  .traffic button {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    color: #0008;
    font-size: 12px;
  }
  .traffic svg,
  .traffic .yellow {
    color: transparent;
  }
  .traffic:hover svg,
  .traffic:hover .yellow {
    color: #0008;
  }
  .red {
    background: #ff6059;
    box-shadow: inset 0 0 0 1px #e34c48;
  }
  .yellow {
    background: #febc2e;
    box-shadow: inset 0 0 0 1px #e5a620;
  }
  .green {
    background: #29c840;
    box-shadow: inset 0 0 0 1px #1eb236;
  }
  .window-title {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
    font-size: 12px;
    pointer-events: none;
    color: #d5d7de;
  }
  .window-title svg {
    color: #999ea9;
  }
  .title-dash,
  .title-path {
    color: #9499a4;
  }
  .icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 5px;
    width: 30px;
    height: 28px;
    color: #9197a3;
    padding: 0;
  }
  .icon:hover {
    background: #ffffff0c;
  }
  .tabbar {
    height: 40px;
    flex-shrink: 0;
    display: flex;
    justify-content: space-between;
    background: #24272d;
    border-bottom: 1px solid #34373e;
    padding-right: 10px;
  }
  .tabs {
    display: flex;
    align-items: center;
    overflow: auto;
    scrollbar-width: thin;
  }
  .tab {
    height: 100%;
    display: flex;
    align-items: center;
    min-width: 173px;
    border-right: 1px solid #ffffff06;
    position: relative;
    color: #858b96;
  }
  .tab.selected {
    background: #191b20;
    color: #e0e3e9;
  }
  .tab.selected:before {
    content: "";
    height: 2px;
    background: #a8bd9c;
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
  }
  .tab-select {
    display: flex;
    align-items: center;
    gap: 10px;
    flex: 1;
    padding: 0 13px;
    height: 100%;
    font-size: 12px;
  }
  .tab-select svg {
    color: #a2b397;
  }
  .tab-select small {
    margin-left: auto;
    font-size: 10px;
    color: #616773;
  }
  .tab-close {
    display: flex;
    margin-right: 10px;
    padding: 3px;
    border-radius: 3px;
    color: #69707a;
  }
  .tab-close:hover {
    background: #ffffff10;
  }
  .add-tab {
    margin: 0 8px;
    flex-shrink: 0;
  }
  .tab-tools {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .tool-divider {
    height: 14px;
    width: 1px;
    background: #3a3d45;
    margin: 0 6px;
  }
  .enabled {
    color: #bdd2aa;
    background: #ffffff08;
  }
  .terminal-area {
    flex: 1;
    min-height: 0;
    display: flex;
    padding: 20px 12px 12px 22px;
  }
  .pane {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .hidden {
    display: none;
  }
  .terminal-host {
    flex: 1;
    min-height: 0;
    overflow: hidden;
  }
  .ssh-connect {
    container-type: inline-size;
    width: 100%;
    flex: 1;
    min-height: 0;
    overflow: auto;
    padding: 24px 20px;
    scrollbar-width: thin;
    scrollbar-color: #474b53 transparent;
  }
  .ssh-card {
    width: 100%;
    max-width: 500px;
    margin: 0 auto;
    padding: 28px;
    border: 1px solid #ffffff12;
    border-radius: 14px;
    background: #22262d;
    box-shadow: 0 12px 36px #0002;
  }
  .ssh-heading { display: flex; align-items: center; gap: 14px; }
  .ssh-heading-icon {
    display: grid;
    place-items: center;
    width: 48px;
    height: 48px;
    border: 1px solid #b5cea026;
    border-radius: 12px;
    background: #b5cea00c;
    color: #b5cea0;
  }
  .ssh-eyebrow { color: #9cab90; font-size: 10px; letter-spacing: 2px; margin-bottom: 4px; }
  .ssh-heading h2 { margin: 0; color: #eef0f4; font-size: 21px; font-weight: 600; line-height: 1.3; }
  .ssh-intro { color: #9ba4b1; font-size: 12px; line-height: 1.8; margin: 18px 0 24px; }
  .ssh-address-row { display: grid; grid-template-columns: minmax(0, 1fr) 100px; gap: 14px; }
  .ssh-connect .ant-form-item { margin-bottom: 18px; min-width: 0; }
  .ssh-connect .ant-form-item-label > label { color: #cbd1da; font-size: 12px; }
  .ssh-connect .ant-input-number { width: 100%; }
  .ssh-connect .ant-segmented { padding: 4px; background: #171b21; }
  .ssh-connect .ant-segmented-item-label { min-height: 32px; line-height: 32px; }
  .ssh-connect .ant-segmented-item-selected { background: #394137; color: #d4e6c4; box-shadow: none; }
  .ssh-connect .ssh-key-input { font: 11px/1.8 Menlo, Consolas, monospace; }
  .ssh-connect button.ssh-submit {
    margin-top: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    height: 42px;
    border: 1px solid #b5cea0;
    border-radius: 8px;
    color: #20291b;
    background: #b5cea0;
    font-size: 13px;
    font-weight: 600;
    box-shadow: none;
  }
  .ssh-connect button.ssh-submit:hover { background: #c6dcb4; border-color: #c6dcb4; color: #20291b; }
  .ssh-privacy { margin: 14px 0 0; color: #929caa; font-size: 11px; line-height: 1.7; text-align: center; }
  @container (max-width: 420px) {
    .ssh-card { padding: 20px 16px; }
    .ssh-address-row { grid-template-columns: minmax(0, 1fr) 86px; gap: 10px; }
  }
  .xterm {
    height: 100%;
  }
  .xterm .xterm-viewport {
    scrollbar-width: thin;
    scrollbar-color: #474b53 transparent;
  }
  .split {
    gap: 16px;
  }
  .split .pane + .pane {
    border-left: 1px solid #ffffff17;
    padding-left: 16px;
  }
  .pane-label {
    height: 30px;
    display: flex;
    align-items: center;
    gap: 7px;
    color: #9299a4;
    font-size: 11px;
  }
  .pane-label span {
    margin-left: auto;
    font-size: 10px;
    color: #656e7b;
  }
  .active-pane .pane-label {
    color: #b5c8a4;
  }
  .statusbar {
    height: 30px;
    flex-shrink: 0;
    background: #202329;
    border-top: 1px solid #ffffff07;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 15px;
    font-size: 10px;
    color: #9ca2ad;
  }
  .statusbar > div {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #c28d69;
  }
  .status-dot.online {
    background: #9ab989;
    box-shadow: 0 0 7px #a0be8220;
  }
  .footer-divider {
    width: 1px;
    height: 10px;
    background: #383c44;
    margin: 0 2px;
  }
  .muted {
    color: #666e7b;
  }
  .statusbar button {
    display: flex;
    gap: 8px;
    align-items: center;
    font-size: 10px;
    padding: 0;
  }
  .desktop-caption {
    display: flex;
    align-items: center;
    gap: 17px;
    margin-top: 26px;
    font-size: 10px;
    letter-spacing: 3px;
    color: #777d874f;
  }
  .caption-line {
    width: 26px;
    height: 1px;
    background: #777d8729;
  }
  &.maximized .window {
    max-width: none;
    width: 100%;
    height: calc(100% - 36px);
    margin: 0;
    border-radius: 0;
  }
  &.maximized .desktop-caption {
    display: none;
  }
  .window.minimized {
    display: none;
  }
  .restore {
    position: absolute;
    bottom: 45px;
    background: #343840;
    padding: 18px 22px;
    border: 1px solid #ffffff15;
    border-radius: 14px;
    display: flex;
    align-items: center;
    gap: 13px;
    box-shadow: 0 10px 30px #0005;
  }
  .dropdown {
    position: absolute;
    z-index: 5;
    right: 12px;
    top: 89px;
    width: 250px;
    background: #2a2d34;
    border: 1px solid #484d56;
    border-radius: 8px;
    padding: 5px;
    box-shadow: 0 10px 30px #0006;
  }
  .dropdown button {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 12px;
    padding: 10px 9px;
    border-radius: 4px;
  }
  .dropdown button:hover {
    background: #ffffff0a;
  }
  .dropdown kbd {
    margin-left: auto;
    font-size: 10px;
    color: #777e89;
  }
  .search-box {
    position: absolute;
    right: 20px;
    top: 96px;
    z-index: 4;
    background: #30343c;
    border: 1px solid #515761;
    box-shadow: 0 5px 20px #0004;
    display: flex;
    align-items: center;
    padding: 7px 8px;
    gap: 8px;
    border-radius: 6px;
    color: #969eab;
  }
  .search-box input {
    width: 185px;
    background: transparent;
    border: 0;
    outline: none;
    color: #e4e7ec;
    font-size: 12px;
  }
  .search-box button {
    display: flex;
    align-items: center;
    padding: 2px 5px;
  }
  .modal-backdrop {
    position: absolute;
    inset: 0;
    background: #0006;
    backdrop-filter: blur(7px);
    display: grid;
    place-items: center;
    z-index: 10;
  }
  .settings {
    width: 460px;
    max-width: calc(100% - 32px);
    background: #282c33;
    border: 1px solid #ffffff20;
    border-radius: 14px;
    padding: 28px;
    box-shadow: 0 30px 100px #0007;
  }
  .settings-title {
    display: flex;
    justify-content: space-between;
    align-items: start;
    margin-bottom: 28px;
  }
  .settings-title small {
    font-size: 11px;
    color: #96ac88;
    letter-spacing: 2px;
  }
  .settings h2 {
    font-weight: 500;
    font-size: 22px;
    margin: 9px 0 0;
    color: #e9ebef;
  }
  .settings label {
    font-size: 12px;
    color: #bfc4ce;
  }
  .theme-options {
    display: flex;
    gap: 10px;
    margin-top: 12px;
    margin-bottom: 26px;
  }
  .theme-options > button {
    flex: 1;
    padding: 5px;
    border: 1px solid #ffffff10;
    border-radius: 7px;
    font-size: 11px;
    text-align: left;
  }
  .theme-options > button.chosen {
    border-color: #9bb888;
  }
  .theme-preview {
    padding: 14px 8px;
    font:
      10px/1.9 Menlo,
      monospace;
    border-radius: 3px;
    margin-bottom: 8px;
  }
  .theme-preview span {
    color: #7fa171;
  }
  .setting-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1px solid #ffffff0a;
    padding: 21px 0;
  }
  .setting-row p {
    font-size: 10px;
    color: #7e8795;
    margin: 7px 0 0;
  }
  .font-control {
    display: flex;
    align-items: center;
    border: 1px solid #ffffff15;
    border-radius: 6px;
    overflow: hidden;
    font-size: 12px;
  }
  .font-control button {
    padding: 6px 12px;
    background: #ffffff04;
  }
  .font-control span {
    padding: 0 12px;
  }
  .shortcut-list {
    border-top: 1px solid #ffffff0a;
    padding-top: 19px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px 30px;
    font-size: 11px;
    color: #929ba9;
  }
  .shortcut-list span {
    display: flex;
    justify-content: space-between;
  }
  .shortcut-list kbd {
    color: #c3c8d2;
  }
  .settings-note {
    font-size: 10px;
    color: #6e7887;
    line-height: 1.9;
    margin: 25px 0 0;
  }
  .toast {
    position: absolute;
    bottom: 32px;
    background: #3b424c;
    border: 1px solid #626c7a;
    border-radius: 8px;
    padding: 12px 22px;
    font-size: 12px;
    z-index: 20;
    box-shadow: 0 5px 25px #0005;
  }
  @media (max-width: 700px) {
    .window {
      width: calc(100% - 24px);
      height: calc(100% - 110px);
      margin-top: 24px;
    }
    .menubar {
      padding: 0 14px;
    }
    .menu-left {
      gap: 17px;
    }
    .menu-right {
      display: none;
    }
    .tab {
      min-width: 130px;
    }
    .terminal-area {
      padding: 14px 6px 8px 12px;
    }
    .statusbar {
      padding: 0 9px;
    }
    .statusbar .muted {
      display: none;
    }
    .desktop-caption {
      margin-top: 20px;
    }
    .title-path,
    .title-dash {
      display: none;
    }
    .tab-tools {
      gap: 0;
    }
    .search-box {
      right: 8px;
    }
    .split {
      flex-direction: column;
    }
    .split .pane + .pane {
      border-left: 0;
      border-top: 1px solid #ffffff17;
      padding: 10px 0 0;
    }
    .pane {
      min-height: 0;
    }
    .menu-left > button:last-child {
      display: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    * {
      transition: none !important;
    }
  }

  /* The assistant supplies the surrounding workspace. */
  & {
    background: #24272d;
  }
  .window {
    width: calc(100% - 32px);
    height: calc(100% - 68px);
    margin-top: 16px;
    max-width: none;
  }
  .desktop-caption {
    display: none;
  }
`;
