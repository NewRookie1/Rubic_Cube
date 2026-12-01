import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import Cubie from "./Cubie";

export default function Cube3D({ cubies }) {
  return (
    <div style={{ width: "100%", height: "500px" }}>
      <Canvas camera={{ position: [5, 4, 6], fov: 40 }}>
        <ambientLight intensity={1.5} />
        <directionalLight position={[5, 5, 5]} intensity={2} />

        {cubies.map((c) => (
          <Cubie key={c.id} p0={c.p0} position={c.pos} quaternion={c.q} />
        ))}

        <OrbitControls enablePan={false} minDistance={4} maxDistance={10} />
      </Canvas>
    </div>
  );
}