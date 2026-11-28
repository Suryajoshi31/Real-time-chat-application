import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-[#e8e8e8] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-lg p-8 md:p-10 text-center">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="w-6 h-6 rounded-full bg-[#c8e64a] flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-[#2d3a1a]"></div>
          </div>
          <span className="text-sm font-bold tracking-wider text-gray-800 uppercase">
            Pulse
          </span>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome, {user?.name}! 👋
        </h1>
        <p className="text-gray-500 mb-8 text-sm">
          You are logged in as <span className="font-medium">{user?.email}</span>
        </p>

        <div className="bg-gray-50 rounded-xl p-6 mb-6 text-left">
          <h3 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
            Your Profile
          </h3>
          <div className="space-y-2 text-sm">
            <p><span className="text-gray-500">Name:</span> <span className="text-gray-900 font-medium">{user?.name}</span></p>
            <p><span className="text-gray-500">Email:</span> <span className="text-gray-900 font-medium">{user?.email}</span></p>
          </div>
        </div>

        <p className="text-gray-400 text-sm mb-6">
          🚀 Chat features coming soon...
        </p>

        <button
          onClick={logout}
          className="px-8 py-3 bg-gray-900 hover:bg-gray-800 text-white font-semibold rounded-xl transition cursor-pointer"
        >
          Log out
        </button>
      </div>
    </div>
  );
}
