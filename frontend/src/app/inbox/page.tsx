'use client';

import { useEffect, useMemo, useState, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { apiClient } from '@/lib/api-client';
import { useAuthStore, useUIStore } from '@/lib/store';
import { Send, MessageSquare, User, ArrowLeft, AlertCircle, Loader2 } from 'lucide-react';
import { AnimatePresence, m } from 'framer-motion';
import { MotionEmptyState } from '@/components/ui/motion';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface Message {
  id?: number;
  content: string;
  direction: 'inbound' | 'outbound';
  contact?: { name?: string; phone: string };
  createdAt?: string;
  to?: string;
  from?: string;
}

export default function InboxPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [to, setTo] = useState('');
  const [message, setMessage] = useState('');
  const [activeThread, setActiveThread] = useState<string>('');
  const [isSending, setIsSending] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [mobileThreadOpen, setMobileThreadOpen] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const addToast = useUIStore((state) => state.addToast);

  const threads = useMemo(() => {
    const grouped = new Map<string, Message[]>();
    for (const item of messages) {
      const key = item.contact?.phone || item.to || item.from || 'unknown';
      const existing = grouped.get(key) || [];
      existing.push(item);
      grouped.set(key, existing);
    }

    return Array.from(grouped.entries()).map(([phone, items]) => ({
      phone,
      name: items[items.length - 1]?.contact?.name || phone,
      preview: items[items.length - 1]?.content || '',
      messages: items,
    }));
  }, [messages]);

  const activeMessages = useMemo(() => {
    if (!activeThread && threads.length > 0) {
      return threads[0].messages;
    }

    return threads.find((thread) => thread.phone === activeThread)?.messages || [];
  }, [activeThread, threads]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const fetchMessages = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const res = await apiClient.get<Message[]>('/inbox/messages');
      const initialMessages = res.data ?? [];
      setMessages(initialMessages);
      const firstThread = initialMessages[0]?.contact?.phone || initialMessages[0]?.to || initialMessages[0]?.from || '';
      setActiveThread(firstThread);
      setTo(firstThread);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load inbox messages';
      setLoadError(message);
      addToast('error', message);
    } finally {
      setIsLoading(false);
    }
  }, [addToast]);

  // Load existing messages
  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  // Connect socket
  useEffect(() => {
    if (!user?.organizationId) return;

    const socket = io(API_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      socket.emit('join-org', user.organizationId);
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    socket.on('new-message', (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
      const phone = msg.contact?.phone || msg.to || msg.from || '';
      if (phone) {
        setActiveThread((current) => current || phone);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [user?.organizationId, token]);

  // Auto-scroll when messages change
  useEffect(() => {
    scrollToBottom();
  }, [activeThread, activeMessages.length, scrollToBottom]);

  const handleSend = async () => {
    const recipient = (to || activeThread).trim();

    if (!recipient || !message.trim() || isSending) return;

    setIsSending(true);
    try {
      const response = await apiClient.post<Message>('/whatsapp/send', {
        to: recipient,
        message: message.trim(),
      });

      if (!isConnected && response.data) {
        setMessages((prev) => [...prev, response.data!]);
      }

      setActiveThread(recipient);
      setTo(recipient);
      setMessage('');
    } catch {
      addToast('error', 'Failed to send message');
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex h-full min-h-screen flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b bg-white px-4 py-4 md:px-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inbox</h1>
          <p className="text-sm text-gray-500">Real-time WhatsApp messages</p>
        </div>
        <div className="flex items-center gap-2">
          <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-gray-400'}`} />
          <span className="text-xs text-gray-500">{isConnected ? 'Connected' : 'Disconnected'}</span>
        </div>
      </div>

      {/* Messages area */}
      <div className="grid flex-1 gap-0 overflow-hidden lg:grid-cols-[320px_1fr]">
        <div className={`border-r bg-white px-4 py-4 ${mobileThreadOpen ? 'hidden lg:block' : 'block'}`}>
          <div className="mb-4 text-sm font-semibold text-gray-700">Conversations</div>
          <div className="max-h-[calc(100vh-12rem)] space-y-2 overflow-y-auto">
            {threads.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gray-200 px-4 py-6 text-sm text-gray-400">
                No active conversations yet.
              </div>
            ) : (
              threads.map((thread) => (
                <button
                  key={thread.phone}
                  onClick={() => {
                    setActiveThread(thread.phone);
                    setTo(thread.phone);
                    setMobileThreadOpen(true);
                  }}
                  className={`w-full rounded-2xl px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 ${activeThread === thread.phone || (!activeThread && threads[0].phone === thread.phone) ? 'bg-emerald-50 text-emerald-950' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'}`}
                >
                  <div className="truncate text-sm font-medium">{thread.name}</div>
                  <div className="truncate text-xs text-gray-400">{thread.preview}</div>
                </button>
              ))
            )}
          </div>
        </div>

        <div className={`flex flex-col overflow-hidden bg-gray-50 ${mobileThreadOpen ? 'flex' : 'hidden lg:flex'}`}>
          <div className="border-b bg-white px-4 py-3 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileThreadOpen(false)}
              className="inline-flex items-center gap-2 text-sm font-medium text-gray-600"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to conversations
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-6 space-y-3 md:px-8">
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className={`flex ${i % 2 === 0 ? 'justify-start' : 'justify-end'}`}>
                <Skeleton className={`h-12 rounded-2xl ${i % 2 === 0 ? 'w-48' : 'w-64'}`} />
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div className="flex h-full items-center justify-center">
            <div className="max-w-md rounded-2xl border border-red-100 bg-red-50 p-5 text-red-700">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                <div>
                  <h3 className="font-semibold">Unable to load messages</h3>
                  <p className="mt-1 text-sm text-red-600">{loadError}</p>
                  <Button variant="outline" className="mt-3" onClick={fetchMessages}>Retry</Button>
                </div>
              </div>
            </div>
          </div>
        ) : activeMessages.length === 0 ? (
          <MotionEmptyState>
            <div className="flex h-full flex-col items-center justify-center py-24 text-center">
              <MessageSquare className="mb-4 h-16 w-16 text-gray-300" />
              <h3 className="text-xl font-semibold text-gray-700">No messages yet</h3>
              <p className="mt-2 max-w-sm text-gray-400">
                Start a new conversation below and your inbox will update in real time.
              </p>
            </div>
          </MotionEmptyState>
        ) : (
          <AnimatePresence initial={false}>
            {activeMessages.map((msg, index) => {
              const isOutbound = msg.direction === 'outbound';
              return (
                <m.div
                  key={`${msg.id ?? index}-${msg.createdAt ?? ''}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  className={`flex ${isOutbound ? 'justify-end' : 'justify-start'}`}
                >
                  <div className="max-w-xs md:max-w-md">
                    {!isOutbound && (
                      <div className="mb-1 ml-1 flex items-center gap-1">
                        <User className="h-3 w-3 text-gray-400" />
                        <span className="text-xs text-gray-400">
                          {msg.contact?.name || msg.contact?.phone || msg.from || 'Unknown'}
                        </span>
                      </div>
                    )}
                    <div
                      className={`rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                        isOutbound
                          ? 'rounded-tr-sm bg-green-600 text-white'
                          : 'rounded-tl-sm border border-gray-100 bg-white text-gray-800'
                      }`}
                    >
                      {msg.content}
                    </div>
                    {msg.createdAt && (
                      <p className={`mt-1 text-xs text-gray-400 ${isOutbound ? 'mr-1 text-right' : 'ml-1'}`}>
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    )}
                  </div>
                </m.div>
              );
            })}
          </AnimatePresence>
        )}
        <div ref={messagesEndRef} />
          </div>

          {/* Send message bar */}
          <div className="border-t bg-white px-4 py-4 md:px-8">
            <div className="flex gap-3">
          <Input
            placeholder="Recipient phone (e.g. +91XXXXXXXXXX)"
            value={to || activeThread}
            onChange={(e) => setTo(e.target.value)}
            className="w-40 shrink-0 md:w-48"
            aria-label="Recipient phone number"
          />
          <Input
            placeholder="Type a message... (Enter to send)"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1"
            aria-label="Message input"
          />
          <Button
            onClick={handleSend}
            disabled={isSending || !(to || activeThread).trim() || !message.trim()}
            className="bg-green-600 hover:bg-green-700 gap-2 shrink-0"
          >
            {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {isSending ? 'Sending...' : 'Send'}
          </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}