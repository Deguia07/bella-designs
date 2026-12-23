import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { KEYS, read, uid, write } from '../store/db';
import { useAuth } from '../store/auth';
import {
  ensureConvo, isAiOn, markReadCustomer, requestHuman, resetConvo, sendCustomerMessage, useConvo, useSettings,
} from '../store/chat';

// Customer-side chat. Messages are stored in this browser and appear live in the admin inbox.

const ChatContext = createContext(null);

const guestId = () => {
  let g = read(KEYS.guest, null);
  if (!g) g = write(KEYS.guest, uid('g-'));
  return g;
};

export function ChatProvider({ children }) {
  const { user } = useAuth();
  const settings = useSettings();
  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [attached, setAttached] = useState(null);
  const [draft, setDraft] = useState('');
  const [convoId, setConvoId] = useState(null);

  // (Re)attach to the visitor's conversation whenever the signed-in user changes.
  useEffect(() => {
    setConvoId(ensureConvo({ user, guestId: guestId() }));
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const convo = useConvo(convoId);
  const messages = convo?.messages || [];
  const aiActive = isAiOn(convo, settings);
  const unread = open ? 0 : convo?.unreadCustomer || 0;

  useEffect(() => {
    if (open && convo?.unreadCustomer) markReadCustomer(convo.id);
  }, [open, convo?.unreadCustomer, convo?.id]);

  const sendMessage = useCallback(
    (text, productOverride) => {
      if (!convoId || !text.trim()) return;
      const product = productOverride !== undefined ? productOverride : attached;
      sendCustomerMessage(convoId, text, product, setTyping);
      setAttached(null);
      setDraft('');
    },
    [attached, convoId],
  );

  const openChat = useCallback(({ product, draft: d } = {}) => {
    if (product) setAttached(product);
    if (d) setDraft(d);
    setOpen(true);
  }, []);

  const resetChat = useCallback(() => {
    if (!convoId) return;
    setTyping(false);
    setAttached(null);
    setDraft('');
    resetConvo(convoId);
  }, [convoId]);

  const talkToHuman = useCallback(() => convoId && requestHuman(convoId), [convoId]);

  const value = useMemo(
    () => ({
      open, setOpen, messages, typing, attached, setAttached, draft, setDraft, sendMessage, openChat, resetChat,
      aiActive, talkToHuman, unread, settings, needsHuman: !!convo?.needsHuman,
    }),
    [open, messages, typing, attached, draft, sendMessage, openChat, resetChat, aiActive, talkToHuman, unread, settings, convo?.needsHuman],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export const useChat = () => useContext(ChatContext);
