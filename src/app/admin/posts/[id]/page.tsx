"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner, faSave, faTrash, faShieldAlt, faExclamationTriangle } from "@fortawesome/free-solid-svg-icons";
import { twMerge } from "tailwind-merge";

type RawApiCategoryResponse = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

type PostApiResponse = {
  id: string;
  title: string;
  content: string;
  coverImageURL: string;
  createdAt: string;
  categories: {
    category: {
      id: string;
      name: string;
    };
  }[];
};

type SelectableCategory = {
  id: string;
  name: string;
  isSelect: boolean;
};

const Page: React.FC = () => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fetchErrorMsg, setFetchErrorMsg] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newCoverImageURL, setNewCoverImageURL] = useState("");

  const { id } = useParams() as { id: string };
  const router = useRouter();

  const [checkableCategories, setCheckableCategories] = useState<
    SelectableCategory[] | null
  >(null);

  const [rawApiPostResponse, setRawApiPostResponse] =
    useState<PostApiResponse | null>(null);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const requestUrl = `/api/posts/${id}`;
        const res = await fetch(requestUrl, { method: "GET", cache: "no-store" });
        if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);
        const apiResBody = (await res.json()) as PostApiResponse;
        setRawApiPostResponse(apiResBody);
      } catch (error) {
        setFetchErrorMsg(error instanceof Error ? error.message : "FETCH_ERROR");
      }
    };
    fetchPost();
  }, [id]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch("/api/categories", { method: "GET", cache: "no-store" });
        if (!res.ok) throw new Error(`${res.status}`);
        const apiResBody = (await res.json()) as RawApiCategoryResponse[];
        setCheckableCategories(
          apiResBody.map((body) => ({ id: body.id, name: body.name, isSelect: false }))
        );
      } catch (error) {
        setFetchErrorMsg("CATEGORY_FETCH_FAILURE");
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    if (isInitialized || !rawApiPostResponse || !checkableCategories) return;

    setNewTitle(rawApiPostResponse.title);
    setNewContent(rawApiPostResponse.content);
    setNewCoverImageURL(rawApiPostResponse.coverImageURL);

    const selectedIds = new Set(rawApiPostResponse.categories.map((c) => c.category.id));
    setCheckableCategories(
      checkableCategories.map((category) => ({
        ...category,
        isSelect: selectedIds.has(category.id),
      }))
    );
    setIsInitialized(true);
  }, [isInitialized, rawApiPostResponse, checkableCategories]);

  const switchCategoryState = (categoryId: string) => {
    if (!checkableCategories) return;
    setCheckableCategories(
      checkableCategories.map((category) =>
        category.id === categoryId ? { ...category, isSelect: !category.isSelect } : category
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const requestBody = {
        title: newTitle,
        content: newContent,
        coverImageURL: newCoverImageURL,
        categoryIds: checkableCategories ? checkableCategories.filter((c) => c.isSelect).map((c) => c.id) : [],
      };
      const res = await fetch(`/api/admin/posts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });
      if (!res.ok) throw new Error(`${res.status}`);
      router.push("/");
    } catch (error) {
      window.alert("PROTOCOL_ERROR: UPDATE_FAILED");
      setIsSubmitting(false);
    }
  };

  if (fetchErrorMsg) {
    return (
      <div className="bg-black p-10 font-mono text-red-500 border-2 border-red-500 animate-pulse">
        <FontAwesomeIcon icon={faExclamationTriangle} className="mr-2" />
        CRITICAL_ERROR: {fetchErrorMsg}
      </div>
    );
  }

  if (!isInitialized) {
    return (
      <div className="flex h-64 items-center justify-center bg-black font-mono text-cyan-500">
        <FontAwesomeIcon icon={faSpinner} className="mr-3 animate-spin text-2xl" />
        <span className="tracking-[0.5em]">SYNCHRONIZING...</span>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-black p-4 font-mono text-cyan-400 selection:bg-pink-500 selection:text-white md:p-8">
      {/* 背景装飾 */}
      <div className="fixed inset-0 z-0 opacity-5 pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(#06b6d4 1px, transparent 1px)', backgroundSize: '20px 20px' }} />

      <div className="relative z-10 mx-auto max-w-4xl">
        {/* ヘッダー */}
        <div className="mb-8 border-b-2 border-cyan-900 pb-2 flex items-center gap-4">
          <FontAwesomeIcon icon={faShieldAlt} className="text-cyan-600" />
          <h1 className="text-2xl font-black tracking-tighter uppercase text-white">
            Entry_<span className="text-cyan-500">Override</span>_Mode
          </h1>
          <div className="ml-auto text-[10px] text-cyan-800 tracking-[0.3em]">SECURE_LINE_082</div>
        </div>

        {/* 処理中オーバーレイ */}
        {isSubmitting && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
            <div className="text-center border-y-2 border-cyan-500 py-10 px-20">
              <FontAwesomeIcon icon={faSpinner} className="mb-4 animate-spin text-5xl text-cyan-400" />
              <div className="animate-pulse text-xl font-bold tracking-[1em]">UPLOADING...</div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className={twMerge("space-y-8", isSubmitting && "opacity-20")}>
          {/* タイトル入力 */}
          <div className="group space-y-2">
            <label htmlFor="title" className="text-xs font-bold uppercase tracking-widest text-cyan-700 group-focus-within:text-cyan-400">
              [ 01_Title_Buffer ]
            </label>
            <input
              type="text"
              id="title"
              className="w-full border-b-2 border-cyan-900 bg-transparent px-2 py-3 text-xl font-bold text-white outline-none transition-all focus:border-cyan-400 focus:shadow-[0_5px_15px_-5px_rgba(6,182,212,0.4)]"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="INPUT_TITLE..."
              required
            />
          </div>

          {/* コンテンツ入力 */}
          <div className="group space-y-2">
            <label htmlFor="content" className="text-xs font-bold uppercase tracking-widest text-cyan-700 group-focus-within:text-cyan-400">
              [ 02_Raw_Data_Body ]
            </label>
            <textarea
              id="content"
              className="h-64 w-full border-2 border-cyan-900 bg-[#050505] p-4 text-cyan-100 outline-none transition-all focus:border-cyan-400 focus:shadow-[inset_0_0_20px_rgba(6,182,212,0.1)]"
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="BEGIN_TRANSMISSION..."
              required
            />
          </div>

          {/* 画像URL入力 */}
          <div className="group space-y-2">
            <label htmlFor="coverImageURL" className="text-xs font-bold uppercase tracking-widest text-cyan-700 group-focus-within:text-cyan-400">
              [ 03_Visual_Asset_Pointer ]
            </label>
            <input
              type="url"
              id="coverImageURL"
              className="w-full border-b border-cyan-900 bg-transparent px-2 py-2 text-sm text-cyan-200 outline-none transition-all focus:border-cyan-400"
              value={newCoverImageURL}
              onChange={(e) => setNewCoverImageURL(e.target.value)}
              placeholder="https://asset-server.net/image.png"
              required
            />
          </div>

          {/* タグ選択 */}
          <div className="space-y-3 border-l-2 border-cyan-900 pl-4">
            <div className="text-xs font-bold uppercase tracking-widest text-cyan-700">
              [ 04_Classification_Tags ]
            </div>
            <div className="flex flex-wrap gap-3">
              {checkableCategories!.length > 0 ? (
                checkableCategories!.map((c) => (
                  <label
                    key={c.id}
                    className={twMerge(
                      "cursor-pointer border px-4 py-1 text-xs transition-all",
                      c.isSelect 
                        ? "border-pink-500 bg-pink-500/10 text-pink-500 shadow-[0_0_10px_rgba(236,72,153,0.3)]" 
                        : "border-cyan-900 text-cyan-800 hover:border-cyan-600"
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={c.isSelect}
                      className="hidden"
                      onChange={() => switchCategoryState(c.id)}
                    />
                    {c.isSelect && <span className="mr-2">▶</span>}
                    {c.name}
                  </label>
                ))
              ) : (
                <div className="text-cyan-900 text-xs italic">NO_CATEGORIES_AVAILABLE</div>
              )}
            </div>
          </div>

          {/* アクションボタン */}
          <div className="flex justify-end gap-6 pt-10">
            <button
              type="button"
              className="group flex items-center gap-2 border border-red-900 bg-transparent px-6 py-2 text-xs font-bold tracking-[0.2em] text-red-900 transition-all hover:border-red-600 hover:bg-red-600/10 hover:text-red-600"
            >
              <FontAwesomeIcon icon={faTrash} />
              PURGE_RECORD
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className={twMerge(
                "group relative flex items-center gap-2 overflow-hidden border-2 border-cyan-400 bg-cyan-400 px-10 py-3 text-sm font-black tracking-[0.3em] text-black transition-all",
                "hover:bg-black hover:text-cyan-400 hover:shadow-[0_0_30px_rgba(34,211,238,0.5)]",
                "disabled:opacity-20"
              )}
            >
              <FontAwesomeIcon icon={faSave} className="animate-pulse" />
              COMMIT_CHANGES
            </button>
          </div>
        </form>
      </div>
    </main>
  );
};

export default Page;