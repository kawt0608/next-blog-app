"use client";
import { useState, useEffect, useCallback } from "react";
import type { Post } from "@/app/_types/Post";
import type { PostApiResponse } from "@/app/_types/PostApiResponse";
import Link from "next/link";
import AdminPostSummary from "@/app/_components/AdminPostSummary";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner, faPlus, faDatabase, faExclamationTriangle } from "@fortawesome/free-solid-svg-icons";
import { twMerge } from "tailwind-merge";

const Page: React.FC = () => {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchPosts = useCallback(async () => {
    try {
      const requestUrl = `/api/posts`;
      const response = await fetch(requestUrl, {
        method: "GET",
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error("SERVER_CONNECTION_FAILED");
      }
      const postResponse: PostApiResponse[] = await response.json();
      setPosts(
        postResponse.map((rawPost) => ({
          id: rawPost.id,
          title: rawPost.title,
          content: rawPost.content,
          coverImage: {
            url: rawPost.coverImageURL,
            width: 1000,
            height: 1000,
          },
          createdAt: rawPost.createdAt,
          categories: rawPost.categories.map((category) => ({
            id: category.category.id,
            name: category.category.name,
          })),
        })),
      );
    } catch (e) {
      setFetchError(
        e instanceof Error ? e.message : "UNEXPECTED_SYSTEM_FAILURE",
      );
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const reloadAction = async () => {
    await fetchPosts();
  };

  // エラー画面
  if (fetchError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black font-mono">
        <div className="border-2 border-red-600 bg-red-900/10 p-8 text-red-500 shadow-[0_0_20px_rgba(220,38,38,0.5)]">
          <h2 className="mb-2 text-xl font-black tracking-widest uppercase">
            <FontAwesomeIcon icon={faExclamationTriangle} className="mr-2" />
            Fatal_Error
          </h2>
          <p className="border-t border-red-800 pt-2 opacity-80">{fetchError}</p>
        </div>
      </div>
    );
  }

  // ローディング画面
  if (!posts) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black font-mono">
        <div className="text-cyan-500 text-center">
          <FontAwesomeIcon icon={faSpinner} className="mb-4 animate-spin text-4xl" />
          <div className="animate-pulse tracking-[0.3em] text-sm">SCANNING_DATABASE...</div>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-black p-4 md:p-8 font-mono text-cyan-400 selection:bg-cyan-500 selection:text-black">
      {/* 背景グリッド */}
      <div className="fixed inset-0 z-0 opacity-10 pointer-events-none" 
           style={{ backgroundImage: 'linear-gradient(#0891b2 1px, transparent 1px), linear-gradient(90deg, #0891b2 1px, transparent 1px)', backgroundSize: '50px 50px' }} />

      <div className="relative z-10 mx-auto max-w-5xl">
        {/* ヘッダーエリア */}
        <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4 border-l-4 border-cyan-500 pl-4">
          <div>
            <h1 className="text-3xl font-black italic tracking-tighter text-white uppercase md:text-5xl">
              Post_<span className="text-cyan-500 underline decoration-pink-500 underline-offset-8">Terminal</span>
            </h1>
            <p className="mt-2 text-[10px] tracking-[0.4em] text-cyan-700">CORE_MODULE: CONTENT_MANAGEMENT_SYSTEM</p>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/admin/posts/new">
              <button
                type="submit"
                className={twMerge(
                  "group relative overflow-hidden border-2 border-cyan-400 bg-transparent px-8 py-2 font-black uppercase tracking-widest transition-all",
                  "text-cyan-400 hover:bg-cyan-400 hover:text-black hover:shadow-[0_0_25px_rgba(34,211,238,0.6)]",
                  "active:scale-95 disabled:opacity-50",
                )}
              >
                <FontAwesomeIcon icon={faPlus} className="mr-2 group-hover:rotate-90 transition-transform" />
                New_Entry
              </button>
            </Link>
          </div>
        </header>

        {/* 記事リストエリア */}
        <div className="relative border border-cyan-900 bg-black/40 backdrop-blur-sm p-1 shadow-2xl">
          <div className="flex items-center gap-2 border-b border-cyan-900 bg-cyan-900/20 px-4 py-2 text-[10px] font-bold text-cyan-600">
            <FontAwesomeIcon icon={faDatabase} />
            <span>RECORD_STREAMS // {posts.length} ENTRIES_FOUND</span>
          </div>
          
          <div className="space-y-1 p-2">
            {posts.map((post) => (
              <div key={post.id} className="border border-transparent hover:border-pink-500/50 transition-colors">
                <AdminPostSummary
                  post={post}
                  reloadAction={reloadAction}
                  setIsSubmitting={setIsSubmitting}
                />
              </div>
            ))}
          </div>
        </div>

        {/* フッター装飾 */}
        <footer className="mt-12 flex justify-between text-[10px] uppercase tracking-widest text-cyan-900 border-t border-cyan-900 pt-4">
          <div>Status: <span className="text-green-600 animate-pulse">Online</span></div>
          <div>©202X NEON_NETWORK_INTEL</div>
        </footer>
      </div>

      {/* 処理中（Submitting）オーバーレイ */}
      {isSubmitting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md">
          <div className="relative border-t-2 border-b-2 border-pink-500 px-12 py-8 text-center">
            {/* 装飾パーツ */}
            <div className="absolute -left-2 -top-2 h-4 w-4 border-l-2 border-t-2 border-pink-500" />
            <div className="absolute -right-2 -bottom-2 h-4 w-4 border-r-2 border-b-2 border-pink-500" />
            
            <FontAwesomeIcon
              icon={faSpinner}
              className="mb-4 animate-spin text-4xl text-pink-500"
            />
            <div className="text-xl font-black italic tracking-[0.3em] text-pink-500 animate-pulse">
              SYSTEM_INTERVENTION...
            </div>
            <div className="mt-2 text-[10px] text-pink-700 uppercase">Do not disconnect from the matrix</div>
          </div>
        </div>
      )}
    </main>
  );
};

export default Page;