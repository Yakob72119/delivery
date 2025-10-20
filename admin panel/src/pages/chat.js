"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import axios from "axios"
import { useNavigate } from "react-router-dom"
import {
  FaArrowLeft,
  FaPaperPlane,
  FaSearch,
  FaTimes,
  FaSmile,
  FaPaperclip,
  FaImage,
  FaFile,
  FaDownload,
  FaCheck,
  FaCheckDouble,
  FaCircle,
} from "react-icons/fa"
import { BsThreeDotsVertical } from "react-icons/bs"
import EmojiPicker from "emoji-picker-react"

// Utility function to get the token from localStorage
export const getTokenFromLocalStorage = () => {
  return localStorage.getItem("adminToken")
}

const POLL_INTERVAL = 3500 // ms
const TYPING_TIMEOUT = 3000 // ms

const Chat = () => {
  const [users, setUsers] = useState([])
  const [filteredUsers, setFilteredUsers] = useState([])
  const [selectedUser, setSelectedUser] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState("")
  const [adminId, setAdminId] = useState(null)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")
  const [userStatus, setUserStatus] = useState({})
  const [searchQuery, setSearchQuery] = useState("")
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [showAttachments, setShowAttachments] = useState(false)
  const [typingUsers, setTypingUsers] = useState(new Set())
  const [messageSearch, setMessageSearch] = useState("")
  const [showMessageSearch, setShowMessageSearch] = useState(false)
  const [unreadCounts, setUnreadCounts] = useState({})
  const [lastSeen, setLastSeen] = useState({})
  const [messageStatus, setMessageStatus] = useState({})
  const [isOnline, setIsOnline] = useState(navigator.onLine)

  const navigate = useNavigate()
  const messagesEndRef = useRef(null)
  const pollingIntervalRef = useRef(null)
  const fileInputRef = useRef(null)
  const imageInputRef = useRef(null)
  const typingTimeoutRef = useRef(null)
  const messageInputRef = useRef(null)

  // Enhanced authentication with better error handling
  useEffect(() => {
    const token = getTokenFromLocalStorage()
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`
      try {
        const decodedToken = JSON.parse(atob(token.split(".")[1]))
        setAdminId(decodedToken.id)
      } catch (error) {
        console.error("Token decode error:", error)
        navigate("/login")
      }
    } else {
      navigate("/login")
    }
  }, [navigate])

  // Online/offline detection
  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)

    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  // Enhanced user fetching with better error handling
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const [deliveryResponse, shoppersResponse] = await Promise.all([
          axios.get("https://backend.yeniesuq.com/api/deliveryboy/"),
          axios.get("https://backend.yeniesuq.com/api/shoppers/"),
        ])

        const deliveryBoys = deliveryResponse.data.deliveryBoys.map((user) => ({
          id: user.id,
          name: user.full_name,
          email: user.email,
          role: "delivery",
          avatar: user.avatar || null,
          lastMessage: "",
          lastMessageTime: null,
        }))

        const shoppers = shoppersResponse.data.shoppers.map((user) => ({
          id: user.id,
          name: user.full_name,
          email: user.email,
          role: "shopper",
          avatar: user.avatar || null,
          lastMessage: "",
          lastMessageTime: null,
        }))

        const allUsers = [...deliveryBoys, ...shoppers]
        setUsers(allUsers)
        setFilteredUsers(allUsers)

        // Enhanced status simulation with more realistic data
        const status = {}
        const lastSeenData = {}
        const unreadData = {}

        allUsers.forEach((user) => {
          const isOnline = Math.random() > 0.3
          status[user.id] = isOnline ? "online" : "offline"
          if (!isOnline) {
            const minutesAgo = Math.floor(Math.random() * 120) + 1
            lastSeenData[user.id] = new Date(Date.now() - minutesAgo * 60000)
          }
          unreadData[user.id] = Math.floor(Math.random() * 5)
        })

        setUserStatus(status)
        setLastSeen(lastSeenData)
        setUnreadCounts(unreadData)
      } catch (error) {
        setError("Failed to fetch users. Please check your connection.")
        console.error("Fetch users error:", error)
      }
    }

    fetchUsers()
  }, [])

  // Enhanced search functionality
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredUsers(users)
    } else {
      const filtered = users.filter(
        (user) =>
          user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.email.toLowerCase().includes(searchQuery.toLowerCase()),
      )
      setFilteredUsers(filtered)
    }
  }, [searchQuery, users])

  // Enhanced chat history fetching
  const fetchChatHistory = useCallback(async () => {
    if (selectedUser && adminId) {
      try {
        const response = await axios.get(
          `https://backend.yeniesuq.com/api/chat/history/${adminId}/admin/${selectedUser.id}/${selectedUser.role}`,
        )

        if (Array.isArray(response.data.data)) {
          const messagesWithStatus = response.data.data.map((msg) => ({
            ...msg,
            status: msg.sender_id === adminId ? "delivered" : "received",
          }))
          setMessages(messagesWithStatus)

          // Mark messages as read
          setUnreadCounts((prev) => ({ ...prev, [selectedUser.id]: 0 }))
        } else {
          setMessages([])
        }
        setError("")
      } catch (error) {
        setError("Failed to fetch chat history. Please try again.")
        setMessages([])
        console.error("Fetch chat history error:", error)
      }
    }
  }, [selectedUser, adminId])

  // Enhanced polling with better error handling
  useEffect(() => {
    if (selectedUser && adminId && isOnline) {
      fetchChatHistory()
      pollingIntervalRef.current = setInterval(fetchChatHistory, POLL_INTERVAL)
    }

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
      }
    }
  }, [selectedUser, adminId, isOnline, fetchChatHistory])

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  // Enhanced message sending with better feedback
  const sendMessage = async (messageText = newMessage, attachments = null) => {
    if (!messageText.trim() && !attachments) {
      setError("Please enter a message or select an attachment.")
      return
    }

    if (!adminId || !selectedUser?.id || !selectedUser?.role) {
      setError("Missing required fields. Please try again.")
      return
    }

    const messagePayload = {
      sender_id: adminId,
      receiver_id: selectedUser.id,
      sender_role: "admin",
      receiver_role: selectedUser.role,
      message: messageText,
      attachments: attachments,
      timestamp: new Date().toISOString(),
    }

    // Optimistic update
    const tempMessage = {
      ...messagePayload,
      id: `temp-${Date.now()}`,
      created_at: new Date().toISOString(),
      status: "sending",
    }

    setMessages((prev) => [...prev, tempMessage])
    setNewMessage("")
    setShowEmojiPicker(false)
    setShowAttachments(false)

    try {
      setSending(true)
      const response = await axios.post("https://backend.yeniesuq.com/api/chat/send", messagePayload)

      // Replace temp message with real message
      setMessages((prev) => prev.map((msg) => (msg.id === tempMessage.id ? { ...response.data, status: "sent" } : msg)))

      setError("")

      // Simulate message status updates
      setTimeout(() => {
        setMessages((prev) => prev.map((msg) => (msg.id === response.data.id ? { ...msg, status: "delivered" } : msg)))
      }, 1000)
    } catch (error) {
      // Remove temp message on error
      setMessages((prev) => prev.filter((msg) => msg.id !== tempMessage.id))
      setError("Failed to send message. Please try again.")
      setNewMessage(messageText) // Restore message text
      console.error("Send message error:", error)
    } finally {
      setSending(false)
    }
  }

  // Handle emoji selection
  const onEmojiClick = (emojiObject) => {
    setNewMessage((prev) => prev + emojiObject.emoji)
    messageInputRef.current?.focus()
  }

  // Handle file upload
  const handleFileUpload = (event, type) => {
    const file = event.target.files[0]
    if (file) {
      // In a real app, you'd upload the file to a server first
      const fileData = {
        name: file.name,
        size: file.size,
        type: file.type,
        url: URL.createObjectURL(file), // This is just for demo
      }

      sendMessage(`📎 ${file.name}`, [fileData])
    }
  }

  // Enhanced input handling with typing indicators
  const handleInputChange = (e) => {
    setNewMessage(e.target.value)

    // Simulate typing indicator (in real app, you'd send this to server)
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }

    typingTimeoutRef.current = setTimeout(() => {
      // Stop typing indicator
    }, TYPING_TIMEOUT)
  }

  const handleInputKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  // Enhanced time formatting
  const formatTime = (timestamp) => {
    if (!timestamp) return ""
    const date = new Date(timestamp)
    const now = new Date()
    const diffInHours = (now - date) / (1000 * 60 * 60)

    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    } else if (diffInHours < 48) {
      return "Yesterday"
    } else {
      return date.toLocaleDateString()
    }
  }

  const formatLastSeen = (timestamp) => {
    if (!timestamp) return ""
    const now = new Date()
    const diff = now - timestamp
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (minutes < 1) return "Just now"
    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    return `${days}d ago`
  }

  // Enhanced avatar with status indicator
  const getAvatar = (user, showStatus = true) => {
    const isUserOnline = userStatus[user?.id] === "online"

    return (
      <div className="relative">
        {user?.avatar ? (
          <img
            src={user.avatar || "/placeholder.svg"}
            alt={user.name}
            className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm"
          />
        ) : (
          <div className="w-10 h-10 flex items-center justify-center bg-gradient-to-br from-green-400 to-green-600 text-white font-bold text-lg rounded-full border-2 border-white shadow-sm">
            {user?.name?.[0]?.toUpperCase()}
          </div>
        )}
        {showStatus && (
          <div
            className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${
              isUserOnline ? "bg-green-500" : "bg-gray-400"
            }`}
          />
        )}
      </div>
    )
  }

  // Message status icon
  const getMessageStatusIcon = (status) => {
    switch (status) {
      case "sending":
        return <div className="w-3 h-3 border border-gray-300 border-t-green-500 rounded-full animate-spin" />
      case "sent":
        return <FaCheck className="text-gray-400 text-xs" />
      case "delivered":
        return <FaCheckDouble className="text-gray-400 text-xs" />
      case "read":
        return <FaCheckDouble className="text-green-500 text-xs" />
      default:
        return null
    }
  }

  // Filter messages based on search
  const filteredMessages = messageSearch.trim()
    ? messages.filter((msg) => msg.message.toLowerCase().includes(messageSearch.toLowerCase()))
    : messages

  return (
    <div className="flex h-[calc(100vh-32px)] bg-gradient-to-br from-green-50 via-white to-green-100 rounded-xl overflow-hidden shadow-2xl">
      {/* Enhanced User List */}
      <div
        className={`flex flex-col w-full md:w-1/3 bg-white border-r h-full ${selectedUser ? "hidden md:flex" : "flex"}`}
      >
        {/* Enhanced Header with Search */}
        <div className="sticky top-0 z-20 bg-gradient-to-r from-green-600 to-green-700 text-white p-4 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-bold">Messages</h2>
            <div className="flex items-center gap-2">
              {!isOnline && (
                <div className="flex items-center gap-1 text-xs bg-red-500 px-2 py-1 rounded-full">
                  <FaCircle className="text-xs" />
                  Offline
                </div>
              )}
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-green-300" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-lg text-white placeholder-green-200 focus:outline-none focus:ring-2 focus:ring-white/50"
            />
          </div>
        </div>

        {/* User List */}
        <div className="flex-1 overflow-y-auto">
          {error && <div className="p-4 bg-red-50 border-l-4 border-red-500 text-red-700">{error}</div>}

          {filteredUsers.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <FaSearch className="mx-auto text-4xl mb-4 opacity-50" />
              <p>No users found</p>
            </div>
          ) : (
            filteredUsers.map((user) => (
              <div
                key={user.id}
                className={`flex items-center p-4 border-b border-gray-100 cursor-pointer hover:bg-green-50 transition-all duration-200 ${
                  selectedUser && selectedUser.id === user.id ? "bg-green-100 border-l-4 border-l-green-500" : ""
                }`}
                onClick={() => setSelectedUser(user)}
              >
                {getAvatar(user)}

                <div className="ml-4 flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="text-lg font-semibold text-gray-800 truncate">{user.name}</h4>
                    {unreadCounts[user.id] > 0 && (
                      <span className="bg-green-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                        {unreadCounts[user.id]}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                      {user.role}
                    </span>
                  </div>

                  <div className="text-sm text-gray-500 truncate mt-1">{user.email}</div>

                  <div className="text-xs mt-2 flex items-center gap-1">
                    <FaCircle
                      className={`text-xs ${userStatus[user.id] === "online" ? "text-green-500" : "text-gray-400"}`}
                    />
                    <span className={userStatus[user.id] === "online" ? "text-green-600 font-medium" : "text-gray-500"}>
                      {userStatus[user.id] === "online" ? "Online" : `Last seen ${formatLastSeen(lastSeen[user.id])}`}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Enhanced Chat Window */}
      {selectedUser && (
        <div className="flex flex-col w-full md:w-2/3 bg-white h-full relative">
          {/* Enhanced Chat Header */}
          <div className="sticky top-0 z-20 bg-gradient-to-r from-green-600 to-green-700 text-white p-4 shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  className="text-lg md:hidden hover:bg-white/20 p-2 rounded-lg transition-colors"
                  onClick={() => setSelectedUser(null)}
                  aria-label="Back"
                >
                  <FaArrowLeft />
                </button>

                {getAvatar(selectedUser)}

                <div>
                  <h3 className="text-lg font-semibold">{selectedUser.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs bg-white/20 px-2 py-1 rounded-full">{selectedUser.role}</span>
                    <span className="text-xs">
                      {userStatus[selectedUser.id] === "online" ? (
                        <span className="text-green-200">● Online</span>
                      ) : (
                        <span className="text-gray-200">Last seen {formatLastSeen(lastSeen[selectedUser.id])}</span>
                      )}
                    </span>
                  </div>

                  {typingUsers.has(selectedUser.id) && (
                    <div className="text-xs text-green-200 mt-1">
                      <span className="animate-pulse">typing...</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowMessageSearch(!showMessageSearch)}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                  aria-label="Search messages"
                >
                  <FaSearch />
                </button>
                <button className="p-2 hover:bg-white/20 rounded-lg transition-colors">
                  <BsThreeDotsVertical />
                </button>
              </div>
            </div>

            {/* Message Search Bar */}
            {showMessageSearch && (
              <div className="mt-3 relative z-10">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-green-300" />
                <input
                  type="text"
                  placeholder="Search in conversation..."
                  value={messageSearch}
                  onChange={(e) => setMessageSearch(e.target.value)}
                  className="w-full pl-10 pr-10 py-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-lg text-white placeholder-green-200 focus:outline-none focus:ring-2 focus:ring-white/50"
                />
                {messageSearch && (
                  <button
                    onClick={() => setMessageSearch("")}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-300 hover:text-white"
                  >
                    <FaTimes />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Enhanced Chat Messages */}
          <div className="flex-1 p-4 overflow-y-auto bg-gradient-to-br from-green-50/50 via-white to-green-50/50 space-y-4 relative">
            {filteredMessages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <div className="text-6xl mb-4">💬</div>
                <p className="text-lg">No messages yet</p>
                <p className="text-sm">Start a conversation with {selectedUser.name}</p>
              </div>
            ) : (
              filteredMessages.map((msg, idx) => {
                const isSender = String(msg.sender_id) === String(adminId)
                const prevMsg = filteredMessages[idx - 1]
                const nextMsg = filteredMessages[idx + 1]
                const showAvatar = !nextMsg || nextMsg.sender_id !== msg.sender_id
                const showName = !prevMsg || prevMsg.sender_id !== msg.sender_id
                const isConsecutive = prevMsg && prevMsg.sender_id === msg.sender_id

                return (
                  <div
                    key={msg.id}
                    className={`flex ${isSender ? "justify-end" : "justify-start"} ${isConsecutive ? "mt-1" : "mt-4"}`}
                  >
                    <div className={`flex items-end gap-2 max-w-[80%] ${isSender ? "flex-row-reverse" : "flex-row"}`}>
                      {/* Avatar */}
                      <div className="w-8 h-8 flex-shrink-0">
                        {!isSender && showAvatar && <div className="w-8 h-8">{getAvatar(selectedUser, false)}</div>}
                      </div>

                      {/* Message Content */}
                      <div className={`flex flex-col ${isSender ? "items-end" : "items-start"}`}>
                        {!isSender && showName && (
                          <span className="text-xs text-gray-500 mb-1 px-3">{selectedUser.name}</span>
                        )}

                        <div
                          className={`relative px-4 py-3 rounded-2xl shadow-sm max-w-full break-words ${
                            isSender
                              ? "bg-gradient-to-r from-green-500 to-green-600 text-white"
                              : "bg-white border border-gray-200 text-gray-800"
                          } ${isConsecutive ? (isSender ? "rounded-tr-md" : "rounded-tl-md") : ""} ${
                            showAvatar ? (isSender ? "rounded-br-md" : "rounded-bl-md") : ""
                          }`}
                        >
                          <p className="whitespace-pre-line leading-relaxed">{msg.message}</p>

                          {/* Message attachments */}
                          {msg.attachments && msg.attachments.length > 0 && (
                            <div className="mt-2 space-y-2">
                              {msg.attachments.map((attachment, i) => (
                                <div key={i} className="flex items-center gap-2 p-2 bg-black/10 rounded-lg">
                                  {attachment.type?.startsWith("image/") ? (
                                    <FaImage className="text-sm" />
                                  ) : (
                                    <FaFile className="text-sm" />
                                  )}
                                  <span className="text-sm truncate flex-1">{attachment.name}</span>
                                  <button className="text-sm hover:underline">
                                    <FaDownload />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Message metadata */}
                        <div
                          className={`flex items-center gap-1 mt-1 text-xs text-gray-400 ${
                            isSender ? "flex-row-reverse" : "flex-row"
                          }`}
                        >
                          <span>{formatTime(msg.created_at)}</span>
                          {isSender && getMessageStatusIcon(msg.status)}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Enhanced Message Input */}
          <div className="sticky bottom-0 z-10 border-t bg-white p-4">
            {/* Emoji Picker */}
            {showEmojiPicker && (
              <div className="absolute bottom-20 right-4 z-50">
                <EmojiPicker onEmojiClick={onEmojiClick} width={300} height={400} />
              </div>
            )}

            {/* Attachment Menu */}
            {showAttachments && (
              <div className="absolute bottom-20 left-4 bg-white rounded-lg shadow-lg border p-2 z-50">
                <button
                  onClick={() => imageInputRef.current?.click()}
                  className="flex items-center gap-2 w-full p-2 hover:bg-gray-100 rounded-lg text-left"
                >
                  <FaImage className="text-green-500" />
                  <span>Photo</span>
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 w-full p-2 hover:bg-gray-100 rounded-lg text-left"
                >
                  <FaFile className="text-blue-500" />
                  <span>Document</span>
                </button>
              </div>
            )}

            <form
              className="flex items-end gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                sendMessage()
              }}
            >
              {/* Attachment Button */}
              <button
                type="button"
                onClick={() => setShowAttachments(!showAttachments)}
                className="p-3 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-full transition-colors"
              >
                <FaPaperclip />
              </button>

              {/* Message Input */}
              <div className="flex-1 relative">
                <textarea
                  ref={messageInputRef}
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={handleInputChange}
                  onKeyDown={handleInputKeyDown}
                  className="w-full p-3 pr-12 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-green-400 focus:border-transparent resize-none max-h-32 min-h-[48px]"
                  rows={1}
                  style={{ height: "auto" }}
                  onInput={(e) => {
                    e.target.style.height = "auto"
                    e.target.style.height = e.target.scrollHeight + "px"
                  }}
                />

                {/* Emoji Button */}
                <button
                  type="button"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-green-600 transition-colors"
                >
                  <FaSmile />
                </button>
              </div>

              {/* Send Button */}
              <button
                type="submit"
                disabled={sending || !newMessage.trim()}
                className="p-3 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-full shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 active:scale-95"
              >
                {sending ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <FaPaperPlane />
                )}
              </button>
            </form>

            {/* Hidden file inputs */}
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={(e) => handleFileUpload(e, "file")}
              accept=".pdf,.doc,.docx,.txt,.zip"
            />
            <input
              ref={imageInputRef}
              type="file"
              className="hidden"
              onChange={(e) => handleFileUpload(e, "image")}
              accept="image/*"
            />
          </div>
        </div>
      )}

      {/* Click outside handlers */}
      {(showEmojiPicker || showAttachments) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setShowEmojiPicker(false)
            setShowAttachments(false)
          }}
        />
      )}
    </div>
  )
}

export default Chat
