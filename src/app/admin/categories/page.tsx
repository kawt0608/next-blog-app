"use client";
import { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner, faPlus, faTrash, faEdit, faExclamationTriangle } from "@fortawesome/free-solid-svg-icons";
import { twMerge } from "tailwind-merge";
import { Category } from "@/app/_types/Category";
import Link from "next/link";

type RawApiCategoryResponse = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

const Page: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fetchErrorMsg, setFetchErrorMsg] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[] | null>(null);

  const fetchCategories = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/categories", { method: "GET", cache: "no-store" });
      if (!res.ok) {
        setCategories(null);
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      const apiResBody = (await res.json()) as RawApiCategoryResponse[];
      setCategories(apiResBody.map((body) => ({ id: body.id, name: body.name })));
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : "SYSTEM_ERROR";
      setFetchErrorMsg(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleDelete = async (category: Category) => {
    if (!window.confirm(`>> CATEGORY_DELETE_CONFIRMATION: 「${category.name}」を抹消しますか？`)) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/categories/${category.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`${res.status}`);
      await fetchCategories();
    } catch (error) {
      window.alert("ERROR: DELETE_FAILED");
      setIsSubmitting(false);
    }
  };

  // ローディング画面 (サイバーパンクスタイル)
  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center bg-black font-mono text-cyan-400">
        <div className="flex flex-col items-center gap-4">
          <FontAwesomeIcon icon={faSpinner} className="animate-spin text-4xl" />
          <div className="animate-pulse tracking-[0.2em]">INITIALIZING SYSTEM...</div>
        </div>
      </div>
    );
  }

  // エラー画面
  if (!categories) {
    return (
      <div className="border border-red-500 bg-black p-10 text-red-500 font-mono shadow-[0_0_15px_rgba(239,68,68,0.5)]">
        <FontAwesomeIcon icon={faExclamationTriangle} className="mr-2" />
        SYSTEM_FAILURE: {fetchErrorMsg}
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-black p-6 font-mono text-cyan-300 selection:bg-cyan-500 selection:text-black">
      {/* 背景のグリッド装飾（お好みで） */}
      <div className="fixed inset-0 z-0 opacity-20 pointer-events-none" 
           style={{ backgroundImage: 'linear-gradient(#1e293b 1px, transparent 1px), linear-gradient(90deg, #1e293b 1px, transparent 1px)', size: '40px 40px', backgroundSize: '40px 40px' }} />

      <div className="relative z-10 mx-auto max-w-4xl">
        {/* ヘッダー */}
        <header className="mb-8 border-b-2 border-cyan-500 pb-4 shadow-[0_5px_15px_-5px_rgba(6,182,212,0.5)]">
          <h1 className="text-4xl font-black italic tracking-tighter text-white">
            <span className="text-cyan-500">CATEGORY</span>_DATABASE
          </h1>
          <div className="text-xs text-cyan-700 tracking-widest mt-1">ACCESS_LEVEL: ADMIN_ROOT</div>
        </header>

        {/* アクションバー */}
        <div className="mb-8 flex justify-end">
          <Link href="/admin/categories/new">
            <button
              className={twMerge(
                "group relative overflow-hidden border border-cyan-400 px-6 py-2 font-bold uppercase tracking-widest transition-all",
                "bg-black text-cyan-400 hover:bg-cyan-400 hover:text-black hover:shadow-[0_0_20px_rgba(34,211,238,0.8)]",
                "disabled:opacity-50"
              )}
            >
              <FontAwesomeIcon icon={faPlus} className="mr-2" />
              Add_New_Node
            </button>
          </Link>
        </div>

        {/* カテゴリ一覧 */}
        {categories.length === 0 ? (
          <div className="border border-dashed border-cyan-800 p-10 text-center text-cyan-800">
            NO_DATA_FOUND_IN_SECTOR
          </div>
        ) : (
          <div className="space-y-4">
            {categories.map((category) => (
              <div
                key={category.id}
                className={twMerge(
                  "group relative border border-cyan-900 bg-[#050505] p-4 transition-all hover:border-cyan-400 hover:shadow-[inset_0_0_10px_rgba(6,182,212,0.2)]",
                  "flex items-center justify-between"
                )}
              >
                {/* 装飾用の左端ライン */}
                <div className="absolute left-0 top-0 h-full w-1 bg-cyan-900 group-hover:bg-cyan-400" />
                
                <div className="pl-4">
                  <div className="text-xs text-cyan-700">ID: {category.id.slice(0, 8)}...</div>
                  <Link 
                    href={`/admin/categories/${category.id}`}
                    className="text-xl font-bold text-white transition-colors hover:text-cyan-400"
                  >
                    {category.name}
                  </Link>
                </div>

                <div className="flex space-x-3">
                  <Link href={`/admin/categories/${category.id}`}>
                    <button
                      type="button"
                      className="border border-purple-500 px-4 py-1 text-sm font-bold text-purple-500 transition-all hover:bg-purple-500 hover:text-white hover:shadow-[0_0_15px_rgba(168,85,247,0.6)]"
                    >
                      <FontAwesomeIcon icon={faEdit} className="mr-2" />
                      EDIT
                    </button>
                  </Link>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleDelete(category)}
                    className="border border-red-600 px-4 py-1 text-sm font-bold text-red-600 transition-all hover:bg-red-600 hover:text-white hover:shadow-[0_0_15px_rgba(220,38,38,0.6)]"
                  >
                    <FontAwesomeIcon icon={faTrash} className="mr-2" />
                    PURGE
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* フッター装飾 */}
        <footer className="mt-12 text-center text-[10px] uppercase tracking-[0.5em] text-cyan-900">
          Terminal v4.0.2 - Connection: Secure
        </footer>
      </div>
    </main>
  );
};

export default Page;