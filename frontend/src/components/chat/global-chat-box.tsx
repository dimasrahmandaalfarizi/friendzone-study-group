"use client";

import { useState, useEffect, useRef } from "react";
import { useGlobalChatSSE } from "@/hooks/use-sse";
import { GlobalChatMessage } from "@/types";
import { APIClient } from "@/lib/api-client";
import { Send, Radio, MessageSquare } from "lucide-react";
import { formatTime } from "@/lib/utils";

const SSE_URL =
  process.env.NEXT_PUBLIC_SSE_URL || "/api/v1/chat/global/stream";

export function GlobalChatBox() {
  const { messages, isConnected, setInitialMessages } = useGlobalChatSSE(SSE_URL);
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadRecent() {
      try {
        const recent = await APIClient.get<GlobalChatMessage[]>(
          "/chat/global/recent"
        );
        setInitialMessages(recent);
      } catch (err) {
        console.error("Failed to load recent messages", err);
      }
    }
    loadRecent();
  }, [setInitialMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isSending) return;

    setIsSending(true);
    setAuthNotice(null);
    try {
      if (!APIClient.getToken()) {
        await APIClient.loginDemoAccount();
      }
      await APIClient.post("/chat/global/send", {
        message: inputText.trim(),
      });
      setInputText("");
    } catch (err: any) {
      setAuthNotice(err.message || "Gagal mengirim pesan chat");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex h-[600px] w-full flex-col rounded-2xl border-[3px] border-[#111111] bg-white shadow-brutal-lg overflow-hidden">
      {/* Header with Live SSE Indicator */}
      <div className="flex items-center justify-between border-b-[2.5px] border-[#111111] bg-[#FFF0E5] px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#FF5D00] text-white shadow-brutal-xs">
            <Radio className="h-5 w-5 animate-pulse stroke-[2.5]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#111111] flex items-center gap-2">
              Global Stream Chat
              <span className="rounded-md border-[1.5px] border-[#111111] bg-[#4ADE80] px-2 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                SSE Live
              </span>
            </h3>
            <p className="font-note text-sm text-[#27272A]">
              Obrolan langsung terbuka untuk mahasiswa lintas fakultas &amp; prodi UPNVJT.
            </p>
          </div>
        </div>

        {/* Live Status Badge */}
        <div className="flex items-center gap-2 rounded-lg border-2 border-[#111111] bg-white px-3 py-1 font-mono text-xs font-bold shadow-brutal-xs">
          <span
            className={`h-2.5 w-2.5 rounded-full border border-[#111111] ${
              isConnected ? "bg-[#4ADE80] animate-ping" : "bg-[#FFE600]"
            }`}
          />
          <span className="text-[11px] text-[#111111]">
            {isConnected ? "ONLINE" : "CONNECTING..."}
          </span>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#FAF6EC]">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-[#3F3F46]">
            <MessageSquare className="h-10 w-10 mb-2 text-[#111111] animate-bounce-fun" />
            <p className="font-hand text-xl font-bold text-[#111111]">
              Belum ada obrolan. Sapa teman belajarmu pertama kali!
            </p>
          </div>
        ) : (
          messages.map((msg, i) => (
            <div key={msg.id || i} className="flex items-start gap-3 group">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-[#111111] bg-[#FF5D00] font-mono text-xs font-bold text-white shadow-brutal-xs overflow-hidden">
                {msg.sender_avatar ? (
                  <img
                    src={msg.sender_avatar}
                    alt={msg.sender_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  msg.sender_name.substring(0, 2).toUpperCase()
                )}
              </div>

              <div className="flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-xs font-bold text-[#111111]">
                    {msg.sender_name}
                  </span>
                  <span className="font-mono text-[10px] font-bold text-[#52525B]">
                    {msg.sender_university} • {formatTime(msg.created_at)}
                  </span>
                </div>

                <div className="mt-1 inline-block rounded-xl rounded-tl-none border-2 border-[#111111] bg-white px-4 py-2 text-xs font-medium text-[#111111] shadow-brutal-xs">
                  {msg.message}
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Error / Auth Notice */}
      {authNotice && (
        <div className="border-t-2 border-[#111111] bg-[#FFE4E6] px-4 py-2 text-xs font-bold text-[#E11D48]">
          {authNotice}
        </div>
      )}

      {/* Input Box */}
      <form
        onSubmit={handleSendMessage}
        className="border-t-[2.5px] border-[#111111] bg-white p-4 flex items-center gap-3"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Kirim pesan ke mahasiswa lintas fakultas UPNVJT..."
          className="flex-1 rounded-xl border-2 border-[#111111] bg-[#FAF6EC] px-4 py-2.5 text-xs font-bold text-[#111111] placeholder:text-[#71717A] outline-none focus:bg-[#FEF9C3]"
        />

        <button
          type="submit"
          disabled={isSending || !inputText.trim()}
          className="btn-brutal inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF5D00] text-white hover:bg-[#E55300] disabled:opacity-50"
        >
          <Send className="h-4 w-4 stroke-[2.5]" />
        </button>
      </form>
    </div>
  );
}
