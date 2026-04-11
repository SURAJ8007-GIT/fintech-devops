import React, { useEffect, useMemo, useState } from "react";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "../firebase";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import "./AdminDashboard.css";

function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedTransactions, setSelectedTransactions] = useState([]);
  const [transactionsLoading, setTransactionsLoading] = useState(false);
  const [transactionError, setTransactionError] = useState("");

  const [contactRequests, setContactRequests] = useState([]);
  const [contactsLoading, setContactsLoading] = useState(true);
  const [contactsError, setContactsError] = useState("");

  const [whatsappConversations, setWhatsappConversations] = useState([]);
  const [whatsappLoading, setWhatsappLoading] = useState(true);
  const [whatsappError, setWhatsappError] = useState("");

  const [selectedConversation, setSelectedConversation] = useState(null);
  const [selectedMessages, setSelectedMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const usersRef = collection(db, "users");
        const q = query(usersRef, orderBy("lastLogin", "desc"));
        const snapshot = await getDocs(q);

        const list = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setUsers(list);
      } catch (error) {
        console.log("Error fetching users:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchContacts = async () => {
      try {
        const contactsRef = collection(db, "contactRequests");
        const q = query(contactsRef, orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);

        const list = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setContactRequests(list);
      } catch (error) {
        console.log("Error fetching contact requests:", error);
        setContactsError("Failed to load contact requests.");
      } finally {
        setContactsLoading(false);
      }
    };

    const fetchWhatsappConversations = async () => {
      try {
        const conversationsRef = collection(db, "whatsappConversations");
        const q = query(conversationsRef, orderBy("updatedAt", "desc"));
        const snapshot = await getDocs(q);

        const list = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setWhatsappConversations(list);
      } catch (error) {
        console.log("Error fetching WhatsApp conversations:", error);
        setWhatsappError("Failed to load WhatsApp conversations.");
      } finally {
        setWhatsappLoading(false);
      }
    };

    fetchUsers();
    fetchContacts();
    fetchWhatsappConversations();
  }, []);

  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const totalUsers = users.length;
    const totalAdmins = users.filter((u) => u.role === "admin").length;
    const activeUsers = users.filter((u) => u.lastLogin).length;

    const todayLogins = users.filter((u) => {
      if (!u.lastLogin?.seconds) return false;
      const loginDate = new Date(u.lastLogin.seconds * 1000);
      return loginDate >= today;
    }).length;

    const totalContacts = contactRequests.length;
    const totalChats = whatsappConversations.length;

    return {
      totalUsers,
      totalAdmins,
      activeUsers,
      todayLogins,
      totalContacts,
      totalChats,
    };
  }, [users, contactRequests, whatsappConversations]);

  const chartData = useMemo(() => {
    const last7Days = [];
    const counts = {};

    for (let i = 6; i >= 0; i--) {
      const day = new Date();
      day.setDate(day.getDate() - i);

      const key = day.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
      });

      counts[key] = 0;
      last7Days.push(key);
    }

    users.forEach((user) => {
      if (!user.lastLogin?.seconds) return;

      const loginDate = new Date(user.lastLogin.seconds * 1000);
      const key = loginDate.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
      });

      if (counts[key] !== undefined) {
        counts[key] += 1;
      }
    });

    return last7Days.map((day) => ({
      day,
      logins: counts[day],
    }));
  }, [users]);

  const selectedTransactionSummary = useMemo(() => {
    let totalInvested = 0;
    let totalSavings = 0;

    selectedTransactions.forEach((item) => {
      const amount = Number(item.amount) || 0;
      const type = (item.type || "").toLowerCase();

      if (type === "saving") {
        totalSavings += amount;
      } else {
        totalInvested += amount;
      }
    });

    return {
      totalTransactions: selectedTransactions.length,
      totalInvested,
      totalSavings,
      latestTransaction:
        selectedTransactions.length > 0
          ? selectedTransactions[0]?.date || "N/A"
          : "N/A",
    };
  }, [selectedTransactions]);

  const formatDate = (timestamp) => {
    if (!timestamp?.seconds) return "N/A";
    return new Date(timestamp.seconds * 1000).toLocaleString();
  };

  const formatCurrency = (value) => {
    if (value === null || value === undefined || Number.isNaN(Number(value))) {
      return "₹0";
    }
    return `₹${Number(value).toLocaleString()}`;
  };

  const getStatus = (lastLogin) => {
    if (!lastLogin?.seconds) return "Inactive";

    const loginTime = new Date(lastLogin.seconds * 1000);
    const now = new Date();
    const diff = (now - loginTime) / (1000 * 60);

    return diff < 60 ? "Active" : "Inactive";
  };

  const getInitials = (name) => {
    if (!name) return "U";
    const parts = name.trim().split(" ").filter(Boolean);
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  const recentUsers = users.slice(0, 5);
  const recentContacts = contactRequests.slice(0, 5);
  const recentConversations = whatsappConversations.slice(0, 5);

  const handleViewTransactions = async (user) => {
    setSelectedUser(user);
    setSelectedTransactions([]);
    setTransactionsLoading(true);
    setTransactionError("");

    try {
      if (!user?.uid) {
        throw new Error("Selected user UID is missing.");
      }

      const transactionsRef = collection(db, "users", user.uid, "transactions");
      const transactionsQuery = query(
        transactionsRef,
        orderBy("createdAt", "desc")
      );

      const snapshot = await getDocs(transactionsQuery);

      const transactionList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setSelectedTransactions(transactionList);
    } catch (error) {
      console.log("Transaction fetch error:", error);
      setTransactionError(error.message || "Failed to load transactions.");
      setSelectedTransactions([]);
    } finally {
      setTransactionsLoading(false);
    }
  };

  const handleViewConversation = async (conversation) => {
    setSelectedConversation(conversation);
    setSelectedMessages([]);
    setMessagesLoading(true);
    setMessagesError("");

    try {
      const messagesRef = collection(
        db,
        "whatsappConversations",
        conversation.id,
        "messages"
      );

      const messagesQuery = query(messagesRef, orderBy("createdAt", "asc"));
      const snapshot = await getDocs(messagesQuery);

      const messagesList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setSelectedMessages(messagesList);
    } catch (error) {
      console.log("Conversation fetch error:", error);
      setMessagesError(error.message || "Failed to load chat messages.");
      setSelectedMessages([]);
    } finally {
      setMessagesLoading(false);
    }
  };

  const clearSelectedUser = () => {
    setSelectedUser(null);
    setSelectedTransactions([]);
    setTransactionError("");
  };

  const clearSelectedConversation = () => {
    setSelectedConversation(null);
    setSelectedMessages([]);
    setMessagesError("");
  };

  return (
    <div className="admin-dashboard-page">
      <div className="admin-dashboard-container">
        <section className="admin-hero">
          <div className="admin-hero-left">
            <p className="admin-kicker">ADMIN CONTROL PANEL</p>
            <h1>Platform Intelligence Dashboard</h1>
            <p className="admin-hero-text">
              Monitor user growth, platform activity, login analytics,
              transaction-level behavior, contact requests, and WhatsApp
              support activity from one centralized admin workspace.
            </p>
          </div>

          <div className="admin-hero-right">
            <div className="admin-hero-badge">
              <span>System Status</span>
              <strong>Operational</strong>
            </div>
          </div>
        </section>

        <section className="admin-stats-grid admin-stats-grid-expanded">
          <div className="admin-stat-card">
            <span className="admin-stat-label">Total Users</span>
            <h2>{stats.totalUsers}</h2>
            <p>Registered accounts on the platform</p>
          </div>

          <div className="admin-stat-card">
            <span className="admin-stat-label">Active Users</span>
            <h2>{stats.activeUsers}</h2>
            <p>Users with recent login activity</p>
          </div>

          <div className="admin-stat-card">
            <span className="admin-stat-label">Admins</span>
            <h2>{stats.totalAdmins}</h2>
            <p>Accounts with admin access</p>
          </div>

          <div className="admin-stat-card admin-stat-card-highlight">
            <span className="admin-stat-label">Logins Today</span>
            <h2>{stats.todayLogins}</h2>
            <p>Platform sign-ins recorded today</p>
          </div>

          <div className="admin-stat-card">
            <span className="admin-stat-label">Contact Requests</span>
            <h2>{stats.totalContacts}</h2>
            <p>Requests sent through website contact form</p>
          </div>

          <div className="admin-stat-card">
            <span className="admin-stat-label">WhatsApp Chats</span>
            <h2>{stats.totalChats}</h2>
            <p>Tracked WhatsApp support conversations</p>
          </div>
        </section>

        <section className="admin-panel admin-chart-panel">
          <div className="admin-panel-header">
            <div>
              <p className="admin-panel-kicker">ANALYTICS</p>
              <h2>Login Activity Overview</h2>
            </div>
          </div>

          {loading ? (
            <p className="admin-empty-text">Loading chart...</p>
          ) : (
            <div className="admin-chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="4 4" />
                  <XAxis dataKey="day" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="logins"
                    stroke="#1c7c54"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="admin-main-grid">
          <div className="admin-panel admin-users-panel">
            <div className="admin-panel-header">
              <div>
                <p className="admin-panel-kicker">USER DIRECTORY</p>
                <h2>Registered Users</h2>
              </div>
            </div>

            {loading ? (
              <p className="admin-empty-text">Loading...</p>
            ) : users.length === 0 ? (
              <p className="admin-empty-text">No users found.</p>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Created</th>
                      <th>Last Login</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td>{u.name || "No Name"}</td>
                        <td>{u.email || "No Email"}</td>
                        <td className="admin-role-cell">{u.role || "user"}</td>
                        <td>
                          <span
                            className={
                              getStatus(u.lastLogin) === "Active"
                                ? "admin-status-badge active"
                                : "admin-status-badge inactive"
                            }
                          >
                            {getStatus(u.lastLogin)}
                          </span>
                        </td>
                        <td>{formatDate(u.createdAt)}</td>
                        <td>{formatDate(u.lastLogin)}</td>
                        <td>
                          <button
                            className="admin-btn"
                            onClick={() => handleViewTransactions(u)}
                          >
                            View Transactions
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="admin-panel admin-recent-panel">
            <div className="admin-panel-header">
              <div>
                <p className="admin-panel-kicker">LIVE ACTIVITY</p>
                <h2>Recent Active Users</h2>
              </div>
            </div>

            {loading ? (
              <p className="admin-empty-text">Loading...</p>
            ) : recentUsers.length === 0 ? (
              <p className="admin-empty-text">No recent users found.</p>
            ) : (
              <div className="recent-users-list">
                {recentUsers.map((u) => (
                  <div key={u.id} className="recent-user-card">
                    <div className="recent-user-left">
                      <div className="recent-user-avatar">
                        {getInitials(u.name)}
                      </div>

                      <div className="recent-user-info">
                        <h3>{u.name || "No Name"}</h3>
                        <p>{u.email || "No Email"}</p>
                      </div>
                    </div>

                    <div className="recent-user-right">
                      <span
                        className={
                          getStatus(u.lastLogin) === "Active"
                            ? "recent-status active"
                            : "recent-status inactive"
                        }
                      >
                        {getStatus(u.lastLogin)}
                      </span>
                      <small>{formatDate(u.lastLogin)}</small>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="admin-support-grid">
          <div className="admin-panel admin-contacts-panel">
            <div className="admin-panel-header">
              <div>
                <p className="admin-panel-kicker">SUPPORT REQUESTS</p>
                <h2>Recent Contact Requests</h2>
              </div>
            </div>

            {contactsLoading ? (
              <p className="admin-empty-text">Loading contact requests...</p>
            ) : contactsError ? (
              <p className="admin-error-text">{contactsError}</p>
            ) : recentContacts.length === 0 ? (
              <p className="admin-empty-text">No contact requests found.</p>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table admin-table-compact">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Subject</th>
                      <th>Status</th>
                      <th>Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentContacts.map((item) => (
                      <tr key={item.id}>
                        <td>{item.name || "No Name"}</td>
                        <td>{item.email || "No Email"}</td>
                        <td>{item.subject || "No Subject"}</td>
                        <td>
                          <span className="admin-status-badge active">
                            {(item.status || "new").toUpperCase()}
                          </span>
                        </td>
                        <td>{formatDate(item.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="admin-panel admin-whatsapp-panel">
            <div className="admin-panel-header">
              <div>
                <p className="admin-panel-kicker">WHATSAPP SUPPORT</p>
                <h2>Recent Conversations</h2>
              </div>
            </div>

            {whatsappLoading ? (
              <p className="admin-empty-text">Loading conversations...</p>
            ) : whatsappError ? (
              <p className="admin-error-text">{whatsappError}</p>
            ) : recentConversations.length === 0 ? (
              <p className="admin-empty-text">No WhatsApp conversations found.</p>
            ) : (
              <div className="recent-users-list">
                {recentConversations.map((chat) => (
                  <div key={chat.id} className="recent-user-card">
                    <div className="recent-user-left">
                      <div className="recent-user-avatar">
                        {getInitials((chat.from || "W").replace("whatsapp:+", ""))}
                      </div>

                      <div className="recent-user-info">
                        <h3>
                          {(chat.from || "Unknown").replace("whatsapp:+", "+")}
                        </h3>
                        <p>{chat.lastMessage || "No messages yet"}</p>
                      </div>
                    </div>

                    <div className="recent-user-right">
                      <span className="recent-status active">Chat</span>
                      <small>{formatDate(chat.updatedAt)}</small>
                      <button
                        className="admin-btn admin-btn-small"
                        onClick={() => handleViewConversation(chat)}
                      >
                        View Chat
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {selectedUser && (
          <section className="admin-panel selected-user-panel">
            <div className="selected-user-header">
              <div>
                <p className="admin-panel-kicker">USER TRANSACTIONS</p>
                <h2>Transactions of {selectedUser.name || "Selected User"}</h2>
                <p className="selected-user-subtext">
                  {selectedUser.email || "No Email"}
                </p>
                <p className="selected-user-subtext">
                  UID: {selectedUser.uid || "No UID"}
                </p>
              </div>

              <button
                className="admin-btn secondary-btn"
                onClick={clearSelectedUser}
              >
                Close
              </button>
            </div>

            <div className="selected-user-summary">
              <div className="selected-summary-card">
                <span>Total Transactions</span>
                <p>{selectedTransactionSummary.totalTransactions}</p>
              </div>

              <div className="selected-summary-card">
                <span>Total Invested</span>
                <p>{formatCurrency(selectedTransactionSummary.totalInvested)}</p>
              </div>

              <div className="selected-summary-card">
                <span>Total Savings</span>
                <p>{formatCurrency(selectedTransactionSummary.totalSavings)}</p>
              </div>

              <div className="selected-summary-card">
                <span>Latest Transaction</span>
                <p>{selectedTransactionSummary.latestTransaction}</p>
              </div>
            </div>

            {transactionsLoading ? (
              <p className="admin-empty-text">Loading transactions...</p>
            ) : transactionError ? (
              <p className="admin-error-text">{transactionError}</p>
            ) : selectedTransactions.length === 0 ? (
              <p className="admin-empty-text">
                No transactions found for this user.
              </p>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Type</th>
                      <th>Amount</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedTransactions.map((tx) => (
                      <tr key={tx.id}>
                        <td>{tx.title || "Transaction"}</td>
                        <td>{tx.category || "N/A"}</td>
                        <td>{tx.type || "N/A"}</td>
                        <td>{formatCurrency(tx.amount)}</td>
                        <td>{tx.date || "N/A"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {selectedConversation && (
          <section className="admin-panel selected-user-panel">
            <div className="selected-user-header">
              <div>
                <p className="admin-panel-kicker">WHATSAPP CHAT VIEW</p>
                <h2>
                  Conversation with{" "}
                  {(selectedConversation.from || "Unknown").replace(
                    "whatsapp:+",
                    "+"
                  )}
                </h2>
                <p className="selected-user-subtext">
                  Last Updated: {formatDate(selectedConversation.updatedAt)}
                </p>
              </div>

              <button
                className="admin-btn secondary-btn"
                onClick={clearSelectedConversation}
              >
                Close
              </button>
            </div>

            {messagesLoading ? (
              <p className="admin-empty-text">Loading chat messages...</p>
            ) : messagesError ? (
              <p className="admin-error-text">{messagesError}</p>
            ) : selectedMessages.length === 0 ? (
              <p className="admin-empty-text">No chat messages found.</p>
            ) : (
              <div className="admin-chat-box">
                {selectedMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`admin-chat-row ${
                      msg.direction === "outbound" ? "outbound" : "inbound"
                    }`}
                  >
                    <div className="admin-chat-bubble">
                      <span className="admin-chat-label">
                        {msg.direction === "outbound" ? "Bot Reply" : "User Message"}
                      </span>
                      <p>{msg.body || "No content"}</p>
                      <small>{formatDate(msg.createdAt)}</small>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <section className="admin-panel admin-insights-panel">
          <div className="admin-panel-header">
            <div>
              <p className="admin-panel-kicker">QUICK INSIGHTS</p>
              <h2>Platform Summary</h2>
            </div>
          </div>

          <ul className="admin-list">
            <li>Real-time user tracking via Firestore</li>
            <li>Admin detection using secure email mapping</li>
            <li>Login activity analytics available</li>
            <li>Website contact requests are now visible in admin view</li>
            <li>WhatsApp support conversations can be monitored centrally</li>
            <li>System ready for smarter support and AI monitoring</li>
          </ul>
        </section>
      </div>
    </div>
  );
}

export default AdminDashboard;