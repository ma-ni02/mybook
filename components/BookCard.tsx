"use client";
import { useState } from "react";
import type { SyntheticListenerMap } from "@dnd-kit/core/dist/hooks/utilities";

export interface Book {
  id: string;
  title: string;
  author?: string | null;
  imageUrl?: string | null;
  rating?: number | null;
  review?: string | null;
  memo?: string | null;
  size?: string | null;
}

// S/M/L はカバーの幅（グリッドセル内）で表現。
// 高さは aspect-ratio: 1/1.414 で自動計算されるため比率は常に保たれる。
const SIZE_WIDTH: Record<string, string> = {
  small:  "65%",
  medium: "82%",
  large:  "100%",
};

interface Props {
  book: Book;
  listeners?: SyntheticListenerMap;
  isDragging?: boolean;
  isOwner: boolean;
  onClick: () => void;
  onSizeChange?: (size: string) => void;
}

export default function BookCard({ book, listeners, isDragging, isOwner, onClick, onSizeChange }: Props) {
  const [hovered, setHovered] = useState(false);
  const size = book.size || "medium";
  const coverWidth = SIZE_WIDTH[size] ?? "82%";

  return (
    <div
      className="relative select-none flex flex-col items-center"
      style={{ opacity: isDragging ? 0.4 : 1 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Book cover — aspect-ratio keeps 1:√2 at all times */}
      <div
        {...listeners}
        onClick={onClick}
        style={{
          width: coverWidth,
          aspectRatio: "1 / 1.414",
          borderRadius: "10px",
          overflow: "hidden",
          position: "relative",
          background: book.imageUrl ? "transparent" : generateBookColor(book.title),
          boxShadow: hovered
            ? "0 12px 32px rgba(0,0,0,0.18)"
            : "0 2px 12px rgba(0,0,0,0.10)",
          transform: hovered && !isDragging ? "translateY(-3px)" : "none",
          transition: "box-shadow 0.2s ease, transform 0.2s ease",
          cursor: isDragging ? "grabbing" : "pointer",
        }}
      >
        {book.imageUrl ? (
          <img
            src={book.imageUrl}
            alt={book.title}
            draggable={false}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              borderRadius: "10px",
              display: "block",
            }}
          />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "12px",
            }}
          >
            <p
              style={{
                color: "rgba(255,255,255,0.92)",
                fontSize: "0.72rem",
                fontWeight: 600,
                textAlign: "center",
                lineHeight: 1.4,
                display: "-webkit-box",
                WebkitLineClamp: 5,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {book.title}
            </p>
            {book.author && (
              <p
                style={{
                  color: "rgba(255,255,255,0.55)",
                  fontSize: "0.58rem",
                  textAlign: "center",
                  marginTop: "6px",
                }}
              >
                {book.author}
              </p>
            )}
          </div>
        )}

        {/* Drag handle */}
        {isOwner && hovered && !isDragging && (
          <div
            style={{
              position: "absolute",
              top: "8px",
              right: "8px",
              display: "flex",
              flexDirection: "column",
              gap: "3px",
              pointerEvents: "none",
            }}
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{ width: "14px", height: "2px", background: "rgba(255,255,255,0.7)", borderRadius: "1px" }}
              />
            ))}
          </div>
        )}

        {/* Size toggle overlay */}
        {isOwner && onSizeChange && hovered && !isDragging && (
          <div
            style={{
              position: "absolute",
              bottom: "8px",
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
              gap: "6px",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {(["small", "medium", "large"] as const).map((s) => (
              <button
                key={s}
                onClick={(e) => { e.stopPropagation(); onSizeChange(s); }}
                title={s === "small" ? "小" : s === "medium" ? "中" : "大"}
                style={{
                  width:   s === "small" ? "18px" : s === "medium" ? "22px" : "26px",
                  height:  s === "small" ? "18px" : s === "medium" ? "22px" : "26px",
                  borderRadius: "50%",
                  background: size === s ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.4)",
                  border: size === s ? "2px solid rgba(0,0,0,0.15)" : "1.5px solid rgba(255,255,255,0.55)",
                  backdropFilter: "blur(4px)",
                  color: size === s ? "#1C1410" : "rgba(255,255,255,0.9)",
                  fontSize: "0.48rem",
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.25)",
                  cursor: "pointer",
                }}
              >
                {s[0].toUpperCase()}
              </button>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}

function generateBookColor(title: string): string {
  const palettes = [
    "#8B6F7A", "#5A7A6E", "#6E7A8B", "#8B7A5A",
    "#7A5A6E", "#6E5A7A", "#5A6E7A", "#7A6E5A",
    "#8B5A6E", "#5A7A5A", "#7A8B6E", "#6E8B7A",
  ];
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  return palettes[Math.abs(hash) % palettes.length];
}
