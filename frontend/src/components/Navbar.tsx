import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import LogoMark from "./LogoMark";
import type { User } from "../types";

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
}

export default function Navbar({ user, onLogout }: NavbarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [roomCode, setRoomCode] = useState("");

  function handleJoin(e: FormEvent) {
    e.preventDefault();
    const cleaned = roomCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!cleaned) return;
    setRoomCode("");
    navigate(`/r/${cleaned}`);
  }

  const isExplore = location.pathname === "/";
  const isMyPolls = location.pathname === "/my-polls";

  return (
    <header className="sticky top-0 z-30 h-14 w-full bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E7E5E4]">
      <div className="h-full w-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 min-w-0">
          <a
            href="/"
            className="flex items-center gap-2.5 text-[#18181B] hover:opacity-85 transition-opacity shrink-0"
          >
            <LogoMark size={26} />
            <span className="text-[15px] font-semibold tracking-tight">
              VoteXRank
            </span>
          </a>

          <nav className="hidden sm:flex items-center gap-1 h-14">
            <Link
              to="/"
              className={`h-full inline-flex items-center px-2.5 text-sm font-medium border-b-2 transition-colors ${
                isExplore
                  ? "border-[#18181B] text-[#18181B]"
                  : "border-transparent text-[#57534E] hover:text-[#18181B]"
              }`}
            >
              Explore
            </Link>
            <Link
              to="/my-polls"
              className={`h-full inline-flex items-center px-2.5 text-sm font-medium border-b-2 transition-colors ${
                isMyPolls
                  ? "border-[#18181B] text-[#18181B]"
                  : "border-transparent text-[#57534E] hover:text-[#18181B]"
              }`}
            >
              My Polls
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <form
            onSubmit={handleJoin}
            className="hidden md:flex items-center bg-white border border-[#E7E5E4] rounded-lg px-1 h-9 focus-within:border-[#18181B] transition-colors"
          >
            <span className="text-xs text-[#78716C] pl-2 pr-1.5 select-none">
              Code
            </span>
            <input
              type="text"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              placeholder="K7M9P2"
              maxLength={8}
              aria-label="Join poll by room code"
              className="w-20 h-7 text-xs font-code font-medium uppercase bg-transparent text-[#18181B] placeholder:text-[#A8A29E] focus:outline-none"
            />
            <button
              type="submit"
              className="h-7 px-2.5 text-xs font-medium text-[#18181B] bg-[#F5F5F4] border border-[#E7E5E4] rounded-md hover:bg-[#E7E5E4] cursor-pointer transition-colors"
            >
              Join
            </button>
          </form>

          <Link
            to="/create"
            className="h-9 px-3.5 inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-white bg-[#18181B] rounded-lg hover:bg-[#27272A] transition-colors"
          >
            <span>+</span>
            <span>Create Poll</span>
          </Link>

          {user ? (
            <div className="flex items-center gap-2 pl-1">
              <span
                title={user.name}
                className="w-8 h-8 rounded-full bg-[#F0FDFA] border border-[#99F6E4] text-[#0F766E] text-xs font-semibold inline-flex items-center justify-center uppercase"
              >
                {user.name.slice(0, 1)}
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="hidden lg:inline-flex h-8 px-2.5 items-center text-xs font-medium text-[#57534E] border border-[#E7E5E4] bg-white rounded-lg hover:text-[#18181B] hover:border-[#D6D3D1] cursor-pointer transition-colors"
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="h-9 px-3 inline-flex items-center text-xs sm:text-sm font-medium text-[#18181B] bg-white border border-[#E7E5E4] rounded-lg hover:bg-[#F5F5F4] transition-colors"
            >
              Log in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
