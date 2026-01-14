"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTerminal, faSpinner } from "@fortawesome/free-solid-svg-icons";

const Page: React.FC = () => {
  const [showBootSequence, setShowBootSequence] = useState(true);
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState("");

  const messages = [
    "SYSTEM_CHECKING...",
    "ENCRYPTING_CONNECTION...",
    "LOADING_CORE_ASSETS...",
    "ACCESS_GRANTED.",
  ];

  // 起動シーケンスのタイピング演出
  useEffect(() => {
    if (!showBootSequence) return;

    if (currentMessageIndex < messages.length) {
      const fullMessage = messages[currentMessageIndex];
      let charIndex = 0;
      setDisplayedText("");

      const typingInterval = setInterval(() => {
        if (charIndex < fullMessage.length) {
          setDisplayedText((prev) => prev + fullMessage.charAt(charIndex));
          charIndex++;
        } else {
          clearInterval(typingInterval);
          setTimeout(() => {
            setCurrentMessageIndex((prev) => prev + 1);
          }, 800);
        }
      }, 50);

      return () => clearInterval(typingInterval);
    } else {
      setTimeout(() => setShowBootSequence(false), 1000);
    }
  }, [currentMessageIndex, showBootSequence]);

  return (
    <>
      {/* インラインCSS: 
        外部ファイルなしでグリッチやスキャンラインを実現するためのスタイル 
      */}
      <style jsx global>{`
        @keyframes glitch-anim {
          0% { clip-path: inset(80% 0 1% 0); transform: translate(-2px, -2px); }
          20% { clip-path: inset(20% 0 60% 0); transform: translate(2px, 2px); }
          40% { clip-path: inset(40% 0 43% 0); transform: translate(-2px, 2px); }
          60% { clip-path: inset(80% 0 5% 0); transform: translate(2px, -2px); }
          80% { clip-path: inset(10% 0 70% 0); transform: translate(-2px, -2px); }
          100% { clip-path: inset(80% 0 1% 0); transform: translate(2px, 2px); }
        }
        .glitch-text {
          position: relative;
          display: inline-block;
        }
        .glitch-text::before, .glitch-text::after {
          content: attr(data-text);
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: black;
        }
        .glitch-text::before {
          left: 2px;
          text-shadow: -2px 0 #ff00c1;
          animation: glitch-anim 2s infinite linear alternate-reverse;
        }
        .glitch-text::after {
          left: -2px;
          text-shadow: -2px 0 #00fff9;
          animation: glitch-anim 3s infinite linear alternate-reverse;
        }
        .scanlines {
          background: linear-gradient(
            to bottom,
            transparent 50%,
            rgba(0, 255, 249, 0.05) 50%
          );
          background-size: 100% 4px;
          pointer-events: none;
        }
      `}</style>

      <main className="min-h-screen bg-black overflow-hidden font-mono text-cyan-400">
        {/* スキャンライン・グリッド背景 */}
        <div className="fixed inset-0 scanlines z-10" />
        <div 
          className="fixed inset-0 opacity-20 z-0" 
          style={{ 
            backgroundImage: 'linear-gradient(#0891b2 1px, transparent 1px), linear-gradient(90deg, #0891b2 1px, transparent 1px)', 
            backgroundSize: '40px 40px' 
          }} 
        />

        {showBootSequence ? (
          /* 起動シーケンス画面 */
          <div className="relative z-20 flex h-screen flex-col items-center justify-center p-4">
            <div className="mb-4">
              <FontAwesomeIcon icon={faSpinner} className="animate-spin text-4xl text-cyan-500" />
            </div>
            <div 
              className="glitch-text text-xl md:text-3xl font-bold tracking-[0.2em]" 
              data-text={displayedText}
            >
              {displayedText}
            </div>
            <div className="mt-10 h-1 w-48 bg-cyan-900">
              <div 
                className="h-full bg-cyan-400 transition-all duration-500" 
                style={{ width: `${(currentMessageIndex / messages.length) * 100}%` }}
              />
            </div>
          </div>
        ) : (
          /* メインコンテンツ (フェードイン) */
          <div className="relative z-20 flex min-h-screen flex-col items-center justify-center p-6 animate-in fade-in duration-1000">
            <div className="text-center">
              <h1 
                className="glitch-text text-6xl md:text-9xl font-black italic tracking-tighter text-white uppercase mb-4"
                data-text="NEXUS_OS"
              >
                NEXUS_OS
              </h1>
              
              <div className="mb-12 inline-block border-y border-cyan-500 px-6 py-1">
                <p className="text-sm md:text-base tracking-[0.5em] uppercase">
                  Terminal Established // 2026_Edition
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
                <Link href="/admin/posts" className="group">
                  <div className="border-2 border-cyan-500 bg-black p-6 transition-all hover:bg-cyan-500 hover:text-black hover:shadow-[0_0_30px_rgba(6,182,212,0.6)]">
                    <div className="flex items-center justify-center gap-3">
                      <FontAwesomeIcon icon={faTerminal} />
                      <span className="text-xl font-bold uppercase tracking-widest">Post_Entry</span>
                    </div>
                    <p className="mt-2 text-[10px] opacity-70 group-hover:opacity-100">DATA_CORE_ACCESS</p>
                  </div>
                </Link>

                <Link href="/admin/categories" className="group">
                  <div className="border-2 border-pink-500 bg-black p-6 transition-all hover:bg-pink-500 hover:text-black hover:shadow-[0_0_30px_rgba(236,72,153,0.6)]">
                    <div className="flex items-center justify-center gap-3 text-pink-500 group-hover:text-black">
                      <FontAwesomeIcon icon={faTerminal} />
                      <span className="text-xl font-bold uppercase tracking-widest text-white group-hover:text-black">Categorize</span>
                    </div>
                    <p className="mt-2 text-[10px] text-pink-500/70 group-hover:text-black">TAG_SYSTEM_INDEX</p>
                  </div>
                </Link>
              </div>

              <footer className="mt-24 text-[10px] text-cyan-800 tracking-[0.8em] uppercase">
                &copy; Nexus Corp. All rights reserved.
              </footer>
            </div>
          </div>
        )}
      </main>
    </>
  );
};

export default Page;