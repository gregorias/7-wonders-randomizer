'use client';

import React, { useState, useEffect } from 'react';

type Player = {
  id: string;
  name: string;
  isActive: boolean;
};

type Result = {
  playerName: string;
  wonder: string;
};

const BASE_WONDERS = [
  'The Colossus of Rhodes',
  'The Lighthouse of Alexandria',
  'The Temple of Artemis in Ephesus',
  'The Hanging Gardens of Babylon',
  'The Statue of Zeus in Olympia',
  'The Mausoleum of Halicarnassus',
  'The Great Pyramid of Giza',
];

const SevenWondersRandomizer: React.FC = () => {
  const [players, setPlayers] = useState<Player[]>([
    { id: '1', name: 'Player 1', isActive: true },
    { id: '2', name: 'Player 2', isActive: true },
    { id: '3', name: 'Player 3', isActive: true },
    { id: '4', name: '', isActive: false },
    { id: '5', name: '', isActive: false },
    { id: '6', name: '', isActive: false },
    { id: '7', name: '', isActive: false },
  ]);
  const [results, setResults] = useState<Result[]>([]);
  const [hasInitialized, setHasInitialized] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const savedPlayers = localStorage.getItem('7wonders-players');
    if (savedPlayers) {
      try {
        setPlayers(JSON.parse(savedPlayers));
      } catch (e) {
        console.error('Failed to parse saved players', e);
      }
    }
    setHasInitialized(true);
  }, []);

  // Save to localStorage when players change
  useEffect(() => {
    if (hasInitialized) {
      localStorage.setItem('7wonders-players', JSON.stringify(players));
    }
  }, [players, hasInitialized]);

  const handleNameChange = (id: string, name: string) => {
    setPlayers(prev => prev.map(p => (p.id === id ? { ...p, name } : p)));
  };

  const handleToggleActive = (id: string) => {
    setPlayers(prev => prev.map(p => (p.id === id ? { ...p, isActive: !p.isActive } : p)));
  };

  const shuffle = <T,>(array: T[]): T[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  const addPlayer = () => {
    const newId = (players.length + 1).toString();
    setPlayers([...players, { id: newId, name: '', isActive: false }]);
  };

  const removePlayer = (id: string) => {
    if (players.length <= 3) return; // Keep at least 3 for convenience
    setPlayers(players.filter(p => p.id !== id));
  };

  const generate = () => {
    const activePlayers = players.filter(p => p.isActive);
    const validPlayers = activePlayers.filter(p => p.name.trim() !== '');
    
    if (validPlayers.length < 3) {
      alert('You need at least 3 players with names for 7 Wonders.');
      return;
    }

    if (validPlayers.length > BASE_WONDERS.length) {
      alert(`Maximum ${BASE_WONDERS.length} players for the base game wonders.`);
      return;
    }

    const shuffledPlayers = shuffle(validPlayers);
    const shuffledWonders = shuffle(BASE_WONDERS);

    const newResults = shuffledPlayers.map((player, index) => ({
      playerName: player.name,
      wonder: shuffledWonders[index],
    }));

    setResults(newResults);
  };

  if (!hasInitialized) return null;

  const activeCount = players.filter(p => p.isActive).length;

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white shadow-xl rounded-2xl mt-10 border border-gray-100">
      <h1 className="text-4xl font-extrabold mb-2 text-center text-gray-900">7 Wonders</h1>
      <p className="text-center text-gray-500 mb-8 font-medium">Randomizer & Seating</p>
      
      <div className="space-y-3 mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">Players ({activeCount} active)</h2>
          <button 
            onClick={addPlayer}
            className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-1 px-3 rounded-md transition duration-200"
          >
            + Add Slot
          </button>
        </div>
        
        {players.map((player) => (
          <div key={player.id} className="flex items-center space-x-3 group">
            <div className={`flex-1 flex items-center space-x-3 p-2 rounded-xl border transition-all duration-200 ${player.isActive ? 'bg-blue-50 border-blue-200 shadow-sm' : 'bg-gray-50 border-gray-200 opacity-60'}`}>
              <input
                type="checkbox"
                checked={player.isActive}
                onChange={() => handleToggleActive(player.id)}
                className="w-5 h-5 text-blue-600 rounded cursor-pointer focus:ring-blue-500"
              />
              <input
                type="text"
                value={player.name}
                onChange={(e) => handleNameChange(player.id, e.target.value)}
                placeholder="Player name..."
                className="flex-1 bg-transparent border-none focus:ring-0 text-gray-800 font-medium placeholder-gray-400"
              />
            </div>
            <button 
              onClick={() => removePlayer(player.id)}
              className="text-gray-400 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              title="Remove slot"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      <button
        onClick={generate}
        disabled={activeCount < 3}
        className={`w-full font-bold py-4 px-6 rounded-xl transition-all duration-200 shadow-lg transform active:scale-[0.98] ${
          activeCount >= 3 
            ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white' 
            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
        }`}
      >
        {activeCount < 3 ? 'Need at least 3 players' : 'Generate Results'}
      </button>

      {results.length > 0 && (
        <div className="mt-12 pt-8 border-t border-gray-100">
          <div className="flex justify-between items-end mb-6">
            <h2 className="text-2xl font-black text-gray-900">Seating Plan</h2>
            <button 
              onClick={() => setResults([])}
              className="text-xs text-gray-400 hover:text-gray-600 uppercase tracking-widest font-bold"
            >
              Clear
            </button>
          </div>
          <div className="space-y-4">
            {results.map((result, index) => (
              <div key={index} className="flex items-center justify-between bg-white p-5 rounded-2xl border border-gray-100 shadow-md hover:shadow-lg transition-shadow">
                <div className="flex items-center space-x-5">
                  <span className="flex items-center justify-center w-10 h-10 bg-indigo-600 text-white rounded-xl font-black text-lg shadow-inner">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm text-gray-400 font-bold uppercase tracking-tight">Player</p>
                    <p className="text-xl font-extrabold text-gray-800 leading-none">{result.playerName}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-indigo-500 font-black uppercase tracking-widest mb-1">Wonder</p>
                  <p className="text-lg font-bold text-indigo-900 italic leading-none">{result.wonder}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 bg-amber-50 p-4 rounded-xl border border-amber-100">
            <p className="text-sm text-amber-800 text-center font-medium">
              Players are seated in order from <span className="font-bold">1 to {results.length}</span> clockwise.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SevenWondersRandomizer;
