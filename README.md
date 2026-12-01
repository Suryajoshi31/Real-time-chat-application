# 💬 Real-Time Chat Application

A full-stack **real-time chat application** built using the **MERN stack (MongoDB, Express.js, React.js, Node.js)** and **Socket.IO**.

The application allows users to create an account, securely log in, find other registered users, create conversations, send messages, and communicate in real time without refreshing the page.

---

## 📌 Project Overview

This project is designed to understand how modern real-time communication systems work using **React, Node.js, Express.js, MongoDB, Socket.IO, JWT authentication, and REST APIs**.

The application follows a client-server architecture where:

- React handles the frontend and user interface.
- Node.js and Express.js handle backend APIs.
- MongoDB stores users, conversations, and messages.
- JWT handles authentication and protected API access.
- Socket.IO provides real-time communication between connected users.

### Basic Communication Flow

```text
                  ┌──────────────────────┐
                  │       React.js       │
                  │      Frontend       │
                  └──────────┬───────────┘
                             │
                  REST API / Socket.IO
                             │
                             ▼
                  ┌──────────────────────┐
                  │    Node.js +         │
                  │    Express.js        │
                  └──────────┬───────────┘
                             │
              ┌──────────────┴──────────────┐
              │                             │
              ▼                             ▼
       ┌─────────────┐              ┌──────────────┐
       │  MongoDB    │              │  Socket.IO   │
       │  Database   │              │ Real-Time    │
       └─────────────┘              │ Communication│
                                    └──────────────┘
```

---

# 🚀 Features

## 🔐 Authentication

- User registration
- User login
- Secure password hashing
- JWT-based authentication
- Protected routes
- Authentication middleware
- Persistent login session
- Logout functionality

---

## 👤 User Management

- Display registered users
- Search/select users for chatting
- Display user profile information
- Online/offline status
- Last seen information

---

## 💬 Real-Time Messaging

- Send text messages
- Receive messages instantly
- No page refresh required
- Real-time communication using Socket.IO
- Conversation-based messaging
- Store messages permanently in MongoDB
- Load previous chat history

---

## 🟢 Online/Offline Status

The application can detect when users connect and disconnect.

Example:

```text
Ram
🟢 Online
```

or:

```text
Ram
⚪ Offline
Last seen 10 minutes ago
```

---

## ⌨️ Typing Indicator

The application can show when another user is typing.

```text
Ram is typing...
```

This is implemented using Socket.IO events.

---

## ✓ Message Status

Messages can support different states such as:

```text
✓ Sent
✓✓ Delivered
✓✓ Read
```

---

## 🔔 Unread Messages

The application can maintain unread message counts for different conversations.

Example:

```text
Chats

Ram
Hey, are you coming?
             2

Sita
Okay, see you tomorrow.
             1
```

---

## 🗑️ Message Management

Possible message operations include:

- Delete message
- Edit message
- Delete conversation
- Clear chat history

---

## 📱 Responsive Design

The application is designed to work on:

- Desktop
- Laptop
- Tablet
- Mobile devices

---

# 🛠️ Technologies Used

## Frontend

| Technology | Purpose |
|---|---|
| React.js | Building user interface |
| React Router | Client-side routing |
| Axios | API communication |
| Socket.IO Client | Real-time communication |
| CSS / Tailwind CSS | Styling and responsive UI |

---

## Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| Socket.IO | Real-time communication |
| JWT | Authentication |
| bcrypt | Password hashing |
| REST API | Client-server communication |

---

## Database

| Technology | Purpose |
|---|---|
| MongoDB | Database |
| Mongoose | MongoDB object modeling |

---

# 📂 Project Structure

The project is organized into frontend and backend applications.

```text
Real-Time-Chat-Application/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── UserList.jsx
│   │   │   ├── ChatWindow.jsx
│   │   │   ├── Message.jsx
│   │   │   └── MessageInput.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   └── Chat.jsx
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   │
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   └── package.json
│
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── conversationController.js
│   │   └── messageController.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Conversation.js
│   │   └── Message.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── conversationRoutes.js
│   │   └── messageRoutes.js
│   │
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   ├── socket/
│   │   └── socket.js
│   │
│   ├── config/
│   │   └── db.js
│   │
│   ├── server.js
│   ├── .env
│   └── package.json
│
└── README.md
```

---

# 🗄️ Database Architecture

The application primarily uses three MongoDB collections.

```text
Users
   │
   │
   ├──────────────┐
   │              │
   ▼              ▼
Conversation    Conversation
   │
   ▼
Messages
```

---

## 👤 User Model

A user document can contain:

```js
{
  _id: ObjectId,
  name: String,
  email: String,
  password: String,
  profileImage: String,
  isOnline: Boolean,
  lastSeen: Date,
  createdAt: Date
}
```

Passwords are not stored as plain text.

Instead:

```text
Password
   ↓
bcrypt
   ↓
Hashed Password
   ↓
MongoDB
```

---

# 💬 Conversation Model

A conversation represents a chat between users.

Example:

```js
{
  _id: ObjectId,
  participants: [
    userId1,
    userId2
  ],
  createdAt: Date,
  updatedAt: Date
}
```

For a one-to-one conversation:

```text
User A ─────────┐
                │
                ▼
          Conversation
                │
                ▲
User B ─────────┘
```

---

# 📨 Message Model

Each message belongs to a conversation.

Example:

```js
{
  _id: ObjectId,
  conversationId: ObjectId,
  sender: ObjectId,
  receiver: ObjectId,
  content: String,
  read: Boolean,
  createdAt: Date
}
```

Relationship:

```text
Conversation
      │
      ├── Message 1
      ├── Message 2
      ├── Message 3
      └── Message 4
```

---

# 🔐 Authentication Working Process

The authentication system uses **JWT**.

## Registration

When a new user registers:

```text
User enters:
Name
Email
Password
       │
       ▼
React Frontend
       │
       ▼
POST /api/auth/register
       │
       ▼
Express Server
       │
       ▼
Validate Input
       │
       ▼
Hash Password using bcrypt
       │
       ▼
Save User to MongoDB
       │
       ▼
Registration Successful
```

---

# 🔑 Login Process

When an existing user logs in:

```text
Email + Password
        │
        ▼
React Frontend
        │
        ▼
POST /api/auth/login
        │
        ▼
Express Server
        │
        ▼
Find User in MongoDB
        │
        ▼
Compare Password
        │
        ▼
Generate JWT
        │
        ▼
Send Token to Client
        │
        ▼
Authenticated User
```

The JWT is then used when accessing protected resources.

---

# 🛡️ Protected Routes

For protected API routes:

```text
React Request
     │
     │ JWT
     ▼
Auth Middleware
     │
     ├── Invalid Token → 401 Unauthorized
     │
     └── Valid Token
             │
             ▼
        Controller
             │
             ▼
          MongoDB
```

Example:

```http
Authorization: Bearer <JWT_TOKEN>
```

---

# 👥 User List Working Process

After login, the frontend requests registered users.

```http
GET /api/users
```

The backend:

1. Verifies JWT.
2. Gets the current user's ID.
3. Finds other users.
4. Excludes the logged-in user.
5. Returns the user list.

Example:

```text
Logged-in User
      │
      ▼
GET /api/users
      │
      ▼
MongoDB
      │
      ▼
All users except current user
      │
      ▼
React User List
```

---

# 💬 Conversation Working Process

When a user selects another user:

```text
Surya clicks Ram
        │
        ▼
Check existing conversation
        │
        ├── Exists
        │      │
        │      ▼
        │   Return conversation
        │
        └── Doesn't exist
               │
               ▼
        Create conversation
               │
               ▼
        Return conversation ID
```

The conversation ID is then used to retrieve and send messages.

---

# 📨 Message Working Process

Before real-time functionality, messages can be handled through REST APIs.

### Sending a message

```http
POST /api/messages
```

Request:

```json
{
  "conversationId": "conversation_id",
  "content": "Hello!"
}
```

Backend process:

```text
React
  │
  ▼
POST /api/messages
  │
  ▼
Express
  │
  ▼
Validate JWT
  │
  ▼
Validate conversation
  │
  ▼
Create Message
  │
  ▼
MongoDB
  │
  ▼
Response
  │
  ▼
React
```

---

# 📜 Loading Chat History

When a conversation is opened:

```http
GET /api/messages/:conversationId
```

The server retrieves messages belonging to that conversation.

```text
Open Chat
    │
    ▼
Conversation ID
    │
    ▼
GET Messages
    │
    ▼
MongoDB
    │
    ▼
Message List
    │
    ▼
React Chat Window
```

This ensures previous messages remain available even after the user closes or refreshes the application.

---

# ⚡ Real-Time Communication with Socket.IO

Socket.IO is the core technology responsible for real-time communication.

Unlike normal HTTP requests, Socket.IO maintains a persistent connection between the client and server.

```text
Traditional HTTP

Client ── Request ──> Server
Client <── Response ── Server


Socket.IO

Client ═════════════════ Server
          Persistent
          Connection
```

---

# 🔌 Socket Connection

When a logged-in user opens the chat application:

```text
React
   │
   ▼
Socket.IO Client
   │
   ▼
Socket.IO Server
   │
   ▼
Connection Established
```

The server can then identify the connected user.

Example:

```js
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);
});
```

---

# 🏠 Socket.IO Rooms

Each conversation can use a Socket.IO room.

For example:

```text
Conversation ID:
abc123

Socket Room:
abc123
```

Both users join the same room.

```text
             Room: abc123
                  │
        ┌─────────┴─────────┐
        │                   │
     Surya                 Ram
   socket A              socket B
```

This allows messages to be sent only to users participating in that conversation.

---

# 🚀 Real-Time Message Flow

This is the most important working process of the application.

Suppose Surya sends:

```text
Hello Ram!
```

The complete flow is:

```text
                 Surya
                   │
                   │ Types message
                   ▼
              React UI
                   │
                   │ socket.emit()
                   ▼
             Socket.IO Server
                   │
                   ▼
           Validate User
                   │
                   ▼
          Save Message
             MongoDB
                   │
                   ▼
          Emit New Message
                   │
                   ▼
            Conversation
                Room
                   │
                   ▼
                 Ram
                   │
                   ▼
             React UI
                   │
                   ▼
            "Hello Ram!"
```

The receiver gets the message without refreshing the browser.

---

# 🔄 REST API + Socket.IO Together

The application uses both technologies because they solve different problems.

### REST API

Used for:

```text
Authentication
User registration
Login
User list
Conversation creation
Loading old messages
Profile data
```

### Socket.IO

Used for:

```text
New messages
Typing indicators
Online status
Offline status
Read receipts
Message updates
Message deletion
Real-time notifications
```

So the architecture becomes:

```text
                 React
                   │
       ┌───────────┴───────────┐
       │                       │
       ▼                       ▼
   REST API                Socket.IO
       │                       │
       ▼                       ▼
   Express                Socket Server
       │                       │
       ▼                       ▼
   MongoDB                Real-Time Events
```

---

# ⌨️ Typing Indicator

Typing indicators are handled through Socket.IO.

When the user starts typing:

```text
User A
  │
  │ typing
  ▼
socket.emit("typing")
  │
  ▼
Socket Server
  │
  ▼
User B
  │
  ▼
"A is typing..."
```

When the user stops:

```text
socket.emit("stopTyping")
```

The typing indicator disappears.

---

# 🟢 Online/Offline System

When a user connects:

```text
Socket connection
      │
      ▼
User marked ONLINE
```

When the user disconnects:

```text
Socket disconnected
      │
      ▼
User marked OFFLINE
      │
      ▼
Update lastSeen
```

Example:

```text
Ram
🟢 Online
```

or:

```text
Ram
Last seen 5 minutes ago
```

---

# ✓ Read/Unread Messages

A message can contain:

```js
read: false
```

When the receiver opens the conversation:

```text
Message
   │
   ▼
Receiver opens chat
   │
   ▼
Mark message as read
   │
   ▼
read = true
   │
   ▼
Notify sender
```

The sender can then see:

```text
✓✓ Read
```

---

# 🔔 Unread Message System

When a user receives a message while not viewing the conversation:

```text
New message
     │
     ▼
User not viewing conversation
     │
     ▼
Unread count increases
     │
     ▼
Sidebar updates
```

Example:

```text
Ram
Hello!
       3
```

---

# 🧩 Frontend Component Flow

The React application can be organized around components such as:

```text
Chat Page
│
├── Sidebar
│   ├── User Search
│   ├── User List
│   └── Conversation List
│
└── Chat Window
    ├── Chat Header
    ├── Message List
    ├── Typing Indicator
    └── Message Input
```

---

# 🔄 Complete Application Flow

The complete application works approximately like this:

```text
                USER
                 │
                 ▼
          Register Account
                 │
                 ▼
          Password Hashed
                 │
                 ▼
              MongoDB
                 │
                 ▼
               Login
                 │
                 ▼
             JWT Token
                 │
                 ▼
            Chat Page
                 │
                 ▼
           Load Users
                 │
                 ▼
       Select Conversation
                 │
                 ▼
       Create/Get Conversation
                 │
                 ▼
       Load Previous Messages
                 │
                 ▼
         Socket Connection
                 │
                 ▼
          Join Chat Room
                 │
                 ▼
          Send New Message
                 │
                 ▼
           Socket.IO Event
                 │
                 ▼
        Save Message in MongoDB
                 │
                 ▼
        Emit Message to Room
                 │
                 ▼
          Receiver Gets It
                 │
                 ▼
          React Updates UI
```

---

# 📡 API Endpoints

## Authentication

### Register

```http
POST /api/auth/register
```

### Login

```http
POST /api/auth/login
```

---

## Users

### Get Users

```http
GET /api/users
```

Returns users available for chatting.

---

## Conversations

### Create/Get Conversation

```http
POST /api/conversations
```

### Get User Conversations

```http
GET /api/conversations
```

---

## Messages

### Send Message

```http
POST /api/messages
```

### Get Messages

```http
GET /api/messages/:conversationId
```

---

# 🔌 Socket.IO Events

The application can use events such as:

| Event | Purpose |
|---|---|
| `connection` | User connects to Socket.IO |
| `disconnect` | User disconnects |
| `joinConversation` | Join conversation room |
| `sendMessage` | Send new message |
| `receiveMessage` | Receive new message |
| `typing` | User starts typing |
| `stopTyping` | User stops typing |
| `userOnline` | Notify online status |
| `userOffline` | Notify offline status |
| `messageRead` | Mark message as read |
| `messageDeleted` | Notify message deletion |

---

# 🧪 Example Socket Message Flow

### Client

```js
socket.emit("sendMessage", {
  conversationId,
  content: "Hello!"
});
```

### Server

```js
socket.on("sendMessage", async (data) => {
  // Validate user
  // Save message to MongoDB
  // Emit message to conversation room
});
```

### Receiver

```js
socket.on("receiveMessage", (message) => {
  setMessages((previous) => [
    ...previous,
    message
  ]);
});
```

This allows the UI to update immediately when a new message arrives.

---

# ⚙️ Environment Variables

Create a `.env` file inside the backend.

Example:

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_secure_jwt_secret

CLIENT_URL=http://localhost:5173
```

Never commit your `.env` file to GitHub.

Add it to `.gitignore`:

```gitignore
node_modules
.env
```

---

# 🖥️ Installation and Setup

## 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate into the project:

```bash
cd Real-Time-Chat-Application
```

---

# 2. Setup Backend

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create:

```text
.env
```

Configure:

```env
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

or:

```bash
npm start
```

---

# 3. Setup Frontend

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start React development server:

```bash
npm run dev
```

The frontend will normally run at:

```text
http://localhost:5173
```

The backend will normally run at:

```text
http://localhost:5000
```

---

# 🧪 Testing the Application

To test real-time messaging, open the application in two browser sessions.

### Browser 1

Login as:

```text
User A
```

### Browser 2

Login as:

```text
User B
```

Then:

```text
User A
   │
   │ Send "Hello!"
   ▼
Socket.IO
   │
   ▼
User B
```

The message should appear immediately in User B's chat window.

---

# 🔒 Security

The application follows several security practices:

- Passwords are hashed using bcrypt.
- JWT is used for authentication.
- Protected routes require authentication.
- Users cannot access unauthorized conversations.
- Input validation is applied to API requests.
- Sensitive configuration is stored in environment variables.
- `.env` is excluded from Git.
- CORS is configured for the frontend.
- Socket events validate authenticated users.

---

# 📈 Future Improvements

The project can be extended with:

- [ ] Profile image upload
- [ ] Image messages
- [ ] File sharing
- [ ] Emoji picker
- [ ] Voice messages
- [ ] Group conversations
- [ ] Group administration
- [ ] Message reactions
- [ ] Message search
- [ ] Message forwarding
- [ ] Reply to messages
- [ ] Pin messages
- [ ] Block users
- [ ] User reporting
- [ ] Push notifications
- [ ] Mobile application
- [ ] End-to-end encryption
- [ ] Video calling
- [ ] Voice calling
- [ ] Dark/light theme
- [ ] Message pagination
- [ ] Redis for scalable Socket.IO deployment

---

# 🚀 Deployment

The application consists of three major parts:

```text
React Frontend
      │
      ▼
Frontend Hosting

Node.js + Express
      │
      ▼
Backend Hosting

MongoDB
      │
      ▼
MongoDB Atlas
```

For production deployment, update:

```env
CLIENT_URL=https://your-frontend-domain.com
```

and configure the production MongoDB connection string.

The Socket.IO server must also be deployed on a platform that supports persistent WebSocket connections.

---

# 📊 Project Architecture

```text
                    CLIENT
                React Application
                       │
          ┌────────────┴────────────┐
          │                         │
       REST API                 Socket.IO
          │                         │
          ▼                         ▼
   Express.js Server         Socket.IO Server
          │                         │
          │                         │
          └────────────┬────────────┘
                       │
                       ▼
                   MongoDB
                       │
          ┌────────────┼────────────┐
          │            │            │
        Users    Conversations   Messages
```

---

# 🎯 Learning Objectives

This project helps demonstrate practical knowledge of:

### Frontend

- React.js
- React components
- State management
- React Router
- API integration
- Authentication
- Real-time UI updates
- Responsive design

### Backend

- Node.js
- Express.js
- REST API development
- Middleware
- Authentication
- Authorization
- JWT
- Password hashing
- Error handling

### Database

- MongoDB
- Mongoose
- Schema design
- Relationships
- CRUD operations
- Querying
- Data persistence

### Real-Time Development

- WebSocket concepts
- Socket.IO
- Socket connections
- Events
- Rooms
- Broadcasting
- Real-time state synchronization

---

# 🧠 Key Concepts Demonstrated

The most important concepts implemented in this project are:

```text
Authentication
       +
Authorization
       +
REST API
       +
MongoDB
       +
Socket.IO
       +
Real-Time Communication
       +
React State Management
       =
Full-Stack Real-Time Chat Application
```

---

# 📸 Application Screenshots

Add your project screenshots here.

Example:

```markdown
## Screenshots

### Login

![Login](./screenshots/login.png)

### Registration

![Register](./screenshots/register.png)

### Chat Dashboard

![Chat Dashboard](./screenshots/chat-dashboard.png)

### Real-Time Messaging

![Real-Time Chat](./screenshots/chat.png)
```

---

# 👨‍💻 Author

**Surya Joshi**

Computer Engineering Student  
Nepal

### GitHub

Add your GitHub profile link here.

### Portfolio

[https://suryajoshi.com.np/](https://suryajoshi.com.np/)

---

# ⭐ Support

If you find this project useful, consider giving the repository a ⭐ on GitHub.

---

## 📄 License

This project is developed for learning, educational, and portfolio purposes.

You are free to study and modify the source code according to your requirements.
