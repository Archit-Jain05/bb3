"use client";
import { useState } from 'react';
import Image from 'next/image';
import useSWR from 'swr';
import './Leaderboard.css';

// Update the interface to include 'rank' which comes from the /team endpoint
interface Team {
  pos: number;
  name: string;
  score: number;
  place: string; // Add rank as an optional property
}

const fetcher = (url: string) => fetch(url).then(res => res.json());

const Leaderboard = () => {
  const [isOpen, setIsOpen] = useState(false);

  const { 
    data: scoreboardData, 
    error: scoreboardError, 
    isLoading: isScoreboardLoading,
    mutate: refreshScoreboard
  } = useSWR('/api/ctf/scoreboard', fetcher, {
    refreshInterval: 600000,
  });

  const { 
    data: teamData, 
    error: teamError, 
    isLoading: isTeamLoading,
    mutate: refreshTeam
  } = useSWR('/api/ctf/team', fetcher);

  const toggleLeaderboard = () => {
    setIsOpen(!isOpen);
  };
  
  const myTeam: Team = teamData?.data || { pos: 0, name: 'Team', score: 0, place: '0' };
  const allTeams: Team[] = scoreboardData?.data || [];

  return (
    <div>
      <div className="leaderboard-icon" onClick={toggleLeaderboard}>
        <Image
          src="/compass.svg"
          alt="Leaderboard"
          width={200}
          height={200}
          priority
        />
      </div>
      {isOpen && (
        <div className="leaderboard-modal">
          <div className="leaderboard-content">
            <button className="close-button" onClick={toggleLeaderboard}>
              &times;
            </button>
            <div className="leaderboard-header">
                <h2>Captain's Log: CTF Rankings</h2>
            </div>
            <div className="table-wrapper">
              <table className="leaderboard-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Team Name</th>
                    <th>Total Points</th>
                  </tr>
                </thead>
                <tbody className="scrollable-tbody">
                  {(isScoreboardLoading || isTeamLoading) && <tr><td colSpan={3}>Loading Ranks...</td></tr>}
                  {scoreboardError && <tr><td colSpan={3}>Failed to load scoreboard.</td></tr>}
                  
                  {allTeams.map((team) => (
                    <tr key={team.pos}>
                      <td>{team.pos}</td>
                      <td>{team.name}</td>
                      <td>{team.score} pts</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {teamError && <div className="my-team-error">Could not load your team data.</div>}
              {myTeam && (
                <div className="my-team-log-container">
                  {/* --- THIS IS THE FIX --- */}
                  <span className="log-rank">{parseInt(myTeam.place)}</span>
                  {/* --- END OF FIX --- */}
                  <span className="log-name">{myTeam.name}</span>
                  <span className="log-score">{myTeam.score} pts</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leaderboard;