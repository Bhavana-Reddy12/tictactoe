import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Player = "X" | "O" | null;
type Board = Player[];
type Difficulty = "easy" | "medium" | "hard";
type Theme = "dark" | "light";

const Index = () => {
  const [board, setBoard] = useState<Board>(Array(9).fill(null));
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<Player | "draw" | null>(null);
  const [winningLine, setWinningLine] = useState<number[]>([]);
  const [playerScore, setPlayerScore] = useState(0);
  const [computerScore, setComputerScore] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [matchOver, setMatchOver] = useState(false);
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  // Generate stars for background
  const stars = Array.from({ length: 150 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    delay: `${Math.random() * 3}s`,
    duration: `${2 + Math.random() * 3}s`,
  }));

  const winningCombinations = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6], // diagonals
  ];

  const checkWinner = (currentBoard: Board): { winner: Player | "draw" | null; line: number[] } => {
    for (const combo of winningCombinations) {
      const [a, b, c] = combo;
      if (currentBoard[a] && currentBoard[a] === currentBoard[b] && currentBoard[a] === currentBoard[c]) {
        return { winner: currentBoard[a], line: combo };
      }
    }
    
    if (currentBoard.every((cell) => cell !== null)) {
      return { winner: "draw", line: [] };
    }
    
    return { winner: null, line: [] };
  };

  const getEmptyCells = (board: Board): number[] => {
    return board.map((cell, idx) => (cell === null ? idx : -1)).filter((idx) => idx !== -1);
  };

  const computerMove = (currentBoard: Board): number => {
    const emptyCells = getEmptyCells(currentBoard);
    
    // Easy mode: 70% random, 30% smart
    if (difficulty === "easy") {
      if (Math.random() < 0.7) {
        return emptyCells[Math.floor(Math.random() * emptyCells.length)];
      }
    }
    
    // Medium mode: 50% random, 50% smart
    if (difficulty === "medium") {
      if (Math.random() < 0.5) {
        return emptyCells[Math.floor(Math.random() * emptyCells.length)];
      }
    }
    
    // Hard mode: Always smart (100% optimal play)
    
    // Try to win
    for (const cell of emptyCells) {
      const testBoard = [...currentBoard];
      testBoard[cell] = "O";
      const { winner } = checkWinner(testBoard);
      if (winner === "O") return cell;
    }
    
    // Block player
    for (const cell of emptyCells) {
      const testBoard = [...currentBoard];
      testBoard[cell] = "X";
      const { winner } = checkWinner(testBoard);
      if (winner === "X") return cell;
    }
    
    // Take center if available
    if (emptyCells.includes(4)) return 4;
    
    // Take a corner
    const corners = [0, 2, 6, 8].filter((c) => emptyCells.includes(c));
    if (corners.length > 0) {
      return corners[Math.floor(Math.random() * corners.length)];
    }
    
    // Random move
    return emptyCells[Math.floor(Math.random() * emptyCells.length)];
  };

  const handleCellClick = (index: number) => {
    if (board[index] || !isPlayerTurn || gameOver || matchOver) return;

    const newBoard = [...board];
    newBoard[index] = "X";
    setBoard(newBoard);
    
    const { winner: newWinner, line } = checkWinner(newBoard);
    if (newWinner) {
      setWinner(newWinner);
      setWinningLine(line);
      setGameOver(true);
      setShowCelebration(true);
      
      // Update scores
      let newPlayerScore = playerScore;
      let newComputerScore = computerScore;
      
      if (newWinner === "X") {
        newPlayerScore = playerScore + 1;
        setPlayerScore(newPlayerScore);
      } else if (newWinner === "O") {
        newComputerScore = computerScore + 1;
        setComputerScore(newComputerScore);
      }
      
      // Check if match is over (best of 3)
      if (newPlayerScore === 3 || newComputerScore === 3) {
        setMatchOver(true);
        return;
      }
      
      // Auto reset after 3 seconds
      setTimeout(() => {
        resetRound();
      }, 3000);
      
      return;
    }
    
    setIsPlayerTurn(false);
  };

  useEffect(() => {
    if (!isPlayerTurn && !gameOver && !matchOver) {
      const timer = setTimeout(() => {
        const move = computerMove(board);
        const newBoard = [...board];
        newBoard[move] = "O";
        setBoard(newBoard);
        
        const { winner: newWinner, line } = checkWinner(newBoard);
        if (newWinner) {
          setWinner(newWinner);
          setWinningLine(line);
          setGameOver(true);
          setShowCelebration(true);
          
          // Update scores
          let newPlayerScore = playerScore;
          let newComputerScore = computerScore;
          
          if (newWinner === "X") {
            newPlayerScore = playerScore + 1;
            setPlayerScore(newPlayerScore);
          } else if (newWinner === "O") {
            newComputerScore = computerScore + 1;
            setComputerScore(newComputerScore);
          }
          
          // Check if match is over (best of 3)
          if (newPlayerScore === 3 || newComputerScore === 3) {
            setMatchOver(true);
            return;
          }
          
          // Auto reset after 3 seconds
          setTimeout(() => {
            resetRound();
          }, 3000);
        } else {
          setIsPlayerTurn(true);
        }
      }, 600);
      
      return () => clearTimeout(timer);
    }
  }, [isPlayerTurn, board, gameOver, matchOver]);

  const resetRound = () => {
    setBoard(Array(9).fill(null));
    setIsPlayerTurn(true);
    setGameOver(false);
    setWinner(null);
    setWinningLine([]);
    setShowCelebration(false);
  };

  const resetScore = () => {
    setPlayerScore(0);
    setComputerScore(0);
    setMatchOver(false);
    resetRound();
  };

  const getResultMessage = () => {
    if (winner === "X") return "You Win!";
    if (winner === "O") return "Computer Wins!";
    if (winner === "draw") return "It's a Draw!";
    return "";
  };

  const getCelebrationEmojis = () => {
    if (matchOver) {
      if (playerScore === 3) return "🏆🎉🥇👑✨";
      if (computerScore === 3) return "💀😈🤖👾💥";
    }
    if (winner === "X") return "🎉🎊🥳🎈🎆";
    if (winner === "O") return "😂🤣😆😝😜";
    if (winner === "draw") return "🤝🤷‍♂️🤷‍♀️";
    return "";
  };

  const getMatchResultMessage = () => {
    if (playerScore === 3) return "YOU WON THE MATCH!";
    if (computerScore === 3) return "COMPUTER WON THE MATCH!";
    return "";
  };

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[hsl(var(--space-black))] flex items-center justify-center">
      {/* Starfield Background */}
      <div className="absolute inset-0 overflow-hidden">
        {stars.map((star) => (
          <div
            key={star.id}
            className="star"
            style={{
              left: star.left,
              top: star.top,
              animationDelay: star.delay,
              animationDuration: star.duration,
            }}
          />
        ))}
      </div>

      {/* Celebration Overlay */}
      {(showCelebration || matchOver) && (
        <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
          <div className="text-center animate-in zoom-in-50 fade-in duration-500">
            <div className="text-5xl md:text-6xl mb-3 animate-bounce">
              {getCelebrationEmojis()}
            </div>
            <div className="text-3xl md:text-4xl font-bold text-[hsl(var(--glow-white))] drop-shadow-[0_0_30px_rgba(255,255,255,0.8)]">
              {matchOver ? getMatchResultMessage() : getResultMessage()}
            </div>
            {matchOver && (
              <div className="text-lg md:text-xl text-[hsl(var(--muted-foreground))] mt-2">
                Final Score: {playerScore} - {computerScore}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Game Container */}
      <div className="relative z-10 flex flex-col items-center justify-center px-2 max-w-full">
        {/* Title */}
        <h1 className="text-2xl md:text-3xl font-bold text-[hsl(var(--glow-white))] mb-2 text-center tracking-tight">
          Tic Tac Toe: Space Duel 👾
        </h1>

        {/* Difficulty Selector */}
        <div className="mb-2">
          <Select value={difficulty} onValueChange={(value: Difficulty) => setDifficulty(value)} disabled={!matchOver && (gameOver || !isPlayerTurn || playerScore > 0 || computerScore > 0)}>
            <SelectTrigger 
              className="w-[160px] h-8 text-sm rounded-lg"
              style={{
                background: "var(--component-bg-a1)",
                color: "hsl(var(--glow-white))",
                border: "1px solid var(--component-border-a3)",
              }}
            >
              <SelectValue placeholder="Select difficulty" />
            </SelectTrigger>
            <SelectContent
              style={{
                background: "hsl(var(--space-dark))",
                border: "1px solid var(--component-border-a3)",
              }}
            >
              <SelectItem value="easy" className="text-[hsl(var(--foreground))]">🟢 Easy</SelectItem>
              <SelectItem value="medium" className="text-[hsl(var(--foreground))]">🟡 Medium</SelectItem>
              <SelectItem value="hard" className="text-[hsl(var(--foreground))]">🔴 Hard</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Score Board */}
        <div 
          className="mb-2 px-4 py-2 rounded-lg flex items-center gap-3"
          style={{
            background: "var(--component-bg-a05)",
            backdropFilter: "blur(10px)",
            border: "1px solid var(--component-border-a2)",
          }}
        >
          <div className="text-center">
            <div className="text-[10px] text-[hsl(var(--muted-foreground))]">You</div>
            <div className="text-xl md:text-2xl font-bold text-[hsl(var(--glow-white))]">{playerScore}</div>
          </div>
          
          <div className="text-lg text-[hsl(var(--muted-foreground))] font-bold">-</div>
          
          <div className="text-center">
            <div className="text-[10px] text-[hsl(var(--muted-foreground))]">Computer</div>
            <div className="text-xl md:text-2xl font-bold text-[hsl(var(--glow-white))]">{computerScore}</div>
          </div>
        </div>

        <div className="text-[10px] text-[hsl(var(--muted-foreground))] mb-2">First to 3 wins!</div>

        {/* Game Board */}
        <div className="mb-2">
          <div 
            className="grid grid-cols-3 gap-1.5 p-2 rounded-xl"
            style={{
              background: "var(--component-bg-a02)",
              backdropFilter: "blur(10px)",
              border: "1px solid var(--component-border-a1)",
            }}
          >
            {board.map((cell, index) => (
              <button
                key={index}
                onClick={() => handleCellClick(index)}
                className={`
                  game-cell
                  ${cell ? 'filled' : ''}
                  ${winningLine.includes(index) ? 'winning-cell' : ''}
                  w-20 h-20 md:w-24 md:h-24
                  rounded-lg
                  flex items-center justify-center
                  text-3xl md:text-4xl font-bold
                  text-[hsl(var(--glow-white))]
                  cursor-pointer
                `}
                style={{
                  background: cell ? "var(--component-bg-a05)" : "var(--component-bg-a02)",
                  border: "2px solid var(--component-border-a2)",
                  boxShadow: cell ? "var(--cell-glow)" : "none",
                }}
                disabled={!!cell || !isPlayerTurn || gameOver || matchOver}
              >
                {cell}
              </button>
            ))}
          </div>
        </div>

        {/* Status & Controls */}
        <div className="text-center mb-2">
          {matchOver ? (
            <p className="text-sm text-[hsl(var(--muted-foreground))]">
              Match Over! Click below to start a new match
            </p>
          ) : !gameOver ? (
            <p className="text-sm text-[hsl(var(--muted-foreground))]">
              {isPlayerTurn ? "Your turn..." : "Computer thinking..."}
            </p>
          ) : (
            <p className="text-xs text-[hsl(var(--muted-foreground))]">
              Next round starting automatically...
            </p>
          )}
        </div>

        {/* Reset Score Button */}
        <div className="flex gap-2">
          <Button
            onClick={resetScore}
            size="sm"
            className="px-4 py-1.5 text-xs font-semibold rounded-lg transition-all hover:scale-105"
            style={{
              background: "var(--component-bg-a1)",
              color: "hsl(var(--glow-white))",
              border: "1px solid var(--component-border-a3)",
              boxShadow: "0 0 20px var(--component-bg-a1)",
            }}
          >
            {matchOver ? "Start New Match (0-0)" : "Quit & Reset (0-0)"}
          </Button>
          <Button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            size="sm"
            className="px-4 py-1.5 text-xs font-semibold rounded-lg transition-all hover:scale-105"
            style={{
              background: "var(--component-bg-a1)",
              color: "hsl(var(--glow-white))",
              border: "1px solid var(--component-border-a3)",
              boxShadow: "0 0 20px var(--component-bg-a1)",
            }}
          >
            {theme === "dark" ? "Light Mode" : "Dark Mode"}
          </Button>
        </div>

        {/* Footer */}
        <div className="mt-2 text-center">
          <p className="text-[10px] text-[hsl(var(--muted-foreground))]">
            Made by Bhavana Reddy
          </p>
        </div>
      </div>
    </div>
  );
};

export default Index;
