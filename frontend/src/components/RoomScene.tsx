import { Canvas } from "@react-three/fiber";
import { Grid, Line, OrbitControls } from "@react-three/drei";
import type { RangeReading, SimulationSnapshot } from "../types";

type RoomSceneProps = {
  snapshot: SimulationSnapshot | null;
  selectedBeam?: number;
};

function SensorRays({ snapshot }: { snapshot: SimulationSnapshot }) {
  const pose = snapshot.robot.pose;
  return (
    <>
      {snapshot.sensors.range.filter((_, i, readings) => i % Math.max(1, Math.ceil(readings.length / 30)) === 0).map((reading: RangeReading, index: number) => {
        const angle = pose.heading + reading.angle_rad;
        const endX = pose.x + Math.cos(angle) * reading.distance_m;
        const endY = pose.y + Math.sin(angle) * reading.distance_m;
        return (
          <Line
            key={index}
            points={[[pose.x, 0.12, pose.y], [endX, 0.12, endY]]}
            color={reading.hit ? "#f5a65b" : "#38bdf8"}
            lineWidth={reading.hit ? 1.15 : 0.65}
            transparent
            opacity={reading.hit ? 0.78 : 0.34}
          />
        );
      })}
    </>
  );
}

function Robot({ snapshot }: { snapshot: SimulationSnapshot }) {
  const pose = snapshot.robot.pose;
  return (
    <group position={[pose.x, 0.01, pose.y]} rotation={[0, -pose.heading, 0]}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[snapshot.robot.radius_m, snapshot.robot.radius_m, 0.16, 40]} />
        <meshStandardMaterial color="#e9f2f6" metalness={0.28} roughness={0.34} />
      </mesh>
      <mesh position={[0.13, 0.09, 0]} castShadow>
        <boxGeometry args={[0.14, 0.045, 0.10]} />
        <meshStandardMaterial color="#27c6b7" emissive="#0b615b" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0, 0.105, 0]}>
        <cylinderGeometry args={[0.055, 0.055, 0.035, 24]} />
        <meshStandardMaterial color="#263b4b" />
      </mesh>
      <pointLight position={[0.12, 0.16, 0]} color="#27c6b7" intensity={0.35} distance={1.2} />
    </group>
  );
}

function RoomContent({ snapshot, selectedBeam }: { snapshot: SimulationSnapshot; selectedBeam?: number }) {
  const world = snapshot.world;
  const resolution = snapshot.coverage.resolution_m;
  const reading = selectedBeam === undefined ? undefined : snapshot.sensors.range[selectedBeam];
  const pose = snapshot.robot.pose;
  return (
    <>
      <color attach="background" args={["#080d13"]} />
      <ambientLight intensity={0.72} />
      <directionalLight position={[4, 9, 5]} intensity={1.65} castShadow />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[world.width_m / 2, -0.07, world.height_m / 2]} receiveShadow>
        <planeGeometry args={[world.width_m, world.height_m]} />
        <meshStandardMaterial color="#101c27" roughness={0.92} />
      </mesh>
      <Grid
        position={[world.width_m / 2, -0.055, world.height_m / 2]}
        args={[world.width_m, world.height_m]}
        cellSize={resolution}
        sectionSize={1}
        cellColor="#213444"
        sectionColor="#365164"
        fadeDistance={12}
        infiniteGrid={false}
      />
      <mesh position={[world.width_m / 2, 0.17, 0]} castShadow>
        <boxGeometry args={[world.width_m, 0.48, 0.12]} />
        <meshStandardMaterial color="#263746" />
      </mesh>
      <mesh position={[world.width_m / 2, 0.17, world.height_m]} castShadow>
        <boxGeometry args={[world.width_m, 0.48, 0.12]} />
        <meshStandardMaterial color="#263746" />
      </mesh>
      <mesh position={[0, 0.17, world.height_m / 2]} castShadow>
        <boxGeometry args={[0.12, 0.48, world.height_m]} />
        <meshStandardMaterial color="#263746" />
      </mesh>
      <mesh position={[world.width_m, 0.17, world.height_m / 2]} castShadow>
        <boxGeometry args={[0.12, 0.48, world.height_m]} />
        <meshStandardMaterial color="#263746" />
      </mesh>

      {world.obstacles.map((obstacle) => (
        <group key={obstacle.id}>
          <mesh
            position={[
              obstacle.x + obstacle.width / 2,
              0.18,
              obstacle.y + obstacle.height / 2
            ]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[obstacle.width, 0.5, obstacle.height]} />
            <meshStandardMaterial color={obstacle.id === "moving-cart" ? "#b96837" : "#34495a"} roughness={0.78} />
          </mesh>
          <mesh
            position={[
              obstacle.x + obstacle.width / 2,
              0.445,
              obstacle.y + obstacle.height / 2
            ]}
          >
            <boxGeometry args={[obstacle.width * 0.92, 0.018, obstacle.height * 0.92]} />
            <meshStandardMaterial color={obstacle.id === "moving-cart" ? "#ffc482" : "#526a7c"} roughness={0.9} />
          </mesh>
        </group>
      ))}

      <group position={[world.dock.x, -0.055, world.dock.y]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[0.34, 0.34, 0.07, 36]} />
          <meshStandardMaterial color="#1e3946" metalness={0.3} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.18, -0.22]} castShadow>
          <boxGeometry args={[0.38, 0.36, 0.09]} />
          <meshStandardMaterial color="#263e4d" />
        </mesh>
        <mesh position={[0, 0.19, -0.17]}>
          <boxGeometry args={[0.12, 0.035, 0.012]} />
          <meshStandardMaterial color="#27c6b7" emissive="#0b615b" emissiveIntensity={0.8} />
        </mesh>
      </group>

      {snapshot.coverage.cleaned_cells.slice(0, 600).map(([column, row]) => (
        <mesh
          key={column + "-" + row}
          position={[
            (column + 0.5) * resolution,
            -0.058,
            (row + 0.5) * resolution
          ]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[resolution * 0.9, resolution * 0.9]} />
          <meshBasicMaterial color="#1d8b7e" transparent opacity={0.22} />
        </mesh>
      ))}

      {snapshot.navigation.path.length > 1 && (
        <Line points={snapshot.navigation.path.map(([col, row]): [number, number, number] => [
          (col + 0.5) * snapshot.occupancy.resolution_m, 0.04, (row + 0.5) * snapshot.occupancy.resolution_m
        ])} color="#fff4b0" lineWidth={2.2} />
      )}
      {snapshot.navigation.goal && (
        <mesh position={[(snapshot.navigation.goal[0] + 0.5) * snapshot.occupancy.resolution_m, 0.025,
          (snapshot.navigation.goal[1] + 0.5) * snapshot.occupancy.resolution_m]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.14, 0.18, 32]} />
          <meshBasicMaterial color="#fff4b0" />
        </mesh>
      )}
      {snapshot.local_planner.decision?.candidates.map((candidate, i) => (
        <Line key={"dwa-" + i}
          points={candidate.points.map(([x, y]): [number, number, number] => [x, 0.06, y])}
          color={i === snapshot.local_planner.decision?.selected ? "#6ee7a1" : candidate.score === null ? "#f87171" : "#60a5fa"}
          lineWidth={i === snapshot.local_planner.decision?.selected ? 3 : 1}
          transparent opacity={i === snapshot.local_planner.decision?.selected ? 1 : 0.35} />
      ))}
      {snapshot.local_planner.goal && (
        <mesh position={[snapshot.local_planner.goal[0], 0.04, snapshot.local_planner.goal[1]]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.14, 0.18, 32]} />
          <meshBasicMaterial color="#6ee7a1" />
        </mesh>
      )}
      <SensorRays snapshot={snapshot} />
      {reading && <Line points={[[pose.x, 0.19, pose.y], [
        pose.x + Math.cos(pose.heading + reading.angle_rad) * reading.distance_m, 0.19,
        pose.y + Math.sin(pose.heading + reading.angle_rad) * reading.distance_m
      ]]} color="#fff4b0" lineWidth={4} />}
      <Robot snapshot={snapshot} />
      <OrbitControls
        makeDefault
        target={[world.width_m / 2, 0, world.height_m / 2]}
        minDistance={5}
        maxDistance={16}
        maxPolarAngle={Math.PI / 2.08}
      />
    </>
  );
}

export default function RoomScene({ snapshot, selectedBeam }: RoomSceneProps) {
  if (!snapshot) {
    return <div className="scene-loading">Preparing the Python simulation…</div>;
  }

  return (
    <Canvas
      shadows
      dpr={[1, 1.6]}
      camera={{ position: [8.8, 8.6, 9.5], fov: 42, near: 0.1, far: 80 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
    >
      <RoomContent snapshot={snapshot} selectedBeam={selectedBeam} />
    </Canvas>
  );
}
