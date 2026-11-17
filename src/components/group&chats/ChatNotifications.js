import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { connectChatSocket, releaseChatSocket, getCurrentUser, chatApi, nameOf } from "./ChatApi";

const MAX_NOTICES = 4;
const NOTICE_DURATION = 7000;
const PREF_KEY = "pms_chat_desktop_alerts";

export default function ChatNotifications() {
  const [notices, setNotices] = useState([]);
  const [enabled, setEnabled] = useState(() => localStorage.getItem(PREF_KEY) === "true");
  const [permission, setPermission] = useState(() =>
    typeof Notification === "undefined" ? "unsupported" : Notification.permission
  );
  const [showPrompt, setShowPrompt] = useState(() =>
    localStorage.getItem(PREF_KEY) !== "true" &&
    typeof Notification !== "undefined" && Notification.permission === "default"
  );
  const seen = useRef(new Set());
  const timers = useRef(new Map());
  const audioRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const me = getCurrentUser();
  const myId = String(me?.id || "");
  const locationRef = useRef(location.pathname);
  const enabledRef = useRef(enabled);
  locationRef.current = location.pathname;
  enabledRef.current = enabled;

  const playSound = useCallback(() => {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioRef.current) audioRef.current = new AudioContextClass();
      const ctx = audioRef.current;
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      if (ctx.state !== "running") return;
      const start = ctx.currentTime;
      [784, 1046].forEach((frequency, index) => {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        const begin = start + index * 0.14;
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, begin);
        gain.gain.exponentialRampToValueAtTime(0.11, begin + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, begin + 0.22);
        oscillator.connect(gain);
        gain.connect(ctx.destination);
        oscillator.start(begin);
        oscillator.stop(begin + 0.23);
      });
    } catch (error) {
      console.debug("Chat notification audio unavailable:", error);
    }
  }, []);

  const enableDesktopAlerts = async () => {
    // Must be called from a user click to satisfy browser notification and audio policies.
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        if (!audioRef.current) audioRef.current = new AudioContextClass();
        await audioRef.current.resume();
      }
      if (typeof Notification === "undefined") {
        setPermission("unsupported");
        setShowPrompt(false);
        return;
      }
      const result = await Notification.requestPermission();
      setPermission(result);
      const allowed = result === "granted";
      setEnabled(allowed);
      localStorage.setItem(PREF_KEY, String(allowed));
      setShowPrompt(false);
      if (allowed) playSound();
    } catch (error) {
      console.warn("Unable to enable desktop chat alerts:", error);
    }
  };

  useEffect(() => {
    const socket = connectChatSocket();
    const activeTimers = timers.current;
    const onMessage = (msg) => {
      if (!msg || !msg.chat || !msg._id) return;
      if (String(msg.sender?._id || msg.sender) === myId) return;
      const id = String(msg._id);
      if (seen.current.has(id)) return;
      seen.current.add(id);
      if (seen.current.size > 500) seen.current.clear();

      const isChatVisible = locationRef.current === "/chat" && !document.hidden;
      if (isChatVisible) return;
      const sender = nameOf(msg.senderInfo || msg.senderDetails || (typeof msg.sender === "object" ? msg.sender : null));
      const content = typeof msg.content === "string" ? msg.content : "New attachment or message";
      const chatId = String(msg.chat);
      const notice = { id, chatId, sender, content, createdAt: msg.createdAt, groupName: "" };

      // In-app toast remains available even when desktop permission is denied.
      setNotices((old) => [...old.filter((n) => n.id !== id), notice].slice(-MAX_NOTICES));
      playSound();

      // OS/browser notification appears outside the Admin Panel when permission is granted.
      if (enabledRef.current && typeof Notification !== "undefined" && Notification.permission === "granted") {
        try {
          const desktopNotice = new Notification(`New message from ${sender}`, {
            body: content.slice(0, 160),
            icon: `${window.location.origin}/notify.png`,
            tag: `pms-chat-${id}`,
          });
          desktopNotice.onclick = () => {
            window.focus();
            navigate("/chat", { state: { chatId } });
            desktopNotice.close();
          };
          setTimeout(() => desktopNotice.close(), 10000);
        } catch (error) {
          console.debug("Desktop notification unavailable:", error);
        }
      }

      chatApi.getChat(chatId).then((response) => {
        const chat = response?.data;
        if (!chat) return;
        setNotices((old) => old.map((n) => n.id === id ? {
          ...n,
          groupName: chat.type === "group" ? (chat.title || chat.name || "Group") : "",
          sender: sender === "User" && chat.otherUser ? nameOf(chat.otherUser) : sender
        } : n));
      }).catch(() => {});
      activeTimers.set(id, setTimeout(() => {
        setNotices((old) => old.filter((n) => n.id !== id));
        activeTimers.delete(id);
      }, NOTICE_DURATION));
    };
    socket.on("chat:message", onMessage);
    return () => {
      socket.off("chat:message", onMessage);
      activeTimers.forEach(clearTimeout);
      activeTimers.clear();
      releaseChatSocket();
    };
  }, [myId, navigate, playSound]);

  useEffect(() => () => {
    if (audioRef.current) audioRef.current.close().catch(() => {});
  }, []);

  const dismiss = (id) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setNotices((old) => old.filter((n) => n.id !== id));
  };

  return <>
    {showPrompt && <div className="fixed top-20 right-3 left-3 sm:left-auto sm:right-5 z-[110] max-w-sm rounded-xl border border-teal-200 bg-white p-4 shadow-xl">
      <p className="text-sm font-semibold text-slate-900">Enable browser chat alerts?</p>
      <p className="mt-1 text-xs text-slate-600">Get a desktop popup and sound for new messages, even while viewing another tab.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={enableDesktopAlerts} className="rounded-lg bg-teal-700 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-800">Enable notifications & sound</button>
        <button type="button" onClick={() => setShowPrompt(false)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-700">Not now</button>
      </div>
    </div>}
    {!showPrompt && !enabled && permission !== "unsupported" && <button type="button" onClick={enableDesktopAlerts} className="fixed bottom-3 left-3 z-[105] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-lg hover:bg-slate-50">🔔 Enable chat alerts</button>}
    {/* <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-3 left-3 sm:left-auto sm:right-5 z-[100] flex flex-col gap-2 sm:w-96 max-w-full">
      {notices.map((notice) => <div key={notice.id} className="pointer-events-auto flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-xl transition-all duration-300">
        <button type="button" className="flex min-w-0 flex-1 items-start gap-3 text-left" onClick={() => { dismiss(notice.id); navigate("/chat", { state: { chatId: notice.chatId } }); }}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-100 font-semibold text-teal-800">{notice.sender.charAt(0).toUpperCase()}</div>
          <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-900">{notice.groupName ? `${notice.groupName} · ${notice.sender}` : notice.sender}</span><span className="block break-words text-sm text-slate-600 line-clamp-2">{notice.content}</span><span className="block text-xs text-slate-400">{notice.createdAt ? new Date(notice.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Just now"}</span></span>
        </button>
        <button type="button" aria-label="Dismiss chat notification" onClick={() => dismiss(notice.id)} className="shrink-0 rounded p-1 text-slate-500 hover:bg-slate-100">✕</button>
      </div>)}
    </div> */}
  </>;
}
