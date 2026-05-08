import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Button } from './components/ui/button';
import { Toaster } from 'sonner';
import AuthDialog from './components/AuthDialog';
import { saveScore, getScores } from './db/auth';
import { initDB } from './db/database';
import keyImage from './assets/key.png';
import closedChest from './assets/treasure_closed.png';
import treasureChest from './assets/treasure_opened.png';
import skeletonChest from './assets/treasure_opened_skeleton.png';
import chestOpenSound from './audios/chest_open.mp3';
import evilLaughSound from './audios/chest_open_with_evil_laugh.mp3';

interface Box {
  id: number;
  isOpen: boolean;
  hasTreasure: boolean;
}

interface CurrentUser {
  id: number;
  username: string;
}

interface ScoreRecord {
  score: number;
  played_at: string;
}

export default function App() {
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [score, setScore] = useState(0);
  const [gameEnded, setGameEnded] = useState(false);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [scoreHistory, setScoreHistory] = useState<ScoreRecord[]>([]);

  // Tracks whether we've saved the score for the current game round —
  // prevents React Strict Mode's double-effect from writing the same score twice
  const scoreSavedRef = useRef(false);

  // Pre-warm the DB as early as possible so the first sign-in is instant
  useEffect(() => {
    initDB();
    initializeGame();
  }, []);

  const initializeGame = () => {
    const treasureBoxIndex = Math.floor(Math.random() * 3);
    const newBoxes: Box[] = Array.from({ length: 3 }, (_, index) => ({
      id: index,
      isOpen: false,
      hasTreasure: index === treasureBoxIndex,
    }));
    setBoxes(newBoxes);
    setScore(0);
    setGameEnded(false);
    scoreSavedRef.current = false;
  };

  const handleAuth = async (userId: number, username: string) => {
    setCurrentUser({ id: userId, username });
    const history = await getScores(userId);
    setScoreHistory(history);
  };

  const handleGuest = () => {
    setIsGuest(true);
  };

  const handleSignOut = () => {
    setCurrentUser(null);
    setIsGuest(false);
    setScoreHistory([]);
    initializeGame();
  };

  const openBox = (boxId: number) => {
    if (gameEnded) return;

    setBoxes(prevBoxes => {
      const updatedBoxes = prevBoxes.map(box => {
        if (box.id === boxId && !box.isOpen) {
          new Audio(box.hasTreasure ? chestOpenSound : evilLaughSound).play();
          const newScore = box.hasTreasure ? score + 150 : score - 50;
          setScore(newScore);
          return { ...box, isOpen: true };
        }
        return box;
      });

      const treasureFound = updatedBoxes.some(box => box.isOpen && box.hasTreasure);
      const allOpened = updatedBoxes.every(box => box.isOpen);
      if (treasureFound || allOpened) {
        setGameEnded(true);
      }

      return updatedBoxes;
    });
  };

  // Save score when game ends. scoreSavedRef guards against double-save in
  // React Strict Mode (dev), which runs effects twice to surface side effects.
  useEffect(() => {
    if (gameEnded && currentUser && !scoreSavedRef.current) {
      scoreSavedRef.current = true;
      saveScore(currentUser.id, score).then(() =>
        getScores(currentUser.id).then(setScoreHistory)
      );
    }
  }, [gameEnded]); // eslint-disable-line react-hooks/exhaustive-deps

  const resetGame = () => {
    initializeGame();
  };

  if (!currentUser && !isGuest) {
    return (
      <>
        <Toaster position="top-center" />
        <AuthDialog onAuth={handleAuth} onGuest={handleGuest} />
      </>
    );
  }

  return (
    <>
      <Toaster position="top-center" />
      <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 flex flex-col items-center justify-center p-8">

        {/* Top bar */}
        <div className="w-full max-w-2xl flex justify-between items-center mb-6">
          <div className="text-sm text-amber-700">
            {currentUser ? `👤 ${currentUser.username}` : '👤 Guest'}
          </div>
          <button
            onClick={handleSignOut}
            className="text-sm text-amber-600 hover:text-amber-800 underline"
          >
            {currentUser ? 'Sign Out' : 'Back to Login'}
          </button>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-4xl mb-4 text-amber-900">🏴‍☠️ Treasure Hunt Game 🏴‍☠️</h1>
          <p className="text-amber-800 mb-4">
            Click on the treasure chests to discover what's inside!
          </p>
          <p className="text-amber-700 text-sm">
            💰 Treasure: +$150 | 💀 Skeleton: -$50
          </p>
        </div>

        <div className="mb-8">
          <div className="text-2xl text-center p-4 bg-amber-200/80 backdrop-blur-sm rounded-lg shadow-lg border-2 border-amber-400">
            <span className="text-amber-900">Current Score: </span>
            <span className={`${score >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ${score}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {boxes.map((box) => (
            <motion.div
              key={box.id}
              className="flex flex-col items-center cursor-pointer"
              style={{ cursor: box.isOpen ? 'default' : `url(${keyImage}) 0 0, auto` }}
              whileHover={{ scale: box.isOpen ? 1 : 1.05 }}
              whileTap={{ scale: box.isOpen ? 1 : 0.95 }}
              onClick={() => openBox(box.id)}
            >
              <motion.div
                initial={{ rotateY: 0 }}
                animate={{
                  rotateY: box.isOpen ? 180 : 0,
                  scale: box.isOpen ? 1.1 : 1
                }}
                transition={{
                  duration: 0.6,
                  ease: "easeInOut"
                }}
                className="relative"
              >
                <img
                  src={box.isOpen
                    ? (box.hasTreasure ? treasureChest : skeletonChest)
                    : closedChest
                  }
                  alt={box.isOpen
                    ? (box.hasTreasure ? "Treasure!" : "Skeleton!")
                    : "Treasure Chest"
                  }
                  className="w-48 h-48 object-contain drop-shadow-lg"
                />

                {box.isOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.5 }}
                    className="absolute -top-8 left-1/2 transform -translate-x-1/2"
                  >
                    {box.hasTreasure ? (
                      <div className="text-2xl animate-bounce">✨💰✨</div>
                    ) : (
                      <div className="text-2xl animate-pulse">💀👻💀</div>
                    )}
                  </motion.div>
                )}
              </motion.div>

              <div className="mt-4 text-center">
                {box.isOpen ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4, duration: 0.3 }}
                    className={`text-lg p-2 rounded-lg ${
                      box.hasTreasure
                        ? 'bg-green-100 text-green-800 border border-green-300'
                        : 'bg-red-100 text-red-800 border border-red-300'
                    }`}
                  >
                    {box.hasTreasure ? '+$150' : '-$50'}
                  </motion.div>
                ) : (
                  <div className="text-amber-700 p-2">
                    Click to open!
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {gameEnded && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <div className="mb-4 p-6 bg-amber-200/80 backdrop-blur-sm rounded-xl shadow-lg border-2 border-amber-400">
              <h2 className="text-2xl mb-2 text-amber-900">Game Over!</h2>
              <p className="text-lg text-amber-800">
                Final Score: <span className={`${score >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ${score}
                </span>
              </p>
              <p className="text-sm text-amber-600 mt-2">
                {boxes.some(box => box.isOpen && box.hasTreasure)
                  ? 'Treasure found! Well done, treasure hunter! 🎉'
                  : 'No treasure found this time! Better luck next time! 💀'}
              </p>
              {currentUser && (
                <p className="text-xs text-amber-500 mt-1">Score saved ✓</p>
              )}
            </div>

            <Button
              onClick={resetGame}
              className="text-lg px-8 py-4 bg-amber-600 hover:bg-amber-700 text-white"
            >
              Play Again
            </Button>
          </motion.div>
        )}

        {/* Score history for signed-in users */}
        {currentUser && scoreHistory.length > 0 && (
          <div className="mt-8 w-full max-w-sm">
            <h3 className="text-amber-800 font-medium mb-2 text-center">Your Recent Scores</h3>
            <div className="bg-white/70 rounded-lg border border-amber-300 divide-y divide-amber-100">
              {scoreHistory.map((s, i) => (
                <div key={i} className="flex justify-between px-4 py-2 text-sm">
                  <span className={s.score >= 0 ? 'text-green-600' : 'text-red-600'}>
                    ${s.score}
                  </span>
                  <span className="text-amber-600">
                    {new Date(s.played_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </>
  );
}
