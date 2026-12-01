import { useState } from "react";
import Cube3D from "./component/Cube3D";
import { useCube } from "./hooks/useCube";

function App() {
  const cube = useCube();
  const [moveInput, setMoveInput] = useState("");
  const [faceletInput, setFaceletInput] = useState("");

  const busy = cube.isAnimating || !cube.solverReady;

  return (
    <main>
      <h1>CubeX - 3D Rubik's Cube Solver</h1>
      <p className="small">Interactive 3D Rubik's Cube Visualizer with Kociemba solver</p>
      <div className="app-grid">
        <div>
          <Cube3D cubies={cube.cubies} />
          <div className="panel" style={{ marginTop: 8 }}>
            <div className="row">
              <button onClick={cube.actions.scramble} disabled={busy}>Scramble</button>
              <button onClick={cube.actions.solve} disabled={busy}>Solve</button>
              <button onClick={cube.actions.reset} disabled={cube.isAnimating}>Reset</button>
            </div>
            <div className="small">
              {cube.status} {!cube.solverReady && "(loading solver...)"}
            </div>
          </div>
        </div>
        <div>
          <div className="panel">
            <h3>Move Input</h3>
            <textarea
              rows={3}
              value={moveInput}
              onChange={(e) => setMoveInput(e.target.value)}
              placeholder="e.g. R U R' U' F2"
            />
            <div className="row">
              <button
                onClick={() => {
                  cube.actions.applyMovesString(moveInput, true);
                  setMoveInput("");
                }}
                disabled={busy || !moveInput.trim()}
              >
                Apply (animate)
              </button>
              <button
                onClick={() => {
                  cube.actions.applyMovesString(moveInput, false);
                  setMoveInput("");
                }}
                disabled={busy || !moveInput.trim()}
              >
                Apply (instant)
              </button>
            </div>
          </div>
          <div className="panel">
            <h3>Facelet Input (54 chars)</h3>
            <textarea
              rows={3}
              value={faceletInput}
              onChange={(e) => setFaceletInput(e.target.value)}
              placeholder="UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB"
            />
            <button
              onClick={() => cube.actions.loadFacelet(faceletInput)}
              disabled={busy || !faceletInput.trim()}
            >
              Load State
            </button>
          </div>
          <div className="panel">
            <h3>Scramble</h3>
            <div className="small" style={{ wordBreak: "break-all" }}>{cube.scramble || "-"}</div>
            <h3>Solution</h3>
            <div className="small" style={{ wordBreak: "break-all" }}>{cube.solution || "-"}</div>
          </div>
          <div className="panel">
            <h3>Move History</h3>
            <div className="history">{cube.history.join(" ")}</div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default App;