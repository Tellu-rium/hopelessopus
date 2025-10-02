// M2SelectPlace.jsx
import React, { useState, useEffect } from "react";
import Confetti from "react-confetti";
import { motion, AnimatePresence } from "framer-motion";
import { BsTrash } from "react-icons/bs";

/* ---------- Constants ---------- */
const hiddenMapping = { red: 2, blue: 5, green: 7, yellow: 3, purple: 4, orange: 6 };

const colorPalette = {
  red: { label: "Red", bg: "from-red-500 to-red-600", text: "text-white" },
  blue: { label: "Blue", bg: "from-blue-500 to-blue-600", text: "text-white" },
  green: { label: "Green", bg: "from-green-500 to-green-600", text: "text-white" },
  yellow: { label: "Yellow", bg: "from-yellow-400 to-yellow-500", text: "text-gray-800" },
  purple: { label: "Purple", bg: "from-purple-500 to-purple-600", text: "text-white" },
  orange: { label: "Orange", bg: "from-orange-400 to-orange-500", text: "text-white" },
};

const equations = [
  { id: "c1", expected: ["red", "blue", "green"], total: 14, label: "Primary Colors" },
  { id: "c2", expected: ["blue", "yellow", "purple"], total: 12, label: "Cool Tones" },
  { id: "c3", expected: ["green", "yellow", "orange"], total: 16, label: "Nature Colors" },
  { id: "c4", expected: ["red", "purple", "orange"], total: 12, label: "Warm Mix" },
  { id: "c5", expected: ["blue", "green", "purple"], total: 16, label: "Jewel Tones" },
  { id: "c6", expected: ["red", "yellow", "blue"], total: 10, label: "Primary Mix" },
  { id: "c7", expected: ["green", "purple", "orange"], total: 17, label: "Deep Colors" },
];

const computeCakeValue = (cake) =>
  cake.expected.reduce((s, k) => s + (hiddenMapping[k] || 0), 0);

/* ---------- Cake Visual ---------- */
function CakeVisual({ cake, small = false, highlight = false }) {
  return (
    <div
      className={`flex flex-col items-center ${small ? "text-xs" : "text-sm"} ${
        highlight ? "ring-2 ring-blue-400 rounded-lg" : ""
      }`}
    >
      <div className="relative flex flex-col-reverse items-center">
        {cake.expected.map((colorKey, idx) => {
          const width = small ? 60 - idx * 8 : 120 - idx * 16;
          const height = small ? 18 - idx * 2 : 36 - idx * 4;
          const cp = colorPalette[colorKey];
          const bgClass = cp ? `bg-gradient-to-br ${cp.bg}` : "bg-gray-300";
          const textClass = cp ? cp.text : "text-black";
          return (
            <div
              key={idx}
              className={`rounded-t-lg flex items-center justify-center font-bold ${bgClass} ${textClass}`}
              style={{
                width: `${width}px`,
                height: `${height}px`,
                marginBottom: idx < cake.expected.length - 1 ? `-${Math.round(height * 0.36)}px` : "0",
                border: "2px solid rgba(255,255,255,0.7)",
                boxShadow: "0 4px 8px rgba(0,0,0,0.06)",
              }}
            >
              {colorKey[0].toUpperCase()}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Main Component ---------- */
export default function M2SelectPlace() {
  const [placed, setPlaced] = useState({});
  const [pieces, setPieces] = useState([]);
  const [selected, setSelected] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [width, setWidth] = useState(window.innerWidth);
  const [height, setHeight] = useState(window.innerHeight);
  const [allCakes, setAllCakes] = useState([]);

  useEffect(() => {
    const resize = () => {
      setWidth(window.innerWidth);
      setHeight(window.innerHeight);
    };
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  useEffect(() => {
    resetGame();
  }, []);

  const handleTrayClick = (cakeId) => {
    if (selected === cakeId) setSelected(null);
    else setSelected(cakeId);
  };

  const handleSlotClick = (slotId) => {
    if (!selected) return;
    const cakeId = selected;

    setPlaced((prev) => {
      const newPlaced = { ...prev };
      const prevCake = prev[slotId];

      newPlaced[slotId] = cakeId;

      setPieces((prevPieces) => {
        let next = prevPieces.filter((p) => p !== cakeId);
        if (prevCake) next = [...next, prevCake];
        return next;
      });

      return newPlaced;
    });

    setSelected(null);
  };

  const checkAnswers = () => {
    const allFilled = equations.every((eq) => !!placed[eq.id]);
    if (!allFilled) {
      alert("Please fill all slots first.");
      return;
    }

    const allCorrect = equations.every((eq) => {
      const cakeId = placed[eq.id];
      const cake = allCakes.find((c) => c.id === cakeId);
      return cake && computeCakeValue(cake) === eq.total;
    });

    if (allCorrect) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 5000);
    } else {
      alert("Some placements are incorrect — try again!");
    }
  };

  const resetGame = () => {
    const shuffled = [...equations].sort(() => Math.random() - 0.5);
    const newPlaced = {};
    const trayPieces = [];

    // --- First slot: 2 layers same color
    const firstSlot = equations[0].id;
    const cake1 = shuffled[0];
    const modifiedCake1 = {
      ...cake1,
      id: cake1.id,
      expected: [cake1.expected[0], cake1.expected[0], cake1.expected[2]],
    };
    newPlaced[firstSlot] = modifiedCake1.id;

    // --- Second slot: set another easy combination (like 2 layers same)
    const secondSlot = equations[1].id;
    const cake2 = shuffled[1];
    const modifiedCake2 = {
      ...cake2,
      id: cake2.id,
      expected: [cake2.expected[0], cake2.expected[0], cake2.expected[2]],
    };
    newPlaced[secondSlot] = modifiedCake2.id;

    // --- Remaining cakes go to tray
    for (let i = 2; i < shuffled.length; i++) {
      trayPieces.push(shuffled[i].id);
    }

    // --- Add 1 extra cake not part of slots
    const extraCake = { ...shuffled[shuffled.length - 1], id: "extra-" + shuffled[shuffled.length - 1].id };
    trayPieces.push(extraCake.id);

    setPlaced(newPlaced);
    setPieces(trayPieces);
    setAllCakes([modifiedCake1, modifiedCake2, ...shuffled.slice(2), extraCake]);
    setSelected(null);
    setShowConfetti(false);
  };

  return (
    <div className="min-h-screen p-8 bg-gradient-to-br from-pink-50 to-blue-50">
      <div className="max-w-6xl mx-auto text-center mb-6">
        <h1 className="text-3xl font-bold">🎂 Cake Matching — Select & Place</h1>
        <p className="text-sm text-slate-600 mt-2">
          Click a cake in the tray, then click a slot to place it. Swap by clicking a filled slot.
        </p>
      </div>

      {/* Slots */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-6xl mx-auto mb-8">
        {equations.map((slot) => (
          <div
            key={slot.id}
            onClick={() => handleSlotClick(slot.id)}
            className={`bg-white/90 p-4 rounded-2xl shadow flex flex-col items-center justify-between min-h-[180px] cursor-pointer transition ${
              selected ? "hover:ring-2 hover:ring-blue-400" : ""
            }`}
          >
            <div className="w-full">
              <div className="text-sm font-semibold text-slate-700 mb-2 text-center">{slot.label}</div>

              {placed[slot.id] ? (
                <div className="flex items-center justify-center mb-3">
                  <CakeVisual cake={allCakes.find((c) => c.id === placed[slot.id])} />
                </div>
              ) : (
                <div className="h-[72px] mb-3 flex items-center justify-center text-gray-400">Empty</div>
              )}

              <div className="text-xs text-slate-600 text-center">
                Target: <span className="font-bold">{slot.total}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tray */}
      <div className="max-w-6xl mx-auto bg-white/80 p-4 rounded-2xl shadow mb-6">
        <div className="mb-3 text-sm font-medium text-slate-700 text-center">Tray — Click to select</div>
        <div className="flex flex-wrap gap-4 p-3 min-h-[84px] items-center justify-center">
          {pieces.map((id) => {
            const cake = allCakes.find((c) => c.id === id);
            return (
              <div
                key={id}
                onClick={() => handleTrayClick(id)}
                className={`p-2 rounded-lg cursor-pointer transition ${
                  selected === id ? "ring-2 ring-blue-400" : "hover:bg-gray-100"
                }`}
              >
                <CakeVisual cake={cake} small highlight={selected === id} />
                <div className="text-center text-xs mt-1">Value: {computeCakeValue(cake)}</div>
              </div>
            );
          })}
          {pieces.length === 0 && <div className="text-sm text-gray-500">No pieces in tray</div>}
        </div>
      </div>

      {/* Actions */}
      <div className="max-w-6xl mx-auto flex justify-center gap-4">
        <button
          onClick={checkAnswers}
          className="px-6 py-2 rounded-lg bg-emerald-500 text-white font-semibold shadow hover:bg-emerald-600"
        >
          Check Answers
        </button>
        <button
          onClick={resetGame}
          className="px-6 py-2 rounded-lg bg-gray-100 font-medium shadow hover:bg-gray-200 flex items-center gap-2"
        >
          <BsTrash /> Reset
        </button>
      </div>

      {/* Confetti */}
      <AnimatePresence>
        {showConfetti && (
          <motion.div initial={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 pointer-events-none z-50">
            <Confetti width={width} height={height} recycle={false} numberOfPieces={400} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
