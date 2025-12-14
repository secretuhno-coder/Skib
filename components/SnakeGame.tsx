"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Point, Direction, GameStatus, GameSettings, Skin } from '../lib/types';

const GRID_SIZE = 20;
const INITIAL_SNAKE: Point[] = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION: Direction = 'RIGHT';
const DEFAULT_SPEED = 150;

const MobileControls = ({ onDirectionChange }: { onDirectionChange: (dir: Direction) => void }) => (
  <div className="mt-8 grid grid-cols-3 gap-2 md:hidden">
    <div></div>
    <button 
      className="w-16 h-16 bg-gray-700 rounded-lg active:bg-gray-600 flex items-center justify-center text-white touch-none" 
      onPointerDown={(e) => { e.preventDefault(); onDirectionChange('UP'); }} 
      aria-label="Up"
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg>
    </button>
    <div></div>
    <button 
      className="w-16 h-16 bg-gray-700 rounded-lg active:bg-gray-600 flex items-center justify-center text-white touch-none" 
      onPointerDown={(e) => { e.preventDefault(); onDirectionChange('LEFT'); }} 
      aria-label="Left"
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
    </button>
    <button 
      className="w-16 h-16 bg-gray-700 rounded-lg active:bg-gray-600 flex items-center justify-center text-white touch-none" 
      onPointerDown={(e) => { e.preventDefault(); onDirectionChange('DOWN'); }} 
      aria-label="Down"
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
    </button>
    <button 
      className="w-16 h-16 bg-gray-700 rounded-lg active:bg-gray-600 flex items-center justify-center text-white touch-none" 
      onPointerDown={(e) => { e.preventDefault(); onDirectionChange('RIGHT'); }} 
      aria-label="Right"
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
    </button>
  </div>
);

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>({ x: 15, y: 10 });
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const [status, setStatus] = useState<GameStatus>('IDLE');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [settings, setSettings] = useState<GameSettings>({ speed: DEFAULT_SPEED, skin: 'classic' });
  const [showSettings, setShowSettings] = useState(false);

  // Refs for values accessed inside the game loop
  const snakeRef = useRef(snake);
  const directionRef = useRef(direction);
  const statusRef = useRef(status);
  
  useEffect(() => { snakeRef.current = snake; }, [snake]);
  useEffect(() => { directionRef.current = direction; }, [direction]);
  useEffect(() => { statusRef.current = status; }, [status]);

  useEffect(() => {
    const savedHighScore = localStorage.getItem('snakeHighScore');
    if (savedHighScore) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setHighScore(parseInt(savedHighScore, 10));
    }
  }, []);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    let isOnSnake;
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      isOnSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    } while (isOnSnake);
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setStatus('PLAYING');
    setFood(generateFood(INITIAL_SNAKE));
    setShowSettings(false);
  };

  const gameOver = useCallback(() => {
    setStatus('GAME_OVER');
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('snakeHighScore', score.toString());
    }
  }, [score, highScore]);

  const moveSnake = useCallback(() => {
    if (statusRef.current !== 'PLAYING') return;

    const currentSnake = snakeRef.current;
    const head = currentSnake[0];
    const currentDir = directionRef.current;
    
    let x = head.x;
    let y = head.y;

    switch (currentDir) {
      case 'UP': y -= 1; break;
      case 'DOWN': y += 1; break;
      case 'LEFT': x -= 1; break;
      case 'RIGHT': x += 1; break;
    }

    const newHead: Point = { x, y };

    if (
      newHead.x < 0 || 
      newHead.x >= GRID_SIZE || 
      newHead.y < 0 || 
      newHead.y >= GRID_SIZE ||
      currentSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)
    ) {
      gameOver();
      return;
    }

    const newSnake = [newHead, ...currentSnake];
    
    if (newHead.x === food.x && newHead.y === food.y) {
      setScore(s => s + 1);
      setFood(generateFood(newSnake));
    } else {
      newSnake.pop();
    }

    setSnake(newSnake);
  }, [food, generateFood, gameOver]); 

  useEffect(() => {
    const intervalId = setInterval(moveSnake, settings.speed);
    return () => clearInterval(intervalId);
  }, [moveSnake, settings.speed]);

  const handleDirectionChange = useCallback((newDir: Direction) => {
    const currentDir = directionRef.current;
    if (newDir === 'UP' && currentDir === 'DOWN') return;
    if (newDir === 'DOWN' && currentDir === 'UP') return;
    if (newDir === 'LEFT' && currentDir === 'RIGHT') return;
    if (newDir === 'RIGHT' && currentDir === 'LEFT') return;
    setDirection(newDir);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (statusRef.current !== 'PLAYING') return;
      
      const gameKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'];
      if (gameKeys.includes(e.key)) {
        e.preventDefault();
      }

      switch (e.key) {
        case 'ArrowUp': case 'w': case 'W': handleDirectionChange('UP'); break;
        case 'ArrowDown': case 's': case 'S': handleDirectionChange('DOWN'); break;
        case 'ArrowLeft': case 'a': case 'A': handleDirectionChange('LEFT'); break;
        case 'ArrowRight': case 'd': case 'D': handleDirectionChange('RIGHT'); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleDirectionChange]);

  const getCellClass = (isHead: boolean, isSnake: boolean, isFood: boolean) => {
    const { skin } = settings;
    let classes = "w-full h-full ";

    if (skin === 'classic') {
       if (isHead) classes += "bg-green-400 rounded-sm z-10";
       else if (isSnake) classes += "bg-green-600 rounded-sm";
       else if (isFood) classes += "bg-red-500 rounded-full scale-75 shadow-[0_0_10px_rgba(239,68,68,0.8)] animate-pulse";
    } else if (skin === 'neon') {
       if (isHead) classes += "bg-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.8)] z-10";
       else if (isSnake) classes += "bg-fuchsia-500 shadow-[0_0_10px_rgba(217,70,239,0.5)]";
       else if (isFood) classes += "bg-yellow-400 rounded-full shadow-[0_0_15px_rgba(250,204,21,0.8)] animate-pulse";
    } else if (skin === 'retro') {
       if (isHead) classes += "bg-[#0f380f] z-10";
       else if (isSnake) classes += "bg-[#306230]";
       else if (isFood) classes += "bg-[#0f380f] border-2 border-[#8bac0f] rounded-none scale-75"; 
    } else if (skin === 'pixel') {
       if (isHead) classes += "bg-orange-500 border-2 border-yellow-300 z-10";
       else if (isSnake) classes += "bg-orange-700 border border-orange-900";
       else if (isFood) classes += "bg-blue-500 border-2 border-white scale-90 animate-bounce";
    }
    return classes;
  };
  
  const getBoardClass = () => {
      const { skin } = settings;
      if (skin === 'retro') return "relative bg-[#9bbc0f] border-4 border-[#0f380f]";
      if (skin === 'neon') return "relative bg-gray-900 border-4 border-cyan-500 shadow-[0_0_20px_rgba(6,182,212,0.5)]";
      return "relative bg-black border-4 border-gray-700 shadow-2xl";
  };

  return (
    <div className={`flex flex-col items-center justify-center min-h-screen p-4 font-mono select-none ${settings.skin === 'retro' ? 'bg-[#8bac0f] text-[#0f380f]' : 'bg-gray-900 text-white'}`}>
      <div className="flex justify-between items-center w-full max-w-[500px] mb-6">
        <h1 className="text-4xl font-bold tracking-wider">SNAKE</h1>
        <button 
          onClick={() => {
            if (status === 'PLAYING') setStatus('PAUSED');
            setShowSettings(true);
          }}
          className={`px-4 py-2 rounded font-bold ${settings.skin === 'retro' ? 'bg-[#0f380f] text-[#9bbc0f]' : 'bg-gray-700 text-white'}`}
        >
          SETTINGS
        </button>
      </div>
      
      <div className="mb-4 flex justify-between w-full max-w-[500px] px-4">
        <div className="text-xl">Score: <span className={settings.skin === 'neon' ? 'text-fuchsia-400' : ''}>{score}</span></div>
        <div className="text-xl">Best: <span className={settings.skin === 'neon' ? 'text-yellow-400' : ''}>{highScore}</span></div>
      </div>

      <div className={getBoardClass()} style={{ width: 'min(90vw, 500px)', height: 'min(90vw, 500px)' }}>
        <div className="grid w-full h-full" style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`, gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)` }}>
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
            const x = i % GRID_SIZE;
            const y = Math.floor(i / GRID_SIZE);
            const isSnake = snake.some(s => s.x === x && s.y === y);
            const isFood = food.x === x && food.y === y;
            const isHead = snake[0].x === x && snake[0].y === y;
            return <div key={i} className={getCellClass(isHead, isSnake, isFood)}></div>
          })}
        </div>

        {/* Start/GameOver/Pause Overlay */}
        {status !== 'PLAYING' && !showSettings && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm z-20 rounded-lg text-white">
            <h2 className="text-4xl font-bold mb-4">
              {status === 'GAME_OVER' ? 'GAME OVER' : status === 'PAUSED' ? 'PAUSED' : 'READY?'}
            </h2>
            {status === 'GAME_OVER' && <p className="text-xl mb-6 text-gray-300">Final Score: {score}</p>}
            <button 
              onClick={() => {
                if (status === 'PAUSED') setStatus('PLAYING');
                else resetGame();
              }}
              className="px-8 py-3 bg-green-600 hover:bg-green-500 rounded-full font-bold text-xl transition-transform hover:scale-105 active:scale-95 shadow-lg"
            >
              {status === 'GAME_OVER' ? 'PLAY AGAIN' : status === 'PAUSED' ? 'RESUME' : 'START GAME'}
            </button>
          </div>
        )}

        {/* Settings Overlay */}
        {showSettings && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md z-30 rounded-lg text-white p-6">
            <h2 className="text-3xl font-bold mb-6">SETTINGS</h2>
            
            <div className="mb-6 w-full">
              <label className="block mb-2 text-lg">Speed</label>
              <div className="flex justify-between gap-2">
                 {[100, 150, 200].map((s) => (
                   <button 
                     key={s}
                     onClick={() => setSettings(prev => ({ ...prev, speed: s }))}
                     className={`flex-1 py-2 rounded ${settings.speed === s ? 'bg-green-600' : 'bg-gray-700'}`}
                   >
                     {s === 100 ? 'FAST' : s === 150 ? 'NORMAL' : 'SLOW'}
                   </button>
                 ))}
              </div>
            </div>

            <div className="mb-8 w-full">
              <label className="block mb-2 text-lg">Skin</label>
              <div className="grid grid-cols-2 gap-2">
                 {(['classic', 'neon', 'retro', 'pixel'] as Skin[]).map((s) => (
                   <button 
                     key={s}
                     onClick={() => setSettings(prev => ({ ...prev, skin: s }))}
                     className={`py-2 rounded capitalize ${settings.skin === s ? 'bg-blue-600' : 'bg-gray-700'}`}
                   >
                     {s}
                   </button>
                 ))}
              </div>
            </div>

            <button 
              onClick={() => {
                setShowSettings(false);
                if (status === 'PLAYING') {
                   // Resume? Or stay paused? Let's stay paused if was paused, or just close if IDLE.
                   // If we were playing before opening settings, we paused it. 
                   // Ideally we should resume if it was playing, but simpler to let user hit resume.
                }
              }}
              className="px-8 py-2 bg-gray-600 hover:bg-gray-500 rounded-full font-bold"
            >
              CLOSE
            </button>
          </div>
        )}
      </div>
      
      <MobileControls onDirectionChange={handleDirectionChange} />

      <div className={`mt-8 text-center text-sm ${settings.skin === 'retro' ? 'text-[#0f380f] opacity-80' : 'text-gray-500'}`}>
        <p>Free Premium Features Unlocked!</p>
        <p>No Login Required.</p>
      </div>
    </div>
  );
}
