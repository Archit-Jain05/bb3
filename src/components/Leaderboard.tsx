"use client";
import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import useSWR from 'swr';

interface Team {
  pos: number;
  name: string;
  score: number;
  place: string;
}

const fetcher = (url: string) => fetch(url).then((res) => res.json());

const Leaderboard = () => {
  const [isOpen, setIsOpen] = useState(false);

  const {
    data: scoreboardData,
    error: scoreboardError,
    isLoading: isScoreboardLoading,
    mutate: mutateScoreboard,
  } = useSWR('/api/ctf/scoreboard', fetcher, {
    refreshInterval: 600000,
    isPaused: () => !isOpen,
  });

  const {
    data: teamData,
    error: teamError,
    isLoading: isTeamLoading,
    mutate: mutateTeam,
  } = useSWR('/api/ctf/team', fetcher, {
    isPaused: () => !isOpen,
  });

  const previousScoreRef = useRef<number | undefined>(undefined);
  const previousPlaceRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    const currentScore = teamData?.data?.score;
    const currentPlace = teamData?.data?.place;

    if (
      (typeof currentScore === 'number' &&
        previousScoreRef.current !== undefined &&
        currentScore !== previousScoreRef.current) ||
      (typeof currentPlace === 'string' &&
        previousPlaceRef.current !== undefined &&
        currentPlace !== previousPlaceRef.current)
    ) {
      console.log(
        'Leaderboard: Score or Place changed! Clearing server cache and re-fetching.'
      );

      fetch('/api/ctf/clear-cache', { method: 'POST' })
        .then((res) => {
          if (res.ok) {
            mutateScoreboard();
            mutateTeam();
          }
        })
        .catch((err) => console.error('Failed to clear cache:', err));
    }

    previousScoreRef.current = currentScore;
    previousPlaceRef.current = currentPlace;
  }, [teamData, mutateScoreboard, mutateTeam]);

  const toggleLeaderboard = () => {
    setIsOpen(!isOpen);
  };

  const myTeam: Team = teamData?.data || {
    pos: 0,
    name: 'Team',
    score: 0,
    place: 'N/A',
  };
  const allTeams: Team[] = scoreboardData?.data || [];

  const thBase =
    'text-[clamp(1.1rem,2.2vw,1.6rem)] pb-[10px] text-[#3a1c1a] font-bold';
  const tdBase =
    'py-[10px] px-[5px] text-center align-middle text-[clamp(1.1rem,2.2vw,1.6rem)]';

  return (
    <div>
      <div
        className="fixed bottom-0 left-0 z-[9] cursor-pointer transition-transform duration-300 ease-in-out hover:scale-110 hover:rotate-[5deg]"
        onClick={toggleLeaderboard}
      >
        <Image
          src="/compass.svg"
          alt="Leaderboard"
          width={200}
          height={200}
          priority
        />
      </div>
      {isOpen && (
        <div className="fixed inset-0 z-[1001] flex items-start justify-center align-middle bg-black/70 box-border">
          {/* Using arbitrary font and color classes */}
          <div className="relative flex h-[50vw] w-[80vw] min-h-[270px] min-w-[480px] max-w-7xl max-h-[800px] flex-col items-center bg-[url('/scroll.svg')] bg-center bg-no-repeat bg-[length:100%_100%] px-[8%] pt-[12%] pb-[8%] font-['Pirata One'] text-[#4a2c2a]">
            <button
              className="absolute top-[10%] right-[4%] z-10 flex h-[clamp(35px,4vw,50px)] w-[clamp(35px,4vw,50px)] cursor-pointer items-center justify-center rounded-full border-2 border-white/70 bg-[rgba(139,0,0,0.7)] text-[clamp(1.5rem,3vw,2.5rem)] text-white"
              onClick={toggleLeaderboard}
            >
              &times;
            </button>
            <div className="leaderboard-header">
              <h2 className="absolute top-[12%] left-1/2 w-full -translate-x-1/2 text-center text-[clamp(1.5rem,3.5vw,3rem)]" style={{fontFamily:'Pirata One',fontSize:50}}>
                Captain&#39;s Log: CTF Rankings
              </h2>
            </div>
            <div className="flex h-full w-full flex-col">
              <table className="w-full border-collapse">
                <thead className="table w-full table-fixed">
                  <tr>
                    <th className={`${thBase} w-[20%]`} style={{fontFamily:'Pirata One',fontSize:45}}>Rank</th>
                    <th className={`${thBase} w-[55%] text-center`} style={{fontFamily:'Pirata One',fontSize:45}}>
                      Team Name
                    </th>
                    <th className={`${thBase} w-[25%]`} style={{fontFamily:'Pirata One',fontSize:45}}>Total Points</th>
                  </tr>
                </thead>
                <tbody
                  className="block flex-grow overflow-y-auto rounded-[15px] border-2 border-[rgba(50,32,0,0.6)] p-[5px] max-h-[350px]
                             [&::-webkit-scrollbar]:w-[10px]
                             [&::-webkit-scrollbar-track]:rounded-[10px]
                             [&::-webkit-scrollbar-track]:bg-black/10
                             [&::-webkit-scrollbar-thumb]:rounded-[10px]
                             [&::-webkit-scrollbar-thumb]:bg-[#4a2c2a]" // Using arbitrary color
                >
                  {(isScoreboardLoading || isTeamLoading) && (
                    <tr>
                      <td colSpan={3} className={tdBase} style={{fontFamily:'Pirata One'}}>
                        Loading Ranks...
                      </td>
                    </tr>
                  )}
                  {scoreboardError && (
                    <tr>
                      <td colSpan={3} className={tdBase} style={{fontFamily:'Pirata One'}}>
                        Failed to load scoreboard.
                      </td>
                    </tr>
                  )}

                  {allTeams.map((team) => (
                    <tr key={team.pos} className="table w-full table-fixed">
                      <td className={`${tdBase} w-[20%]`} style={{fontFamily:'Pirata One',fontSize:40}}>{team.pos}</td>
                      <td className={`${tdBase} w-[55%] text-center`} style={{fontFamily:'Pirata One',fontSize:40}}>
                        {team.name}
                      </td>
                      <td className={`${tdBase} w-[25%]`} style={{fontFamily:'Pirata One',fontSize:40}}>{team.score} pts</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {teamError && (
                <div className="my-team-error text-center text-red-600" style={{fontFamily:'Pirata One'}}>
                  Could not load your team data.
                </div>
              )}
              {myTeam && myTeam.place && (
                <div
                  className="mt-[15px] flex h-[8vw] min-h-[80px] w-full max-h-[120px] items-center box-border bg-[url('/wooden-log.svg')] 
                             bg-[length:100%_100%] bg-no-repeat px-[5px] font-bold text-white 
                             text-[clamp(1.4rem,2.5vw,2rem)] [text-shadow:1px_1px_3px_rgba(0,0,0,0.7)]"
                >
                  <span className="basis-[20%] text-center" style={{fontFamily:'Pirata One',fontSize:45}}>
                    {parseInt(myTeam.place, 10)}
                  </span>
                  <span className="basis-[55%] text-center" style={{fontFamily:'Pirata One',fontSize:45}}>
                    {myTeam.name}
                  </span>
                  <span className="basis-[25%] text-center" style={{fontFamily:'Pirata One',fontSize:45}}>
                    {myTeam.score} pts
                  </span>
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