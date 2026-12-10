"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Link2,
  Pin,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useFriend } from "@/context/FriendContext";
import {
  LINK_CATEGORIES,
  LINK_CATEGORY_MAP,
  SUBJECT_SUGGESTIONS,
} from "@/lib/constants";
import { LinkCategory } from "@/types";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { FriendMascot } from "@/components/svg/FriendGraphics";

export default function LinksPage() {
  const {
    user,
    links,
    createLink,
    toggleCompleteLink,
    incrementLinkClick,
    togglePinLink,
    deleteLink,
  } = useFriend();

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState<LinkCategory>("homework");
  const [subject, setSubject] = useState("Toán học");
  const [description, setDescription] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const [filterCat, setFilterCat] = useState<"all" | LinkCategory>("all");
  const [search, setSearch] = useState("");

  const filteredLinks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return links
      .filter((l) => (filterCat === "all" ? true : l.category === filterCat))
      .filter((l) =>
        !q
          ? true
          : l.title.toLowerCase().includes(q) ||
            l.subject.toLowerCase().includes(q) ||
            (l.description || "").toLowerCase().includes(q)
      )
      .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [links, filterCat, search]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;
    setSaving(true);
    try {
      await createLink({
        title,
        url,
        category,
        subject,
        description,
        attachmentUrl,
      });
      setTitle("");
      setUrl("");
      setDescription("");
      setAttachmentUrl("");
      setShowForm(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 stagger-children">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Link2 className="w-6 h-6 text-sky-600" />
            Link bài tập, Ôn bài & Tài liệu
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Tổng hợp link bài tập, đề cương ôn bài, tài liệu hay để cả nhóm cùng xem và tick hoàn thành.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="btn-shine inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-extrabold shadow-md shadow-indigo-200/70 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Thêm link mới
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-3xl bg-white border border-indigo-200 p-5 sm:p-6 shadow-sm space-y-4"
        >
          <h3 className="text-base font-extrabold text-slate-900">
            🔗 Chia sẻ link bài tập / ôn bài / tài liệu
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">
                Tiêu đề *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="VD: Bài tập Tích phân nâng cao tuần 4"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">
                Đường dẫn (URL) *
              </label>
              <input
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://drive.google.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">Phân loại</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {LINK_CATEGORIES.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setCategory(c.value)}
                    className={`px-2.5 py-2 rounded-xl text-xs font-bold border cursor-pointer transition ${
                      category === c.value
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-white text-slate-600 border-slate-200"
                    }`}
                  >
                    {c.emoji} {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">Môn học</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-indigo-500"
              >
                {SUBJECT_SUGGESTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600">
              Mô tả / Dặn dò (không bắt buộc)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="VD: Làm câu 1 đến câu 20 trước tối thứ 6"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <ImageUploader
            label="Ảnh minh họa / Ảnh bài tập đính kèm (tải lên Cloudinary)"
            value={attachmentUrl}
            onChange={setAttachmentUrl}
            folder="friendstudy/links"
            compact
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-extrabold hover:bg-indigo-700 cursor-pointer disabled:opacity-60"
            >
              {saving ? "Đang lưu..." : "Đăng link"}
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilterCat("all")}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
              filterCat === "all"
                ? "bg-indigo-600 text-white"
                : "bg-white border border-slate-200 text-slate-600"
            }`}
          >
            Tất cả ({links.length})
          </button>
          {LINK_CATEGORIES.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setFilterCat(c.value)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                filterCat === c.value
                  ? "bg-indigo-600 text-white"
                  : "bg-white border border-slate-200 text-slate-600"
              }`}
            >
              {c.emoji} {c.label}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm link, môn học..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Links Grid */}
      {filteredLinks.length === 0 ? (
        <div className="rounded-3xl glass border p-10 text-center space-y-2">
          <FriendMascot size={56} mood="happy" className="mx-auto" />
          <p className="text-sm font-bold text-slate-600">
            Chưa có link nào phù hợp. Hãy chia sẻ link đầu tiên cho nhóm nhé!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredLinks.map((item) => {
            const cat = LINK_CATEGORY_MAP[item.category];
            const isDone = Boolean(user && item.completedBy?.includes(user.uid));
            return (
              <div
                key={item.id}
                className={`card-lift rounded-3xl glass border p-5 space-y-3 flex flex-col justify-between ${
                  item.pinned ? "ring-2 ring-amber-300/80" : ""
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-lg border ${cat.bg} ${cat.color} ${cat.border}`}
                    >
                      {cat.emoji} {cat.label}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-lg">
                        {item.subject}
                      </span>
                      <button
                        type="button"
                        onClick={() => void togglePinLink(item.id)}
                        className={`p-1.5 rounded-lg cursor-pointer ${
                          item.pinned
                            ? "text-amber-500 bg-amber-50"
                            : "text-slate-400 hover:bg-slate-100"
                        }`}
                        title="Ghim link"
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => void incrementLinkClick(item.id)}
                    className="block group"
                  >
                    <h3 className="text-base font-extrabold text-slate-900 group-hover:text-indigo-600 transition flex items-center gap-1.5">
                      <span className="truncate">{item.title}</span>
                      <ExternalLink className="w-4 h-4 shrink-0 opacity-60" />
                    </h3>
                  </a>

                  {item.description && (
                    <p className="text-xs text-slate-600">{item.description}</p>
                  )}

                  {item.attachmentUrl && (
                    <img
                      src={item.attachmentUrl}
                      alt={item.title}
                      className="w-full max-h-44 object-cover rounded-2xl border border-slate-200"
                    />
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="text-[11px] text-slate-500 truncate">
                    Đăng bởi <strong>{item.createdByName}</strong> • {item.clicks || 0} lượt mở
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {item.createdBy === user?.uid && (
                      <button
                        type="button"
                        onClick={() => void deleteLink(item.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Xóa link"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => void toggleCompleteLink(item.id)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition ${
                        isDone
                          ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {isDone ? "Đã làm" : "Đánh dấu xong"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
