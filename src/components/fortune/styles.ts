import styled from "styled-components";
export const FortunePage = styled.section<{ $editing: boolean }>`
  color: #292d29;
  min-width: 0;
  height: max(75vh, 580px);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background: #fff;
  border: 1px solid #e4e6e0;
  border-radius: 16px;
  .fortune-scroll {
    flex: 1;
    min-height: 0;
    overflow: auto;
    padding: 18px;
    scroll-behavior: auto;
  }
  > footer {
    flex-shrink: 0;
    margin: 0;
    padding: 8px 18px;
    border-top: 1px solid #eef0e9;
    background: #fafbf8;
  }
  .intro-header {
    margin: 0 0 14px;
  }
  .intro-header h1 {
    font-size: 21px;
    margin: 5px 0;
  }
  .intro-header p {
    margin: 4px 0;
    font-size: 12px;
  }
  .birth-form {
    max-width: 900px;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0 22px;
    padding: 18px 22px;
    box-shadow: none;
    border-radius: 12px;
  }
  .birth-form > h2,
  .birth-form > .submit,
  .birth-form > .hint,
  .birth-form > .reset {
    grid-column: 1 / -1;
  }
  .birth-form h2 {
    margin-bottom: 14px;
  }
  .birth-form :is(fieldset, label) {
    margin-bottom: 12px;
  }
  .birth-form legend,
  .birth-form label > span {
    margin-bottom: 6px;
  }
  .birth-form :is(input, select) {
    padding: 8px 10px;
  }
  .birth-form .segmented {
    padding: 3px;
    margin-bottom: 6px;
  }
  .birth-form .segmented button {
    min-height: 32px;
    padding: 5px 10px;
  }
  .birth-form .hint {
    margin: 6px 0;
    font-size: 10px;
  }
  .birth-form .time-preview {
    margin: 6px 0;
    padding: 7px;
    font-size: 11px;
  }
  .birth-form .check {
    margin-top: 6px;
    font-size: 11px;
  }
  .birth-form .reset {
    padding: 3px 10px;
    min-height: 28px;
  }
  .detailed-reading {
    margin: 22px 0;
  }
  .reading-context {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 14px;
    border-left: 3px solid #80926e;
    background: #f6f8f2;
    font-size: 13px;
  }
  .reading-context span {
    color: #858a7e;
    font-size: 11px;
  }
  .reading-index {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    margin: 16px 0;
  }
  .reading-index a {
    color: #687a59;
    text-decoration: none;
    font-size: 11px;
    padding: 7px;
    background: #f7f9f4;
    border-radius: 5px;
  }
  .reading-index a:focus-visible {
    outline: 2px solid #718863;
    outline-offset: 2px;
  }
  .detailed-reading section {
    padding: 12px 0;
    border-bottom: 1px solid #edf0e7;
    scroll-margin-top: 12px;
  }
  .detailed-reading h3 {
    font-size: 16px;
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 6px 0 12px;
  }
  .detailed-reading h3 span {
    font-size: 11px;
    color: #8d9a80;
    font-variant-numeric: tabular-nums;
  }
  .detailed-reading p {
    font-size: 13px;
    color: #59634f;
    line-height: 2;
    margin: 10px 0;
  }
  .detailed-reading .uncertainty {
    font-size: 11px;
    padding: 10px;
    border-radius: 6px;
    color: #8c704d;
    background: #faf7ef;
  }
  * {
    box-sizing: border-box;
  }
  button,
  input,
  select,
  textarea {
    font: inherit;
  }
  button {
    cursor: pointer;
    border: 1px solid #e1e3df;
    border-radius: 8px;
    min-height: 40px;
    background: #fff;
    color: inherit;
    padding: 9px 13px;
    transition:
      background-color 150ms,
      transform 150ms;
  }
  button:hover:not(:disabled) {
    background: #f2f4ef;
  }
  button:active:not(:disabled) {
    transform: scale(0.96);
  }
  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  :is(button, input, select, textarea):focus-visible {
    outline: 2px solid #718863;
    outline-offset: 3px;
  }
  h1 {
    font-size: 26px;
    margin: 10px 0;
  }
  h2 {
    font-size: 17px;
    margin: 0 0 18px;
  }
  h3 {
    font-size: 16px;
  }
  p {
    line-height: 1.9;
  }
  .intro-header {
    text-align: center;
    margin: 0 0 14px;
  }
  .intro-header p,
  .muted {
    color: #85897f;
    font-size: 13px;
  }
  .eyebrow {
    font-size: 11px;
    letter-spacing: 0.18em;
    color: #8b8e78;
  }
  .birth-form {
    max-width: 900px;
    margin: 0 auto;
    background: #fff;
    border: 1px solid #e4e7de;
    border-radius: 20px;
    padding: 18px 22px;
    box-shadow: none;
  }
  .birth-form h2 {
    text-align: center;
    color: #7b846d;
    font-size: 13px;
    letter-spacing: 0.12em;
    margin-bottom: 14px;
  }
  label {
    display: block;
    font-size: 12px;
    margin-bottom: 18px;
  }
  label > span {
    display: block;
    margin-bottom: 8px;
  }
  input,
  select,
  textarea {
    width: 100%;
    min-width: 0;
    border: 1px solid #dfe3d8;
    background: #fafbf8;
    color: #30372e;
    border-radius: 8px;
    padding: 11px;
  }
  textarea {
    min-height: 90px;
    resize: vertical;
  }
  fieldset {
    border: 0;
    padding: 0;
    margin: 0 0 22px;
    min-width: 0;
  }
  legend {
    font-size: 12px;
    margin-bottom: 10px;
    padding: 0;
  }
  .date-fields {
    display: grid;
    grid-template-columns: 1.15fr 1fr 1fr;
    gap: 8px;
  }
  .date-fields.two {
    grid-template-columns: 1fr 1fr;
  }
  .segmented {
    display: flex;
    gap: 5px;
    background: #f0f2ed;
    border-radius: 10px;
    padding: 4px;
    margin-bottom: 10px;
  }
  .segmented button {
    flex: 1;
    background: transparent;
    border-color: transparent;
  }
  .segmented [aria-pressed="true"] {
    background: #fff;
    border-color: #e5e7e0;
    box-shadow: 0 1px 3px #00000008;
    font-weight: 600;
  }
  .primary {
    background: #3d4c35;
    color: #fff;
    border-color: #3d4c35;
  }
  .primary:hover:not(:disabled) {
    background: #526447;
  }
  .submit {
    width: 100%;
  }
  .hint {
    font-size: 11px;
    color: #858a7e;
    line-height: 1.8;
    margin: 10px 0;
  }
  .time-preview {
    font-size: 12px;
    color: #648053;
    background: #f0f4e9;
    padding: 9px;
    border-radius: 7px;
  }
  label.check {
    display: flex;
    gap: 8px;
    align-items: center;
    line-height: 1.7;
    margin: 12px 0 0;
  }
  .check input {
    width: 16px;
    height: 16px;
    flex: 0 0 auto;
  }
  .reset {
    display: block;
    margin: auto;
    color: #858a7e;
    border: 0;
    font-size: 12px;
  }
  .toolbar {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 18px;
  }
  .toolbar h1 {
    font-size: 18px;
    margin: 0;
  }
  .toolbar .share {
    margin-left: auto;
  }
  .time-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    background: #eee;
    padding: 4px;
    border-radius: 12px;
  }
  .time-tabs button {
    background: transparent;
    border-color: transparent;
    font-size: 12px;
  }
  .time-tabs [aria-pressed="true"] {
    background: #fff;
    box-shadow: 0 1px 4px #0000000a;
    font-weight: 600;
  }
  .transit-date {
    margin: 0;
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 11px;
    color: #818778;
  }
  .transit-date input {
    padding: 7px;
    width: auto;
    max-width: 160px;
  }
  .detail-layout {
    display: grid;
    grid-template-columns: minmax(360px, 0.95fr) minmax(0, 1.05fr);
    gap: 22px;
    align-items: start;
  }
  .board-area {
    position: sticky;
    top: 0;
    min-width: 0;
  }
  .board-scroll {
    overflow: auto;
    border-radius: 12px;
    border: 1px solid #c7cbc4;
    background: #fff;
    box-shadow: 0 3px 12px #00000008;
  }
  .chart {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    background: #fff;
    min-width: 350px;
  }
  .palace {
    position: relative;
    min-height: 165px;
    border: 0;
    border-radius: 0;
    outline-offset: -3px;
    border-right: 1px solid #d4d6d0;
    border-bottom: 1px solid #d4d6d0;
    padding: 10px 7px 8px;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    text-align: left;
    gap: 8px;
  }
  .palace[aria-pressed="true"] {
    background: #f1f5eb;
    box-shadow: inset 0 0 0 2px #7e926e;
  }
  .star-columns {
    display: flex;
    flex-wrap: wrap;
    gap: 3px;
    min-height: 65px;
    align-items: flex-start;
  }
  .star-column {
    display: flex;
    flex-direction: column;
    align-items: center;
    font-size: 11px;
  }
  .star-column .star-name {
    writing-mode: vertical-rl;
    letter-spacing: 2px;
    color: #376fa7;
  }
  .star-column.major .star-name {
    color: #ad4639;
    font-weight: 600;
  }
  &[lang^="en"] .star-column .star-name {
    writing-mode: horizontal-tb;
    letter-spacing: 0;
    overflow-wrap: anywhere;
    max-width: 64px;
  }
  .star-column small {
    font-size: 8px;
    line-height: 1.5;
  }
  .mutagen {
    background: #b5463b;
    color: #fff;
    font-size: 9px;
    border-radius: 3px;
    padding: 1px 3px;
  }
  .minor-stars {
    color: #818178;
    font-size: 9px;
    line-height: 1.7;
  }
  .ages {
    margin-top: auto;
    color: #93968d;
    font-size: 8px;
    line-height: 1.7;
  }
  .palace-bottom {
    display: flex;
    justify-content: space-between;
    align-items: end;
    gap: 3px;
  }
  .palace-bottom small {
    color: #858a7e;
    font-size: 9px;
  }
  .palace-bottom strong {
    color: #a3483b;
    font-size: 12px;
    text-align: right;
  }
  .overlay {
    font-size: 9px;
    color: #3276b1;
    font-weight: 600;
  }
  .center {
    grid-column: 2 / 4;
    grid-row: 2 / 4;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-around;
    padding: 14px 8px;
    text-align: center;
    border-right: 1px solid #d4d6d0;
    border-bottom: 1px solid #d4d6d0;
  }
  .center strong {
    font-size: 17px;
    letter-spacing: 0.08em;
  }
  .center p {
    font-size: 10px;
    margin: 6px 0;
    overflow-wrap: anywhere;
  }
  .center .center-meta {
    border-top: 1px dashed #e7e8e4;
    padding-top: 10px;
    width: 100%;
  }
  .dx-tag {
    background: #f2f3ef;
    border: 1px solid #e2e4db;
    border-radius: 5px;
    padding: 7px;
    font-size: 10px;
  }
  .reading-panel {
    background: #fff;
    min-width: 0;
    border: 1px solid #e7e9e2;
    border-radius: 14px;
    padding: 18px;
  }
  .topics {
    display: flex;
    gap: 4px;
    overflow-x: auto;
    background: #f1f2ef;
    border-radius: 10px;
    padding: 4px;
    margin-bottom: 20px;
  }
  .topics button {
    flex-shrink: 0;
    font-size: 12px;
    background: transparent;
    border-color: transparent;
  }
  .topics [aria-pressed="true"] {
    background: #fff;
    font-weight: 600;
    box-shadow: 0 1px 4px #0000000a;
  }
  .reading-panel h2 {
    font-size: 25px;
    line-height: 1.6;
    margin-top: 18px;
  }
  .lead {
    font-size: 13px;
    line-height: 1.9;
    color: #6d7467;
  }
  .star-summary {
    font-size: 12px;
    color: #3776ad;
    line-height: 1.9;
  }
  .radar {
    max-width: 420px;
    margin: 20px auto;
  }
  .radar svg {
    width: 100%;
    height: auto;
    overflow: visible;
  }
  .radar text {
    font-size: 13px;
    fill: #50584a;
  }
  .cards {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    margin: 20px 0;
  }
  .card {
    background: #fafbf8;
    border: 1px solid #e8ebe2;
    padding: 14px;
    border-radius: 10px;
    min-width: 0;
  }
  .card small {
    color: #909587;
    font-size: 10px;
  }
  .card p {
    font-size: 12px;
    margin: 6px 0;
  }
  .card b {
    font-size: 13px;
  }
  .palace-detail {
    border-top: 1px solid #e8ebe1;
    padding: 18px 0;
    margin-top: 16px;
    font-size: 12px;
    line-height: 1.9;
  }
  .mutagen-list {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    font-size: 12px;
  }
  .mutagen-list button {
    font-size: 11px;
  }
  .actions {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    align-items: center;
  }
  .answer {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    line-height: 2;
    font-size: 13px;
    padding: 16px;
    background: #f8faf5;
    border-radius: 10px;
    margin-top: 18px;
  }
  .error {
    color: #a24e41;
    border: 1px solid #eed7d1;
    background: #fffaf8;
    border-radius: 8px;
    padding: 12px;
    margin: 16px auto;
    font-size: 12px;
    max-width: 700px;
  }
  footer {
    color: #8b9083;
    font-size: 11px;
    line-height: 1.8;
    margin-top: 20px;
  }
  @media (max-width: 1100px) {
    .detail-layout {
      grid-template-columns: minmax(0, 1fr);
    }
    .board-area {
      position: static;
    }
    .palace {
      min-height: 180px;
    }
  }
  @media (max-width: 720px) {
    .birth-form {
      grid-template-columns: minmax(0, 1fr);
      gap: 0;
    }
  }
  @media (max-width: 600px) {
    height: max(70vh, 440px);
    border-radius: 9px;
    .fortune-scroll {
      padding: 12px;
    }
    .reading-index {
      grid-template-columns: minmax(0, 1fr);
    }
    .birth-form {
      padding: 18px 12px;
      border-radius: 14px;
    }
    .date-fields {
      gap: 5px;
    }
    input,
    select {
      padding: 9px 5px;
      font-size: 12px;
    }
    .toolbar {
      gap: 8px;
    }
    .toolbar h1 {
      font-size: 15px;
    }
    .toolbar .share {
      margin-left: 0;
    }
    .time-tabs {
      gap: 0;
    }
    .time-tabs button {
      padding: 8px;
      font-size: 11px;
    }
    .reading-panel {
      padding: 12px;
    }
    .reading-panel h2 {
      font-size: 21px;
    }
    .cards {
      grid-template-columns: minmax(0, 1fr);
    }
    .palace {
      min-height: 165px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    button {
      transition: none;
    }
    button:active:not(:disabled) {
      transform: none;
    }
  }
`;
