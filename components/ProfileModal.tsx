"use client";
import { useState } from "react";

interface Props {
  displayName: string;
  bio: string;
  onClose: () => void;
  onSave: (data: { displayName: string; bio: string }) => Promise<void>;
}

export default function ProfileModal({ displayName, bio, onClose, onSave }: Props) {
  const [form, setForm] = useState({ displayName, bio });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await onSave(form);
    setLoading(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50"
      style={{ background: "rgba(28, 20, 16, 0.55)", backdropFilter: "blur(4px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-sm mx-4 p-10 slide-up"
        style={{ background: "#FAF8F6", borderRadius: "4px", position: "relative" }}
      >
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "20px",
            right: "20px",
            color: "#7A6E69",
            fontSize: "1.1rem",
            lineHeight: 1,
            background: "none",
            border: "none",
            cursor: "pointer",
            opacity: 1,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.4")}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
        >
          ✕
        </button>

        <div className="mb-8">
          <p className="text-xs tracking-[0.25em] uppercase mb-3" style={{ color: "#C4897A" }}>
            Profile
          </p>
          <h2 className="serif text-2xl font-normal" style={{ color: "#1C1410" }}>
            プロフィール編集
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label className="block text-xs tracking-wider mb-1.5" style={{ color: "#7A6E69" }}>
              表示名
            </label>
            <input
              type="text"
              value={form.displayName}
              onChange={(e) => setForm({ ...form, displayName: e.target.value })}
              className="w-full px-0 py-2 text-sm outline-none border-b-2 transition-colors bg-transparent"
              style={{ borderColor: "#E8DFDB", color: "#1C1410" }}
              onFocus={(e) => (e.target.style.borderColor = "#C4897A")}
              onBlur={(e) => (e.target.style.borderColor = "#E8DFDB")}
            />
          </div>

          <div>
            <label className="block text-xs tracking-wider mb-1.5" style={{ color: "#7A6E69" }}>
              自己紹介
            </label>
            <textarea
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              rows={4}
              placeholder="好きな本や読書のスタイルについて..."
              className="w-full px-0 py-2 text-sm outline-none border-b-2 transition-colors bg-transparent resize-none"
              style={{ borderColor: "#E8DFDB", color: "#1C1410" }}
              onFocus={(e) => (e.target.style.borderColor = "#C4897A")}
              onBlur={(e) => (e.target.style.borderColor = "#E8DFDB")}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 py-3.5 text-sm tracking-wider transition-opacity hover:opacity-80 disabled:opacity-40"
            style={{
              background: "#1C1410",
              color: "#FAF8F6",
              borderRadius: "2px",
              letterSpacing: "0.1em",
              border: "none",
              cursor: "pointer",
            }}
          >
            {loading ? "..." : "保存する"}
          </button>
        </form>
      </div>
    </div>
  );
}
