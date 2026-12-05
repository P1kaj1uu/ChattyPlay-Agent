import styled from 'styled-components'

export const DramaPage = styled.section`
  max-width: 1160px;
  margin: 0 auto;
  padding: 30px;
  color: #2c302a;
  background: #fff;
  border: 1px solid #e4e6e0;
  border-radius: 16px;
  min-width: 0;
  header { margin-bottom: 28px; padding-bottom: 24px; border-bottom: 1px solid #eeefeb; }
  h1 { margin: 0 0 8px; font-size: 24px; font-weight: 600; line-height: 1.4; }
  .description { margin: 0; color: #7b8076; font-size: 13px; line-height: 1.8; }
  .content { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 32px; align-items: start; }
  form, .result { min-width: 0; }
  .label { display: block; font-size: 13px; font-weight: 600; margin-bottom: 10px; }
  textarea, select, button { font: inherit; }
  textarea, select { border: 1px solid #dfe2e6; border-radius: 8px; color: inherit; background: #fff; }
  textarea { display: block; width: 100%; min-height: 228px; resize: vertical; padding: 14px; font-size: 14px; line-height: 1.9; }
  textarea::placeholder { color: #a1a5ab; }
  textarea:focus, select:focus { outline: 2px solid #e2e7ed; border-color: #8894a3; }
  button:focus-visible, a:focus-visible { outline: 2px solid #63758b; outline-offset: 3px; }
  .prompt-footer { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin: 8px 0 18px; font-size: 11px; color: #9a9ea5; }
  .text-button { border: 0; padding: 0; background: none; color: #828891; cursor: pointer; font-size: 12px; }
  .examples { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 22px; font-size: 12px; color: #969aa0; }
  .example { border: 0; background: #f5f6f7; color: #646b74; border-radius: 5px; padding: 6px 9px; cursor: pointer; font-size: 12px; }
  .example:hover:not(:disabled) { background: #eaedf0; }
  textarea.sound-input { min-height: 80px; margin-bottom: 20px; }
  .options { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-bottom: 22px; }
  select { width: 100%; min-width: 0; min-height: 40px; padding: 8px 10px; font-size: 13px; }
  .buttons { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
  .button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 42px; border: 1px solid #dfe2e6; border-radius: 7px; padding: 10px 18px; background: #fff; color: #424952; font-size: 13px; cursor: pointer; text-decoration: none; line-height: 1.5; transition: background-color 150ms, border-color 150ms, transform 150ms; }
  .button:hover:not(:disabled) { background: #f5f6f7; border-color: #b6bec8; }
  .button:active:not(:disabled), .example:active:not(:disabled) { transform: scale(.96); }
  .button.primary { color: #fff; background: #384334; border-color: #384334; }
  .button.primary:hover:not(:disabled) { background: #4b5945; }
  button:disabled, textarea:disabled, select:disabled { cursor: not-allowed; opacity: .55; }
  .service { margin: 16px 0 0; font-size: 11px; color: #92979e; line-height: 1.9; }
  .service a { color: #777f89; text-underline-offset: 3px; }
  .preview { position: relative; display: grid; place-items: center; width: 100%; min-height: 340px; background: #f5f6f2; border: 1px solid #e9ebe4; border-radius: 12px; overflow: hidden; }
  .preview.has-video { background: #17191d; }
  video { display: block; width: 100%; max-height: 510px; object-fit: contain; }
  .empty { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 24px 16px; text-align: center; color: #7e8578; font-size: 12px; line-height: 1.8; }
  .empty > .anticon { font-size: 26px; color: #b4bac2; }
  .loading { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; background: rgba(246,247,248,.96); padding: 20px; color: #6e7680; text-align: center; font-size: 13px; line-height: 1.8; }
  .loading .anticon { font-size: 24px; margin-bottom: 4px; }
  .loading small { font-size: 12px; color: #989ea6; }
  .result-footer { display: flex; flex-wrap: wrap; gap: 12px; justify-content: space-between; align-items: center; margin-top: 14px; }
  .result-info { font-size: 12px; color: #7c858f; line-height: 1.8; }
  .download-note { margin: 12px 0 0; font-size: 11px; line-height: 1.8; color: #7e8578; }
  .error { margin: 18px 0 0; padding: 12px 14px; border: 1px solid #f0ddda; background: #fffaf9; border-radius: 7px; font-size: 12px; color: #9f554b; line-height: 1.8; }
  .error p { margin: 0; }
  @media (max-width: 1000px) {
    .content { grid-template-columns: minmax(0, 1fr); gap: 26px; }
    .preview { min-height: 260px; }
  }
  @media (max-width: 600px) {
    padding: 18px 14px;
    border-radius: 9px;
    header { margin-bottom: 22px; padding-bottom: 18px; }
    h1 { font-size: 20px; }
    textarea { min-height: 200px; padding: 10px; font-size: 16px; }
    .description { font-size: 12px; }
    .options { grid-template-columns: minmax(0, 1fr); }
    .preview { min-height: 210px; }
    .buttons > .primary { flex: 1; }
    .button { padding: 10px 12px; }
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation: none !important; transition: none !important; transform: none !important; }
  }
`
