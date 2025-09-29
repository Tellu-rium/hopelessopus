import React, { useEffect, useState } from "react";

export default function Leaderboard() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/leaderboard");
        const data = await res.json();
        if (res.ok) {
          setTeams(data);
        } else {
          console.error(data.message || "Failed to fetch leaderboard");
        }
      } catch (err) {
        console.error("Error fetching leaderboard:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  if (loading) {
    return (
      <p className="text-center text-white mt-20">Loading leaderboard...</p>
    );
  }

  return (
    <div className="min-h-screen pt-15 bg-[#0D1A2B] text-white">
      <div className="max-w-screen-xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-center text-cyan-400 mb-8">
          Leaderboard
        </h1>

        <div className="bg-[#111C33] mt-8 p-6 sm:p-8 md:p-10 rounded-2xl">
          <div className="w-full overflow-x-auto">
            <div className="min-w-[300px]">
              {/* Header */}
              <div className="grid grid-cols-4 gap-4 px-4 sm:px-6 py-3 border-b border-gray-700 text-cyan-300 font-semibold text-sm sm:text-base">
                <span>RANK</span>
                <span>TEAM ID</span>
                <span>TEAM MEMBERS</span>
                <span className="text-right">POINTS</span>
              </div>

              {/* Rows */}
              {teams.map((team, idx) => (
                <div
                  key={team._id}
                  className="grid grid-cols-4 gap-4 px-4 sm:px-6 py-4 border-b border-gray-800 hover:bg-[#0E2038] transition items-center"
                >
                  <span className="text-teal-300 font-semibold text-sm sm:text-base">
                    {idx + 1}
                  </span>
                  <span className="font-bold text-sm sm:text-base">
                    {team.teamId}
                  </span>
                  <div className="text-gray-300 text-sm sm:text-base">
                    {team.teamLeader?.name}
                    {team.player2?.name ? `, ${team.player2.name}` : ""}
                  </div>
                  <span className="text-cyan-400 font-semibold text-right text-sm sm:text-base">
                    {team.points ?? 0}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
