import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, Plus, MessageCircle, Users, Clock, Send, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import * as api from '@/lib/api';

interface Conversation {
  id: number;
  name: string;
  is_group: boolean;
  last_message: string;
  last_sender: string;
  last_message_at: string;
  unread_count: number;
  is_online: boolean;
  member_count: number;
}

interface Message {
  id: number;
  content: string;
  sender_id: number;
  sender_name: string;
  sent_at: string;
}

export function ChatScreen() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTab, setSelectedTab] = useState<'all' | 'groups'>('all');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  // Chat view state
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [loadingMessages, setLoadingMessages] = useState(false);

  // Fetch conversations from API
  useEffect(() => {
    async function fetchConversations() {
      try {
        const data = await api.getConversations();
        setConversations(data);
      } catch (err) {
        console.error('Failed to load conversations:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchConversations();
  }, []);

  // Load messages when a conversation is selected
  const openConversation = async (conv: Conversation) => {
    setActiveConversation(conv);
    setLoadingMessages(true);
    try {
      const data = await api.getMessages(conv.id);
      setMessages(data);
    } catch (err) {
      console.error('Failed to load messages:', err);
    } finally {
      setLoadingMessages(false);
    }
  };

  // Send a message
  const handleSendMessage = async () => {
    if (!messageInput.trim() || !activeConversation) return;

    const content = messageInput.trim();
    setMessageInput('');

    try {
      const newMsg = await api.sendMessage(activeConversation.id, content);
      setMessages(prev => [...prev, {
        ...newMsg,
        sender_name: user?.name || 'You',
      }]);
    } catch (err) {
      console.error('Failed to send message:', err);
      setMessageInput(content); // Restore on error
    }
  };

  // Format timestamp
  const formatTime = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return 'now';
    if (diffMin < 60) return `${diffMin} min`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr} hr`;
    const diffDays = Math.floor(diffHr / 24);
    return `${diffDays}d`;
  };

  const formatMessageTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Filter conversations
  const filteredChats = conversations.filter(chat => {
    const matchesSearch = chat.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         chat.last_message?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = selectedTab === 'all' || (selectedTab === 'groups' && chat.is_group);
    return matchesSearch && matchesTab;
  });

  // ─── Chat Detail View ─────────────────────────────────────
  if (activeConversation) {
    return (
      <div className="flex flex-col h-full bg-background">
        {/* Chat Header */}
        <div className="p-4 bg-gradient-subtle border-b border-border flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => setActiveConversation(null)}>
            <ArrowLeft size={20} />
          </Button>
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center">
              {activeConversation.is_group ? (
                <Users className="w-5 h-5 text-primary-foreground" />
              ) : (
                <span className="text-primary-foreground font-bold">
                  {activeConversation.name?.charAt(0) || '?'}
                </span>
              )}
            </div>
            {!activeConversation.is_group && activeConversation.is_online && (
              <div className="absolute -bottom-0 -right-0 w-3 h-3 bg-success rounded-full border-2 border-background" />
            )}
          </div>
          <div>
            <h2 className="font-semibold text-foreground">{activeConversation.name}</h2>
            <p className="text-xs text-muted-foreground">
              {activeConversation.is_group ? `${activeConversation.member_count} members` : (activeConversation.is_online ? 'Online' : 'Offline')}
            </p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loadingMessages ? (
            <div className="flex items-center justify-center h-full">
              <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              No messages yet. Say hello! 👋
            </div>
          ) : (
            messages.map((msg) => {
              const isMe = msg.sender_id === user?.id;
              return (
                <div key={msg.id} className={cn("flex gap-2", isMe ? "justify-end" : "justify-start")}>
                  {!isMe && (
                    <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center flex-shrink-0">
                      <span className="text-primary-foreground text-xs font-bold">{msg.sender_name?.charAt(0)}</span>
                    </div>
                  )}
                  <div className={cn(
                    "max-w-[75%] rounded-2xl p-3",
                    isMe
                      ? "bg-gradient-primary text-primary-foreground"
                      : "bg-card border border-border"
                  )}>
                    {!isMe && activeConversation.is_group && (
                      <p className="text-xs font-semibold mb-1 opacity-75">{msg.sender_name}</p>
                    )}
                    <p className="text-sm">{msg.content}</p>
                    <p className={cn("text-xs mt-1 opacity-60", isMe ? "text-right" : "")}>
                      {formatMessageTime(msg.sent_at)}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Message Input */}
        <div className="p-4 bg-card border-t border-border">
          <div className="flex gap-2">
            <Input
              placeholder="Type a message..."
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              className="flex-1 bg-background border-border"
            />
            <Button
              onClick={handleSendMessage}
              disabled={!messageInput.trim()}
              size="icon"
            >
              <Send size={18} />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ─── Conversations List View ───────────────────────────────
  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="p-6 bg-gradient-subtle border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Messages</h1>
            <p className="text-muted-foreground">
              {conversations.reduce((acc, chat) => acc + (chat.unread_count || 0), 0)} unread messages
            </p>
          </div>
          <Button variant="floating" size="icon">
            <Plus size={20} />
          </Button>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={18} />
          <Input
            placeholder="Search messages..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-card border-border"
          />
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          <Button
            variant={selectedTab === 'all' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setSelectedTab('all')}
            className="flex-1"
          >
            <MessageCircle size={16} className="mr-2" />
            All Chats
          </Button>
          <Button
            variant={selectedTab === 'groups' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setSelectedTab('groups')}
            className="flex-1"
          >
            <Users size={16} className="mr-2" />
            Groups
          </Button>
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
          </div>
        ) : filteredChats.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <MessageCircle className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-foreground mb-1">No messages</h3>
              <p className="text-muted-foreground">Start a conversation with your study partners!</p>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filteredChats.map((chat) => (
              <button
                key={chat.id}
                className="w-full p-4 hover:bg-secondary transition-colors text-left"
                onClick={() => openConversation(chat)}
              >
              <div className="flex items-center gap-3">
                {/* Avatar */}
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center">
                    {chat.is_group ? (
                      <Users className="w-6 h-6 text-primary-foreground" />
                    ) : (
                      <span className="text-primary-foreground font-bold">
                        {chat.name?.charAt(0) || '?'}
                      </span>
                    )}
                  </div>
                  {!chat.is_group && chat.is_online && (
                    <div className="absolute -bottom-0 -right-0 w-4 h-4 bg-success rounded-full border-2 border-background" />
                  )}
                </div>

                {/* Chat Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-foreground truncate">
                        {chat.name}
                      </h3>
                      {chat.is_group && chat.member_count > 0 && (
                        <Badge variant="secondary" className="text-xs">
                          {chat.member_count}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {formatTime(chat.last_message_at)}
                      </span>
                      {chat.unread_count > 0 && (
                        <Badge className="bg-primary text-primary-foreground min-w-[20px] h-5 text-xs">
                          {chat.unread_count > 99 ? '99+' : chat.unread_count}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <p className={cn(
                    "text-sm truncate",
                    chat.unread_count > 0 ? "text-foreground font-medium" : "text-muted-foreground"
                  )}>
                    {chat.is_group && chat.last_sender ? `${chat.last_sender}: ` : ''}
                    {chat.last_message || 'No messages yet'}
                  </p>
                </div>
              </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="p-4 bg-card border-t border-border">
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1">
            <Users className="w-4 h-4 mr-2" />
            Create Group
          </Button>
          <Button variant="outline" className="flex-1">
            <Clock className="w-4 h-4 mr-2" />
            Study Session
          </Button>
        </div>
      </div>
    </div>
  );
}