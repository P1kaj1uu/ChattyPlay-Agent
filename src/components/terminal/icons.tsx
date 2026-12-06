import type { ComponentType } from "react";
import {
  PlusOutlined,
  CloseOutlined,
  SearchOutlined,
  SettingOutlined,
  BorderInnerOutlined,
  DownOutlined,
  CodeOutlined,
  CopyOutlined,
  DownloadOutlined,
  DeleteOutlined,
  ArrowUpOutlined,
  FullscreenOutlined,
  ReloadOutlined,
  SnippetsOutlined,
} from "@ant-design/icons";

const icon = (Icon: ComponentType<{ style?: React.CSSProperties }>) =>
  function TerminalIcon({ size = 16 }: { size?: number }) {
    return <Icon style={{ fontSize: size, display: "inline-flex" }} />;
  };
  
export const Plus = icon(PlusOutlined);
export const X = icon(CloseOutlined);
export const Search = icon(SearchOutlined);
export const Settings2 = icon(SettingOutlined);
export const Columns2 = icon(BorderInnerOutlined);
export const ChevronDown = icon(DownOutlined);
export const TerminalSquare = icon(CodeOutlined);
export const Copy = icon(CopyOutlined);
export const Download = icon(DownloadOutlined);
export const Trash2 = icon(DeleteOutlined);
export const ArrowUpRight = icon(ArrowUpOutlined);
export const Maximize2 = icon(FullscreenOutlined);
export const RotateCcw = icon(ReloadOutlined);
export const ClipboardPaste = icon(SnippetsOutlined);
