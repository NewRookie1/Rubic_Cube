export default function Cubie({ p0, position, quaternion }) {
  const [x, y, z] = p0;

  const colors = [
    x === 1 ? "#e53935" : "#171717", // Right
    x === -1 ? "#ff8f00" : "#171717", // Left
    y === 1 ? "#ffffff" : "#171717", // Up
    y === -1 ? "#ffff00" : "#171717", // Down
    z === 1 ? "#00a84f" : "#171717", // Front
    z === -1 ? "#1565c0" : "#171717", // Back
  ];

  return (
    <mesh position={position} quaternion={quaternion}>
      <boxGeometry args={[0.94, 0.94, 0.94]} />
      {colors.map((color, index) => (
        <meshStandardMaterial
          key={index}
          attach={`material-${index}`}
          color={color}
          roughness={0.35}
          metalness={0.05}
        />
      ))}
    </mesh>
  );
}