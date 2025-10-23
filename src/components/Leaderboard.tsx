"use client";
import { useState, useEffect, useRef } from 'react'; // Import useEffect and useRef
import Image from 'next/image';
import useSWR from 'swr';
import './Leaderboard.css';

interface Team {
    pos: number;
    name: string;
    score: number;
    place: string;
}

const fetcher = (url: string) => fetch(url).then(res => res.json());

const Leaderboard = () => {
    const [isOpen, setIsOpen] = useState(false);

    const {
        data: scoreboardData,
        error: scoreboardError,
        isLoading: isScoreboardLoading,
        mutate: mutateScoreboard // Get the mutate function for scoreboard
    } = useSWR('/api/ctf/scoreboard', fetcher, {
        refreshInterval: 600000,
        // Pause refreshing when the modal is closed
        isPaused: () => !isOpen,
    });

    const {
        data: teamData,
        error: teamError,
        isLoading: isTeamLoading,
        mutate: mutateTeam // Get the mutate function for team data
    } = useSWR('/api/ctf/team', fetcher, {
        // Pause refreshing when the modal is closed
        isPaused: () => !isOpen,
    });

    // --- Add Refs to track previous score and place ---
    const previousScoreRef = useRef<number | undefined>(undefined);
    const previousPlaceRef = useRef<string | undefined>(undefined);

    // --- Effect to Detect Changes and Clear Cache ---
    useEffect(() => {
        const currentScore = teamData?.data?.score;
        const currentPlace = teamData?.data?.place;

        // Check if score or place is valid and has changed
        if (
            (typeof currentScore === 'number' && previousScoreRef.current !== undefined && currentScore !== previousScoreRef.current) ||
            (typeof currentPlace === 'string' && previousPlaceRef.current !== undefined && currentPlace !== previousPlaceRef.current)
        ) {
            console.log("Leaderboard: Score or Place changed! Clearing server cache and re-fetching.");

            // 1. Clear the server-side cache
            fetch('/api/ctf/clear-cache', { method: 'POST' })
                .then(res => {
                    if (res.ok) {
                        // 2. Re-fetch both scoreboard and team data
                        mutateScoreboard();
                        mutateTeam();
                    }
                })
                .catch(err => console.error("Failed to clear cache:", err));
        }

        // 3. Update refs for the next check
        previousScoreRef.current = currentScore;
        previousPlaceRef.current = currentPlace;
    }, [teamData, mutateScoreboard, mutateTeam]); // Dependency array includes teamData and mutate functions

    const toggleLeaderboard = () => {
        setIsOpen(!isOpen);
    };

    // Provide default values while loading or if data is missing
    const myTeam: Team = teamData?.data || { pos: 0, name: 'Team', score: 0, place: 'N/A' };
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
                        <button className="close-button" onClick={toggleLeaderboard}>&times;</button>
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
                            {/* Ensure myTeam has data before trying to access place */}
                            {myTeam && myTeam.place && (
                                <div className="my-team-log-container">
                                    <span className="log-rank">{parseInt(myTeam.place, 10)}</span>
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
