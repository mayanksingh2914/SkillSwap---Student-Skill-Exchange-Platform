import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { io } from 'socket.io-client';
import { Send, ArrowLeft } from 'lucide-react';
import './Chat.css';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const getPhotoUrl = (photo) => {
  if (!photo) return null;
  if (photo.startsWith('http')) return photo;
  return `${API_URL}${photo}`;
};

export default function Chat() {
  const { userId } = useParams();
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [activeUser, setActiveUser] = useState(null);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const getRoomId = useCallback((id1, id2) => [id1, id2].sort().join('_'), []);

  // Connect socket once on mount
  useEffect(() => {
    const s = io(SOCKET_URL, { transports: ['websocket', 'polling'] });
    setSocket(s);
    s.emit('user_online', user._id);
    return () => s.disconnect();
  }, [user._id]);

  // Join room & listen for messages when activeUser changes
  useEffect(() => {
    if (!socket || !activeUser) return;
    const roomId = getRoomId(user._id, activeUser._id);
    socket.emit('join_room', roomId);

    const handleMessage = (data) => {
      setMessages(prev => [...prev, data]);
    };

    const handleTypingEvent = (data) => {
      if (data.userId !== user._id) {
        setIsTyping(true);
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => setIsTyping(false), 2000);
      }
    };

    socket.on('receive_message', handleMessage);
    socket.on('user_typing', handleTypingEvent);

    return () => {
      socket.off('receive_message', handleMessage);
      socket.off('user_typing', handleTypingEvent);
    };
  }, [socket, activeUser, user._id, getRoomId]);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load conversation when URL userId changes
  const loadUser = useCallback(async (uid) => {
    setLoading(true);
    setMessages([]);
    try {
      const { data } = await axios.get(`/api/users/${uid}`);
      setActiveUser(data.user);
      const msgsRes = await axios.get(`/api/messages/${uid}`);
      setMessages(msgsRes.data);
    } catch (err) {
      console.error('Failed to load conversation:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (userId) loadUser(userId);
  }, [userId, loadUser]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || !activeUser) return;

    const roomId = getRoomId(user._id, activeUser._id);
    const content = input.trim();
    const msgData = {
      roomId,
      sender: { _id: user._id, name: user.name, profilePhoto: user.profilePhoto },
      receiver: activeUser._id,
      content,
      createdAt: new Date(),
    };

    setMessages(prev => [...prev, msgData]);
    setInput('');
    socket?.emit('send_message', msgData);

    try {
      await axios.post('/api/messages', { receiverId: activeUser._id, content });
    } catch (err) {
      console.error('Failed to save message:', err);
    }
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    if (!socket || !activeUser) return;
    const roomId = getRoomId(user._id, activeUser._id);
    socket.emit('typing', { roomId, userId: user._id });
  };

  const getInitials = (name) =>
    name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

  return (
    <div className="chat-layout">
      {/* Sidebar */}
      <div className="chat-sidebar">
        <div className="chat-sidebar-header">
          <h2>Messages</h2>
        </div>
        <div className="chat-sidebar-empty">
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', padding: '16px' }}>
            Visit a student's profile and click "Message" to start a conversation.
          </p>
          <Link to="/marketplace" className="btn btn-primary btn-sm" style={{ margin: '0 16px' }}>
            Browse Students
          </Link>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="chat-main">
        {!activeUser ? (
          <div className="chat-empty">
            <div className="chat-empty-icon">💬</div>
            <h3>No conversation selected</h3>
            <p>Find a student and start exchanging!</p>
            <Link to="/marketplace" className="btn btn-primary" style={{ marginTop: 16 }}>
              Find Students
            </Link>
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="chat-header">
              <Link to="/marketplace" className="btn btn-ghost btn-sm">
                <ArrowLeft size={14} />
              </Link>
              <div className="avatar avatar-sm">
                {activeUser.profilePhoto ? (
                  <img
                    src={getPhotoUrl(activeUser.profilePhoto)}
                    alt={activeUser.name}
                    className="avatar avatar-sm"
                    onError={e => { e.target.style.display = 'none'; }}
                  />
                ) : (
                  getInitials(activeUser.name)
                )}
              </div>
              <div className="chat-header-info">
                <div className="chat-partner-name">{activeUser.name}</div>
                {isTyping ? (
                  <div className="typing-indicator">typing...</div>
                ) : (
                  <div className="chat-partner-uni">{activeUser.university || 'Student'}</div>
                )}
              </div>
              <Link
                to={`/profile/${activeUser._id}`}
                className="btn btn-secondary btn-sm"
                style={{ marginLeft: 'auto' }}
              >
                View Profile
              </Link>
            </div>

            {/* Messages List */}
            <div className="messages-area">
              {loading ? (
                <div style={{ textAlign: 'center', padding: '40px' }}>
                  <div className="spinner" style={{ margin: '0 auto' }}></div>
                </div>
              ) : messages.length === 0 ? (
                <div className="messages-empty">
                  <p>No messages yet. Say hello! 👋</p>
                </div>
              ) : (
                messages.map((msg, i) => {
                  const senderId = msg.sender?._id || msg.sender;
                  const isMine =
                    senderId === user._id ||
                    senderId?.toString() === user._id?.toString();
                  const prevSenderId =
                    i > 0
                      ? messages[i - 1].sender?._id || messages[i - 1].sender
                      : null;
                  const showAvatar = !isMine && senderId !== prevSenderId;

                  return (
                    <div key={i} className={`message-wrap ${isMine ? 'mine' : 'theirs'}`}>
                      {!isMine && (
                        <div
                          className="avatar avatar-sm msg-avatar"
                          style={{ visibility: showAvatar ? 'visible' : 'hidden' }}
                        >
                          {activeUser.profilePhoto ? (
                            <img
                              src={getPhotoUrl(activeUser.profilePhoto)}
                              alt={activeUser.name}
                              className="avatar avatar-sm"
                              onError={e => { e.target.style.display = 'none'; }}
                            />
                          ) : (
                            getInitials(activeUser.name)
                          )}
                        </div>
                      )}
                      <div className={`message-bubble ${isMine ? 'mine' : 'theirs'}`}>
                        {msg.content}
                        <span className="message-time">
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <form className="message-input-area" onSubmit={sendMessage}>
              <input
                type="text"
                className="message-input"
                placeholder={`Message ${activeUser.name}...`}
                value={input}
                onChange={handleInputChange}
              />
              <button type="submit" className="send-btn" disabled={!input.trim()}>
                <Send size={18} />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}