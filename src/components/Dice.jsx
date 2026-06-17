import { useEffect, useRef, useState } from 'react';
import './Dice.css';

const PIP_LAYOUTS = {
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [0, 2], [2, 0], [2, 2]],
  5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]],
  6: [[0, 0], [0, 2], [1, 0], [1, 2], [2, 0], [2, 2]],
};

function DieFace({ value }) {
  const pips = PIP_LAYOUTS[value] || [];
  return (
    <div className="die-grid">
      {[0, 1, 2].map((row) =>
        [0, 1, 2].map((col) => {
          const isPip = pips.some(([r, c]) => r === row && c === col);
          return (
            <div key={`${row}-${col}`} className="die-cell">
              {isPip && <span className="die-pip" />}
            </div>
          );
        })
      )}
    </div>
  );
}

export default function Dice({ values, rolling, onRollComplete }) {
  const [tumbleValues, setTumbleValues] = useState(null);
  const onCompleteRef = useRef(onRollComplete);

  useEffect(() => {
    onCompleteRef.current = onRollComplete;
  }, [onRollComplete]);

  useEffect(() => {
    if (!rolling) {
      return;
    }
    let frame = 0;
    const interval = setInterval(() => {
      frame++;
      setTumbleValues([1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)]);
      if (frame >= 9) {
        clearInterval(interval);
        setTumbleValues(null);
        onCompleteRef.current && onCompleteRef.current();
      }
    }, 80);
    return () => clearInterval(interval);
  }, [rolling]);

  const displayValues = rolling && tumbleValues ? tumbleValues : values;

  return (
    <div className="dice-pair" aria-live="polite" aria-label={`Xúc xắc: ${displayValues[0]} và ${displayValues[1]}`}>
      {displayValues.map((v, i) => (
        <div key={i} className={`die ${rolling ? 'die-rolling' : 'die-settled'}`}>
          <DieFace value={v} />
        </div>
      ))}
    </div>
  );
}
