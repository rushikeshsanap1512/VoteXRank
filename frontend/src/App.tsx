import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Explore from "./pages/Explore";
import CreatePoll from "./pages/CreatePoll";
import PollPage from "./pages/PollPage";
import MyPolls from "./pages/MyPolls";
import Login from "./pages/Login";
import Signup from "./pages/Signup";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Explore />} />
        <Route path="/create" element={<CreatePoll />} />
        <Route path="/my-polls" element={<MyPolls />} />
        <Route path="/r/:code" element={<PollPage />} />
        <Route path="/lists/:id" element={<PollPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
