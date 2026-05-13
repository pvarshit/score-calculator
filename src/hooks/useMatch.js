import { useState, useCallback } from 'react';

function freshInnings(battingTeamKey, bowlingTeamKey) {
  return {
    battingTeamKey, bowlingTeamKey,
    runs: 0, wickets: 0, legalBalls: 0,
    completedOvers: [], currentOver: null,
    bowlerStats: {},   // id -> { balls, runs, wickets, noBalls, completedOvers }
    batterStats: {},   // id -> { runs, balls, fours, sixes }
    strikerId: null,       // current striker
    nonStrikerId: null,    // current non-striker
    outBatterIds: [],      // dismissed batsmen
    pendingNewBatsman: false, // true after wicket, waiting for new player
  };
}

export function useMatch(teams, settings) {
  const [match, setMatch] = useState({ status: 'idle', inningsIndex: 0, innings: [] });

  const startMatch = useCallback((battingTeamKey = 'team-a', bowlingTeamKey = 'team-b') => {
    setMatch({ status: 'pre_batting', inningsIndex: 0, innings: [freshInnings(battingTeamKey, bowlingTeamKey)] });
  }, []);

  /* Select opening batsmen (innings start) */
  const initBatsmen = useCallback((strikerId, nonStrikerId) => {
    setMatch(prev => {
      const innings = JSON.parse(JSON.stringify(prev.innings));
      const inn = innings[prev.inningsIndex];
      inn.strikerId = strikerId;
      inn.nonStrikerId = nonStrikerId;
      inn.batterStats[strikerId]    = { runs: 0, balls: 0, fours: 0, sixes: 0 };
      inn.batterStats[nonStrikerId] = { runs: 0, balls: 0, fours: 0, sixes: 0 };
      innings[prev.inningsIndex] = inn;
      return { ...prev, status: 'pre_over', innings };
    });
  }, []);

  /* Select new batsman after a wicket */
  const selectNewBatsman = useCallback((playerId) => {
    setMatch(prev => {
      const innings = JSON.parse(JSON.stringify(prev.innings));
      const inn = innings[prev.inningsIndex];
      inn.strikerId = playerId;
      inn.pendingNewBatsman = false;
      inn.batterStats[playerId] = { runs: 0, balls: 0, fours: 0, sixes: 0 };
      innings[prev.inningsIndex] = inn;
      return { ...prev, innings };
    });
  }, []);

  const startOver = useCallback((overType, bowlerId) => {
    setMatch(prev => {
      const innings = prev.innings.map((inn, i) => {
        if (i !== prev.inningsIndex) return inn;
        return {
          ...inn,
          currentOver: {
            number: inn.completedOvers.length + 1,
            type: overType, bowlerId,
            balls: [], noBallCount: 0, legalBalls: 0, runs: 0,
          },
        };
      });
      return { ...prev, status: 'live', innings };
    });
  }, []);

  const addBall = useCallback((ballData) => {
    setMatch(prev => {
      const innings = JSON.parse(JSON.stringify(prev.innings));
      const inn = innings[prev.inningsIndex];
      const over = inn.currentOver;
      const ballsPerOver = over.type === 'baby' ? 3 : 6;
      const extraRun = (ballData.isWide || ballData.isNoBall) ? 1 : 0;
      const totalRuns = ballData.runs + extraRun;

      over.balls.push({ ...ballData, extraRun });
      over.runs += totalRuns;
      inn.runs += totalRuns;

      const isLegal = !ballData.isWide && !ballData.isNoBall;
      if (isLegal) { over.legalBalls += 1; inn.legalBalls += 1; }
      if (ballData.isNoBall) over.noBallCount += 1;

      // ── Batter stats (only on legal balls for the striker) ──
      if (isLegal && inn.strikerId) {
        const bs = inn.batterStats[inn.strikerId] || { runs: 0, balls: 0, fours: 0, sixes: 0 };
        bs.balls += 1;
        bs.runs  += ballData.runs;
        if (ballData.runs === 4) bs.fours += 1;
        if (ballData.runs === 6) bs.sixes += 1;
        inn.batterStats[inn.strikerId] = bs;
      }

      // ── Bowler stats ──
      const bst = inn.bowlerStats[over.bowlerId] || { balls: 0, runs: 0, wickets: 0, noBalls: 0, completedOvers: 0 };
      if (isLegal) bst.balls += 1;
      bst.runs += totalRuns;
      if (ballData.isWicket) bst.wickets += 1;
      if (ballData.isNoBall) bst.noBalls += 1;
      inn.bowlerStats[over.bowlerId] = bst;

      // ── Wicket ──
      if (ballData.isWicket) {
        inn.wickets += 1;
        if (inn.strikerId) inn.outBatterIds.push(inn.strikerId);
        inn.strikerId = null;
        inn.pendingNewBatsman = true;
      }

      // ── Swap striker/non-striker on odd legal runs (unless wicket) ──
      if (!ballData.isWicket && isLegal && ballData.runs % 2 === 1) {
        [inn.strikerId, inn.nonStrikerId] = [inn.nonStrikerId, inn.strikerId];
      }
      // Wide: no swap. NoBall with odd runs: swap
      if (ballData.isNoBall && !ballData.isWicket && ballData.runs % 2 === 1) {
        [inn.strikerId, inn.nonStrikerId] = [inn.nonStrikerId, inn.strikerId];
      }

      // ── Over end logic ──
      const maxWickets = Math.max(1, (teams[inn.battingTeamKey]?.players?.length ?? 2) - 1);
      const autoDismiss = settings.autoDismissNoBalls && over.noBallCount >= 3;
      const naturalEnd  = over.legalBalls >= ballsPerOver;
      const allOut      = inn.wickets >= maxWickets;

      let newStatus = 'live';
      if (naturalEnd || autoDismiss || allOut) {
        inn.completedOvers.push({ ...over });
        inn.bowlerStats[over.bowlerId].completedOvers += 1;
        inn.currentOver = null;

        // Swap at over end (new end of pitch) — only if both batsmen present
        if (!inn.pendingNewBatsman && inn.strikerId && inn.nonStrikerId) {
          [inn.strikerId, inn.nonStrikerId] = [inn.nonStrikerId, inn.strikerId];
        } else if (inn.pendingNewBatsman && inn.nonStrikerId) {
          // Wicket on last ball — non-striker walks to face next over
          inn.strikerId = inn.nonStrikerId;
          inn.nonStrikerId = null; // new batsman will fill non-striker
        }

        const inningsOver = allOut || inn.completedOvers.length >= settings.overs;
        if (inningsOver) {
          newStatus = prev.inningsIndex === 0 ? 'innings_break' : 'done';
        } else if (inn.pendingNewBatsman) {
          newStatus = 'pre_batting'; // select new batsman before next over
        } else {
          newStatus = 'pre_over';
        }
      }

      innings[prev.inningsIndex] = inn;
      return { ...prev, status: newStatus, innings };
    });
  }, [settings, teams]);

  const endOverManually = useCallback(() => {
    setMatch(prev => {
      if (prev.status !== 'live') return prev;
      const innings = JSON.parse(JSON.stringify(prev.innings));
      const inn = innings[prev.inningsIndex];
      const over = inn.currentOver;
      inn.completedOvers.push({ ...over });
      if (inn.bowlerStats[over.bowlerId]) inn.bowlerStats[over.bowlerId].completedOvers += 1;
      inn.currentOver = null;

      // Swap at over end
      if (!inn.pendingNewBatsman && inn.strikerId && inn.nonStrikerId) {
        [inn.strikerId, inn.nonStrikerId] = [inn.nonStrikerId, inn.strikerId];
      }

      const maxWickets = Math.max(1, (teams[inn.battingTeamKey]?.players?.length ?? 2) - 1);
      const allOut = inn.wickets >= maxWickets;
      const inningsOver = allOut || inn.completedOvers.length >= settings.overs;
      let newStatus = inningsOver
        ? (prev.inningsIndex === 0 ? 'innings_break' : 'done')
        : (inn.pendingNewBatsman ? 'pre_batting' : 'pre_over');

      innings[prev.inningsIndex] = inn;
      return { ...prev, status: newStatus, innings };
    });
  }, [settings, teams]);

  const startSecondInnings = useCallback(() => {
    setMatch(prev => ({
      ...prev, status: 'pre_batting', inningsIndex: 1,
      innings: [...prev.innings, freshInnings(prev.innings[0].bowlingTeamKey, prev.innings[0].battingTeamKey)],
    }));
  }, []);

  const resetMatch = useCallback(() => {
    setMatch({ status: 'idle', inningsIndex: 0, innings: [] });
  }, []);

  return { match, startMatch, startOver, addBall, endOverManually, startSecondInnings, resetMatch, initBatsmen, selectNewBatsman };
}

export const calcCRR = (runs, legalBalls) => legalBalls === 0 ? 0 : (runs / legalBalls) * 6;
export const calcEco  = (runs, balls)      => balls      === 0 ? 0 : (runs / balls)      * 6;
export const fmtOvers = (legalBalls, bpo = 6) => `${Math.floor(legalBalls / bpo)}.${legalBalls % bpo}`;
