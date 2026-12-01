import { useState, useRef, useCallback, useEffect } from "react";
import Cube from "cubejs";
import { moveInfo, rotPoint, axisQuat, qmul } from "../cube/CubeMoves.js";

function makeInitialCubies() {
  const list = [];
  let id = 0;
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        if (x === 0 && y === 0 && z === 0) continue;
        list.push({ id: id++, p0: [x, y, z], pos: [x, y, z], q: [0, 0, 0, 1] });
      }
    }
  }
  return list;
}

function cloneCubies(cubies) {
  return cubies.map((c) => ({ ...c, p0: [...c.p0], pos: [...c.pos], q: [...c.q] }));
}

function round3(v) {
  return v.map((n) => Math.round(n));
}

export function useCube() {
  const [cubies, setCubies] = useState(makeInitialCubies);
  const [isAnimating, setIsAnimating] = useState(false);
  const [solverReady, setSolverReady] = useState(false);
  const [scrambleText, setScrambleText] = useState("");
  const [solutionText, setSolutionText] = useState("");
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState("Initializing solver...");

  const cubeRef = useRef(new Cube());
  const queueRef = useRef([]);
  const animatingRef = useRef(false);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        Cube.initSolver();
        setSolverReady(true);
        setStatus("Solver ready.");
      } catch (e) {
        setStatus("Solver init failed: " + e.message);
      }
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const applyMoveInstant = useCallback((move) => {
    const info = moveInfo(move);
    setCubies((prev) => {
      return prev.map((c) => {
        if (!info.pred(c.pos)) return c;
        return {
          ...c,
          pos: round3(rotPoint(info.axis, info.total, c.pos)),
          q: qmul(axisQuat(info.axis, info.total), c.q),
        };
      });
    });
    cubeRef.current.move(move);
  }, []);

  const animateMove = useCallback((move) => {
    return new Promise((resolve) => {
      const info = moveInfo(move);
      let startCubies = null;
      setCubies((prev) => {
        startCubies = cloneCubies(prev);
        return prev;
      });
      // ensure startCubies set synchronously
      setTimeout(() => {
        if (!startCubies) startCubies = cloneCubies(cubies);
        setIsAnimating(true);
        animatingRef.current = true;
        const duration = Math.max(200, 220 * info.turns);
        const t0 = performance.now();
        const raf = (now) => {
          const p = Math.min(1, (now - t0) / duration);
          const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          const angle = info.total * eased;
          const next = startCubies.map((c) => {
            const wasAffected = info.pred(c.pos);
            if (!wasAffected) return { ...c, pos: [...c.pos], q: [...c.q] };
            return {
              ...c,
              pos: rotPoint(info.axis, angle, c.pos),
              q: qmul(axisQuat(info.axis, angle), c.q),
            };
          });
          setCubies(next);
          if (p < 1) {
            requestAnimationFrame(raf);
          } else {
            // snap exact
            const final = startCubies.map((c) => {
              if (!info.pred(c.pos)) return { ...c, pos: [...c.pos], q: [...c.q] };
              return {
                ...c,
                pos: round3(rotPoint(info.axis, info.total, c.pos)),
                q: qmul(axisQuat(info.axis, info.total), c.q),
              };
            });
            setCubies(final);
            cubeRef.current.move(move);
            setIsAnimating(false);
            animatingRef.current = false;
            resolve();
          }
        };
        requestAnimationFrame(raf);
      }, 0);
    });
  }, [cubies]);

  const processQueue = useCallback(async () => {
    if (animatingRef.current) return;
    while (queueRef.current.length > 0) {
      const move = queueRef.current.shift();
      await animateMove(move);
    }
  }, [animateMove]);

  const enqueueMoves = useCallback((moves, animate = true, record = true) => {
    const tokens = moves.trim().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return;
    if (record) setHistory((h) => [...h, ...tokens]);
    if (!animate) {
      tokens.forEach((m) => applyMoveInstant(m));
      return;
    }
    queueRef.current.push(...tokens);
    if (!animatingRef.current) processQueue();
  }, [applyMoveInstant, processQueue]);

  const scrambleCube = useCallback(() => {
    if (!solverReady) return;
    const s = Cube.scramble();
    setScrambleText(s);
    setSolutionText("");
    enqueueMoves(s, true, true);
  }, [solverReady, enqueueMoves]);

  const solveCube = useCallback(() => {
    if (!solverReady) return;
    const sol = cubeRef.current.solve();
    setSolutionText(sol);
    enqueueMoves(sol, true, true);
  }, [solverReady, enqueueMoves]);

  const reset = useCallback(() => {
    cubeRef.current = new Cube();
    setCubies(makeInitialCubies());
    setScrambleText("");
    setSolutionText("");
    setHistory([]);
    setStatus("Reset to solved.");
  }, []);

  const loadFacelet = useCallback((str) => {
    if (!solverReady) return false;
    const trimmed = str.trim();
    if (trimmed.length !== 54) {
      setStatus("Facelet string must be 54 chars.");
      return false;
    }
    let cube;
    try {
      cube = Cube.fromString(trimmed);
    } catch {
      setStatus("Invalid facelet string.");
      return false;
    }
    // rebuild via inverse solution
    const sol = cube.solve();
    const inv = Cube.inverse(sol);
    cubeRef.current = new Cube();
    setCubies(makeInitialCubies());
    setScrambleText("");
    setSolutionText(sol);
    // apply inverse instantly
    const tokens = inv.trim().split(/\s+/).filter(Boolean);
    tokens.forEach((m) => applyMoveInstant(m));
    // set logical cube to target
    cubeRef.current = cube;
    setHistory([]);
    setStatus("Loaded facelet state.");
    return true;
  }, [solverReady, applyMoveInstant]);

  const applyMovesString = useCallback((str, animate = true) => {
    enqueueMoves(str, animate, true);
  }, [enqueueMoves]);


  return {
    cubies,
    isAnimating,
    solverReady,
    scramble: scrambleText,
    solution: solutionText,
    history,
    status,
    setStatus,
    actions: { scramble: scrambleCube, solve: solveCube, reset, loadFacelet, applyMovesString, enqueueMoves },
  };
}