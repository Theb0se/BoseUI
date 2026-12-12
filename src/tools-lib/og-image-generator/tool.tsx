"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Copy, ImageUp } from "lucide-react";
import { ToolShell } from "@/components/tools/ToolShell";
import { getToolBySlug } from "@/tools-lib/registry";
import { SITE_CONFIG } from "@/config/site";
import { cn, copyToClipboard } from "@/lib/utils";
import {
  OG_TEMPLATES,
  buildOgMetaTags,
  getOgDimensions,
  wrapTextLines,
  type OgAlignment,
  type OgAspectRatio,
  type OgBackgroundStyle,
  type OgTemplateId,
  type OgThemeMode,
} from "./logic";

const TOOL_META = getToolBySlug("og-image-generator")!;

export default function OgImageGeneratorTool() {
  const [title, setTitle] = useState("BoseUI Developer Tools");
  const [subtitle, setSubtitle] = useState(
    "Fast, browser-only utilities with monochrome Geist typography."
  );
  const [authorLine, setAuthorLine] = useState(
    `${SITE_CONFIG.url.replace(/^https?:\/\//, "")} · ${SITE_CONFIG.author.xHandle}`
  );
  const [aspect, setAspect] = useState<OgAspectRatio>("1200x630");
  const [background, setBackground] = useState<OgBackgroundStyle>("grid");
  const [template, setTemplate] = useState<OgTemplateId>("spec-sheet");
  const [theme, setTheme] = useState<OgThemeMode>("dark");
  const [fontSize, setFontSize] = useState(58);
  const [alignment, setAlignment] = useState<OgAlignment>("left");
  const [uploadedImage, setUploadedImage] = useState<HTMLImageElement | null>(null);
  const [uploadName, setUploadName] = useState<string>("");
  const [copiedImageMsg, setCopiedImageMsg] = useState<string | null>(null);
  const [fontsLoadedTick, setFontsLoadedTick] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Wait for Geist fonts to settle so canvas export matches preview
  useEffect(() => {
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        setFontsLoadedTick((t) => t + 1);
      });
    }
  }, []);

  const metaTagsText = useMemo(
    () => buildOgMetaTags({ title, subtitle, aspect }),
    [title, subtitle, aspect]
  );

  // Render onto high-res canvas (1200x630 or 1200x1200)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = getOgDimensions(aspect);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    const bodyStyle = getComputedStyle(document.body);
    const sansFont = bodyStyle.fontFamily || '"Geist", sans-serif';
    const monoFont =
      getComputedStyle(document.documentElement).getPropertyValue("--font-geist-mono").trim() ||
      '"Geist Mono", monospace';

    const isDark = theme === "dark";
    const bgHex = isDark ? "#0a0a0a" : "#ffffff";
    const cardHex = isDark ? "#141414" : "#fafafa";
    const fgHex = isDark ? "#fafafa" : "#111111";
    const mutedHex = isDark ? "rgba(250,250,250,0.62)" : "rgba(17,17,17,0.62)";
    const borderHex = isDark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.12)";
    const patternHex = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";

    // 1. Base Fill
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, width, height);

    // 2. Background Layer
    if (background === "image" && uploadedImage) {
      const imgRatio = uploadedImage.width / uploadedImage.height;
      const canvasRatio = width / height;
      let drawW = width;
      let drawH = height;
      let drawX = 0;
      let drawY = 0;
      if (imgRatio > canvasRatio) {
        drawH = height;
        drawW = height * imgRatio;
        drawX = (width - drawW) / 2;
      } else {
        drawW = width;
        drawH = width / imgRatio;
        drawY = (height - drawH) / 2;
      }
      ctx.drawImage(uploadedImage, drawX, drawY, drawW, drawH);
      ctx.fillStyle = isDark ? "rgba(10,10,10,0.68)" : "rgba(255,255,255,0.72)";
      ctx.fillRect(0, 0, width, height);
    } else if (background === "grid") {
      ctx.strokeStyle = patternHex;
      ctx.lineWidth = 1;
      for (let x = 0; x <= width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
        ctx.stroke();
      }
      for (let y = 0; y <= height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
        ctx.stroke();
      }
    } else if (background === "dots") {
      ctx.fillStyle = patternHex;
      for (let x = 24; x < width; x += 28) {
        for (let y = 24; y < height; y += 28) {
          ctx.beginPath();
          ctx.arc(x, y, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    const pad = 72;
    const isCenter = alignment === "center";
    const contentWidth = template === "split" ? width * 0.58 - pad : width - pad * 2;
    const anchorX = isCenter && template !== "split" ? width / 2 : pad;
    ctx.textAlign = isCenter && template !== "split" ? "center" : "left";
    ctx.textBaseline = "top";

    // 3. Template Chrome
    if (template === "spec-sheet") {
      ctx.fillStyle = cardHex;
      ctx.strokeStyle = borderHex;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(44, 44, width - 88, height - 88, 24);
      ctx.fill();
      ctx.stroke();

      // Header rule
      ctx.strokeStyle = borderHex;
      ctx.beginPath();
      ctx.moveTo(44, 118);
      ctx.lineTo(width - 44, 118);
      ctx.stroke();

      ctx.fillStyle = mutedHex;
      ctx.font = `500 18px ${monoFont}`;
      ctx.textAlign = "left";
      ctx.fillText(SITE_CONFIG.name.toUpperCase(), 72, 72);
      ctx.textAlign = "right";
      ctx.fillText(`${width} × ${height}`, width - 72, 72);
      ctx.textAlign = isCenter ? "center" : "left";
    } else if (template === "terminal") {
      ctx.fillStyle = cardHex;
      ctx.strokeStyle = borderHex;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(48, 48, width - 96, height - 96, 20);
      ctx.fill();
      ctx.stroke();

      // Terminal dots
      const dotColors = isDark
        ? ["rgba(255,255,255,0.22)", "rgba(255,255,255,0.14)", "rgba(255,255,255,0.14)"]
        : ["rgba(0,0,0,0.22)", "rgba(0,0,0,0.14)", "rgba(0,0,0,0.14)"];
      dotColors.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(82 + i * 22, 82, 6, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (template === "split") {
      // Right geometric preview frame
      const frameX = width * 0.62;
      const frameY = 72;
      const frameW = width - frameX - 64;
      const frameH = height - 144;
      ctx.fillStyle = cardHex;
      ctx.strokeStyle = borderHex;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(frameX, frameY, frameW, frameH, 20);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = patternHex;
      ctx.beginPath();
      ctx.moveTo(frameX + 28, frameY + 72);
      ctx.lineTo(frameX + frameW - 28, frameY + 72);
      ctx.stroke();
      ctx.fillStyle = mutedHex;
      ctx.font = `500 16px ${monoFont}`;
      ctx.textAlign = "left";
      ctx.fillText("PREVIEW", frameX + 28, frameY + 36);
      ctx.textAlign = "left";
    }

    // 4. Title Text
    const titleStartY =
      template === "spec-sheet"
        ? 172
        : template === "terminal"
          ? 150
          : height * 0.28;
    const activeTitle =
      template === "terminal" ? `> ${title || "Untitled"}` : title || "Untitled";

    ctx.fillStyle = fgHex;
    ctx.font = `700 ${fontSize}px ${template === "terminal" ? monoFont : sansFont}`;
    const titleLines = wrapTextLines(
      activeTitle,
      contentWidth,
      aspect === "1200x1200" ? 5 : 3,
      (s) => ctx.measureText(s).width
    );

    const titleLineHeight = Math.round(fontSize * 1.15);
    titleLines.forEach((line, i) => {
      ctx.fillText(line, anchorX, titleStartY + i * titleLineHeight);
    });

    // 5. Subtitle Text
    const subStartY = titleStartY + titleLines.length * titleLineHeight + 22;
    const subFontSize = Math.max(20, Math.round(fontSize * 0.44));
    ctx.fillStyle = mutedHex;
    ctx.font = `400 ${subFontSize}px ${sansFont}`;
    const subLines = wrapTextLines(
      subtitle,
      contentWidth,
      aspect === "1200x1200" ? 4 : 3,
      (s) => ctx.measureText(s).width
    );
    const subLineHeight = Math.round(subFontSize * 1.45);
    subLines.forEach((line, i) => {
      ctx.fillText(line, anchorX, subStartY + i * subLineHeight);
    });

    // 6. Author / Domain Footer
    const footerY = height - (template === "editorial" ? 84 : 96);
    ctx.fillStyle = mutedHex;
    ctx.font = `500 20px ${monoFont}`;
    ctx.fillText(authorLine, anchorX, footerY);
  }, [
    title,
    subtitle,
    authorLine,
    aspect,
    background,
    template,
    theme,
    fontSize,
    alignment,
    uploadedImage,
    fontsLoadedTick,
  ]);

  const handleDownloadPng = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `og-image-${aspect}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    }, "image/png");
  }, [aspect]);

  const handleCopyPng = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return false;
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png")
      );
      if (!blob) return false;
      if (
        typeof ClipboardItem !== "undefined" &&
        navigator.clipboard &&
        navigator.clipboard.write
      ) {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        setCopiedImageMsg("Copied PNG to clipboard");
        setTimeout(() => setCopiedImageMsg(null), 1800);
        return true;
      }
      setCopiedImageMsg("Image clipboard unsupported in this browser; use Download PNG.");
      setTimeout(() => setCopiedImageMsg(null), 2600);
      return false;
    } catch {
      setCopiedImageMsg("Image clipboard permission denied; use Download PNG.");
      setTimeout(() => setCopiedImageMsg(null), 2600);
      return false;
    }
  }, []);

  const handleLocalImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl) return;
      const img = new window.Image();
      img.onload = () => {
        setUploadedImage(img);
        setUploadName(file.name);
        setBackground("image");
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const optionsBar = (
    <div className="flex w-full flex-wrap items-center gap-3">
      <div
        role="group"
        aria-label="Template style"
        className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
      >
        {OG_TEMPLATES.map((tpl) => (
          <button
            key={tpl.id}
            type="button"
            onClick={() => setTemplate(tpl.id)}
            aria-pressed={template === tpl.id}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
              template === tpl.id
                ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
                : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            )}
          >
            {tpl.label}
          </button>
        ))}
      </div>

      <div
        role="group"
        aria-label="Canvas aspect ratio"
        className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
      >
        {(["1200x630", "1200x1200"] as const).map((sz) => (
          <button
            key={sz}
            type="button"
            onClick={() => setAspect(sz)}
            aria-pressed={aspect === sz}
            className={cn(
              "rounded-md px-2 py-1 font-mono text-xs transition-colors",
              aspect === sz
                ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
                : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            )}
          >
            {sz === "1200x1200" ? "1:1" : "1200×630"}
          </button>
        ))}
      </div>

      <div
        role="group"
        aria-label="Card theme"
        className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
      >
        {(["dark", "light"] as const).map((tm) => (
          <button
            key={tm}
            type="button"
            onClick={() => setTheme(tm)}
            aria-pressed={theme === tm}
            className={cn(
              "rounded-md px-2 py-1 text-xs capitalize transition-colors",
              theme === tm
                ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
                : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            )}
          >
            {tm}
          </button>
        ))}
      </div>

      <div
        role="group"
        aria-label="Background pattern"
        className="inline-flex rounded-lg border border-black/10 bg-white p-0.5 dark:border-white/10 dark:bg-neutral-950"
      >
        {(["solid", "grid", "dots", "image"] as const).map((bg) => (
          <button
            key={bg}
            type="button"
            onClick={() => setBackground(bg)}
            aria-pressed={background === bg}
            className={cn(
              "rounded-md px-2 py-1 text-xs capitalize transition-colors",
              background === bg
                ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
                : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            )}
          >
            {bg}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <ToolShell
      slug="og-image-generator"
      input={title}
      onInputChange={setTitle}
      output={metaTagsText}
      examples={TOOL_META.examples}
      onLoadExample={(ex) => {
        const [t, s, a] = ex.input.split("|").map((p) => p.trim());
        if (t) setTitle(t);
        if (s !== undefined) setSubtitle(s);
        if (a !== undefined) setAuthorLine(a);
      }}
      customCopyHandler={handleCopyPng}
      copyLabel="Copy PNG"
      customDownload={handleDownloadPng}
      downloadLabel="Export PNG"
      downloadFilename={`og-image-${aspect}.png`}
      inputLabel="Card Text & Style"
      outputLabel="Canvas Preview & Meta Tags"
      disablePersistence
      optionsBar={optionsBar}
      renderInput={() => (
        <div className="space-y-3.5">
          <label className="block space-y-1">
            <span className="font-mono text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
              Title
            </span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-9 w-full rounded-lg border border-black/15 bg-transparent px-3 text-xs text-neutral-950 focus:border-neutral-950 focus:outline-none dark:border-white/15 dark:text-white"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-mono text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
              Subtitle
            </span>
            <textarea
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              rows={2}
              className="w-full resize-y rounded-lg border border-black/15 bg-transparent p-2.5 text-xs text-neutral-950 focus:border-neutral-950 focus:outline-none dark:border-white/15 dark:text-white"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-mono text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
              Author / Domain Line
            </span>
            <input
              type="text"
              value={authorLine}
              onChange={(e) => setAuthorLine(e.target.value)}
              className="h-9 w-full rounded-lg border border-black/15 bg-transparent px-3 font-mono text-xs text-neutral-950 focus:border-neutral-950 focus:outline-none dark:border-white/15 dark:text-white"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="flex justify-between font-mono text-[11px] text-neutral-600 dark:text-neutral-400">
                <span>Title Size</span>
                <span>{fontSize}px</span>
              </span>
              <input
                type="range"
                min={38}
                max={78}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-full accent-neutral-950 dark:accent-white"
              />
            </label>

            <div className="space-y-1">
              <span className="block font-mono text-[11px] text-neutral-600 dark:text-neutral-400">
                Alignment
              </span>
              <div className="inline-flex h-8 w-full rounded-lg border border-black/10 p-0.5 dark:border-white/10">
                {(["left", "center"] as const).map((al) => (
                  <button
                    key={al}
                    type="button"
                    onClick={() => setAlignment(al)}
                    aria-pressed={alignment === al}
                    className={cn(
                      "flex-1 rounded-md text-xs capitalize transition-colors",
                      alignment === al
                        ? "bg-neutral-950 text-white dark:bg-white dark:text-black"
                        : "text-neutral-600 dark:text-neutral-400"
                    )}
                  >
                    {al}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Local Background Image Upload */}
          <div className="flex items-center justify-between gap-2 rounded-xl border border-black/10 p-3 dark:border-white/10">
            <div className="min-w-0">
              <div className="text-xs font-medium text-neutral-800 dark:text-neutral-200">
                Background image (local only)
              </div>
              <div className="truncate font-mono text-[10px] text-neutral-500">
                {uploadName || "No image selected"}
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleLocalImageUpload(file);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-black/15 px-2.5 text-xs font-medium text-neutral-800 hover:border-black/30 dark:border-white/15 dark:text-neutral-200"
            >
              <ImageUp className="h-3.5 w-3.5" />
              <span>Choose image</span>
            </button>
          </div>
        </div>
      )}
      renderOutput={() => (
        <div className="space-y-4">
          {copiedImageMsg && (
            <div className="rounded-lg border border-black/10 bg-neutral-100 px-3 py-1.5 font-mono text-[11px] text-neutral-800 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-200">
              {copiedImageMsg}
            </div>
          )}

          <div className="overflow-hidden rounded-xl border border-black/10 bg-neutral-100 dark:border-white/10 dark:bg-neutral-950">
            <canvas
              ref={canvasRef}
              aria-label="Open Graph image canvas preview"
              className="mx-auto block h-auto max-h-[340px] w-full object-contain"
            />
          </div>

          <div className="overflow-hidden rounded-xl border border-black/10 dark:border-white/10">
            <div className="flex items-center justify-between border-b border-black/10 bg-neutral-50 px-3 py-2 dark:border-white/10 dark:bg-neutral-950">
              <span className="font-mono text-[11px] font-medium uppercase text-neutral-500 dark:text-neutral-400">
                Paste-Ready Meta Tags
              </span>
              <button
                type="button"
                onClick={() => void copyToClipboard(metaTagsText)}
                className="inline-flex items-center gap-1 rounded border border-black/10 px-2 py-0.5 font-mono text-[11px] text-neutral-700 hover:border-black/25 dark:border-white/10 dark:text-neutral-300"
              >
                <Copy className="h-3 w-3" />
                <span>Copy HTML</span>
              </button>
            </div>
            <pre className="max-h-48 overflow-auto p-3 font-mono text-[11px] leading-relaxed text-neutral-800 dark:text-neutral-200">
              {metaTagsText}
            </pre>
          </div>
        </div>
      )}
    />
  );
}
