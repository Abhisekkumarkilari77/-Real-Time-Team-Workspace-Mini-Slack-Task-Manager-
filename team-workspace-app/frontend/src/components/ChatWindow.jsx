import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import {
  PaperAirplaneIcon,
  PaperClipIcon,
  ChatBubbleLeftEllipsisIcon,
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../store/authStore';
import { useWorkspaceStore } from '../store/workspaceStore';

const ChatWindow = () => {
  const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5002';
  const { user } = useAuthStore();
  const { activeChannel, messages, addMessage, sendMessage } = useWorkspaceStore();
  const socketRef = useRef(null);
  const fileInputRef = useRef(null);
  const bottomRef = useRef(null);
  const [draft, setDraft] = useState('');
  const [files, setFiles] = useState([]);

  useEffect(() => {
    if (!activeChannel) return undefined;

    const socket = io(socketUrl, {
      auth: { token: localStorage.getItem('token') },
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('join_channel', { channelId: activeChannel._id });
    });

    socket.on('receive_message', (message) => {
      const channelId =
        typeof message.channel === 'string' ? message.channel : message.channel?._id;
      if (channelId === activeChannel._id) {
        addMessage(message);
      }
    });

    return () => {
      socket.emit('leave_channel', { channelId: activeChannel._id });
      socket.disconnect();
    };
  }, [activeChannel, addMessage, socketUrl]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!draft.trim() && files.length === 0) return;

    const sent = await sendMessage({
      content: draft.trim(),
      files,
    });

    if (sent) {
      setDraft('');
      setFiles([]);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  if (!activeChannel) {
    return (
      <div className="flex h-full min-h-[500px] items-center justify-center bg-[linear-gradient(180deg,#fffdf8_0%,#f6efe2_100%)]">
        <div className="rounded-[2rem] border border-dashed border-stone-300 bg-white/70 px-10 py-14 text-center shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-50 text-amber-700">
            <ChatBubbleLeftEllipsisIcon className="h-10 w-10" />
          </div>
          <h3 className="mt-6 text-2xl font-semibold text-stone-900">Select a channel</h3>
          <p className="mt-2 max-w-sm text-sm leading-6 text-stone-600">
            Choose a channel from the left and start chatting. Message history is stored in MongoDB and updates in real time.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-[600px] flex-col bg-[linear-gradient(180deg,#fffdf8_0%,#f6efe2_100%)]">
      <div className="border-b border-stone-200 px-8 py-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-stone-500">Live chat</p>
            <h3 className="mt-2 text-2xl font-semibold text-stone-900"># {activeChannel.name}</h3>
          </div>
          <div className="rounded-full bg-white px-4 py-2 text-sm font-medium text-stone-700 shadow-sm">
            {activeChannel.members?.length || 1} participants
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto px-8 py-6">
        {messages.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-stone-300 bg-white/70 p-8 text-sm text-stone-500">
            No messages yet. Send the first update in this channel.
          </div>
        ) : null}

        {messages.map((message) => {
          const isMe = message.sender?._id === user?._id;

          return (
            <div
              key={message._id}
              className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-2xl ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                <div className="mb-1 flex items-center gap-2 px-2 text-xs text-stone-500">
                  <span className="font-semibold text-stone-700">
                    {isMe ? 'You' : message.sender?.name || 'User'}
                  </span>
                  <span>{new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div
                  className={`rounded-[1.6rem] px-5 py-4 shadow-sm ${
                    isMe
                      ? 'bg-stone-900 text-white'
                      : 'border border-stone-200 bg-white text-stone-800'
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words text-sm leading-6">{message.content}</p>
                  {message.attachments?.length ? (
                    <div className="mt-3 space-y-2">
                      {message.attachments.map((file) => (
                        <a
                          key={file._id || file.url}
                          href={`http://localhost:5002${file.url}`}
                          target="_blank"
                          rel="noreferrer"
                          className={`block rounded-2xl px-3 py-2 text-xs font-medium ${
                            isMe ? 'bg-white/10 text-white' : 'bg-stone-100 text-stone-700'
                          }`}
                        >
                          {file.filename}
                        </a>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-stone-200 bg-white/80 px-8 py-5 backdrop-blur">
        {files.length > 0 ? (
          <div className="mb-3 flex flex-wrap gap-2">
            {files.map((file) => (
              <span
                key={`${file.name}-${file.size}`}
                className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800"
              >
                {file.name}
              </span>
            ))}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="flex items-end gap-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex h-12 w-12 items-center justify-center rounded-2xl border border-stone-200 bg-stone-50 text-stone-600 transition hover:border-amber-300 hover:text-amber-700"
          >
            <PaperClipIcon className="h-5 w-5" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => setFiles(Array.from(e.target.files || []))}
          />
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Message #${activeChannel.name}`}
            rows="1"
            className="max-h-36 min-h-[52px] flex-1 resize-none rounded-[1.6rem] border border-stone-200 bg-white px-5 py-3 text-sm text-stone-800 outline-none focus:border-amber-400"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
          />
          <button
            type="submit"
            className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500 text-white transition hover:bg-amber-600"
          >
            <PaperAirplaneIcon className="h-5 w-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatWindow;
