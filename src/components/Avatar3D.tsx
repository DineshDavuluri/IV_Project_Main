import { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Box, Sphere, Cylinder, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

interface Avatar3DProps {
  isDemo?: boolean;
  exerciseType?: string;
  enableAR?: boolean;
}

// Muscular gym body avatar with enhanced animations
const GymBodyAvatar = ({ isDemo = false, exerciseType = 'idle' }: { isDemo?: boolean; exerciseType?: string }) => {
  const groupRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Mesh>(null);
  const [animationPhase, setAnimationPhase] = useState(0);

  useFrame((state) => {
    if (!groupRef.current) return;

    const time = state.clock.getElapsedTime();
    setAnimationPhase(time);

    // Enhanced exercise animations
    if (exerciseType === 'push-ups') {
      const pushUpCycle = Math.sin(time * 1.5) * 0.4;
      const armRotation = pushUpCycle * 0.5;
      
      // Body movement
      groupRef.current.position.y = -0.3 + pushUpCycle * 0.2;
      groupRef.current.rotation.x = pushUpCycle * 0.15;
      
      // Arm movements
      if (leftArmRef.current) leftArmRef.current.rotation.z = Math.PI / 6 + armRotation;
      if (rightArmRef.current) rightArmRef.current.rotation.z = -Math.PI / 6 - armRotation;
      
    } else if (exerciseType === 'squats') {
      const squatCycle = Math.sin(time * 1.2) * 0.5;
      
      // Body squat movement
      groupRef.current.position.y = -0.2 + squatCycle * 0.3;
      groupRef.current.scale.y = 1 - squatCycle * 0.08;
      
      // Leg bend simulation
      if (leftLegRef.current) leftLegRef.current.rotation.x = squatCycle * 0.3;
      if (rightLegRef.current) rightLegRef.current.rotation.x = squatCycle * 0.3;
      
      // Arms for balance
      if (leftArmRef.current) leftArmRef.current.rotation.z = Math.PI / 8 + squatCycle * 0.2;
      if (rightArmRef.current) rightArmRef.current.rotation.z = -Math.PI / 8 - squatCycle * 0.2;
      
    } else if (exerciseType === 'jumping-jacks') {
      const jumpCycle = Math.sin(time * 2.5) * 0.6;
      
      // Jumping motion
      groupRef.current.position.y = Math.abs(jumpCycle) * 0.3;
      
      // Arms and legs spread
      if (leftArmRef.current) leftArmRef.current.rotation.z = Math.PI / 4 + jumpCycle * 0.4;
      if (rightArmRef.current) rightArmRef.current.rotation.z = -Math.PI / 4 - jumpCycle * 0.4;
      if (leftLegRef.current) leftLegRef.current.rotation.z = jumpCycle * 0.2;
      if (rightLegRef.current) rightLegRef.current.rotation.z = -jumpCycle * 0.2;
      
    } else {
      // Enhanced idle - breathing and subtle movement
      const breathe = Math.sin(time * 0.8) * 0.015;
      const sway = Math.sin(time * 0.3) * 0.01;
      
      groupRef.current.scale.y = 1 + breathe;
      groupRef.current.rotation.y = sway;
      
      // Subtle arm movement
      if (leftArmRef.current) leftArmRef.current.rotation.z = Math.PI / 8 + breathe;
      if (rightArmRef.current) rightArmRef.current.rotation.z = -Math.PI / 8 - breathe;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Head */}
      <Sphere position={[0, 2.1, 0]} args={[0.32]}>
        <meshStandardMaterial color="#d4a574" roughness={0.8} />
      </Sphere>

      {/* Neck */}
      <Cylinder position={[0, 1.8, 0]} args={[0.12, 0.12, 0.2]}>
        <meshStandardMaterial color="#d4a574" roughness={0.8} />
      </Cylinder>

      {/* Enhanced Muscular Torso - Bodybuilder physique */}
      <RoundedBox ref={torsoRef} position={[0, 1.0, 0]} args={[1.2, 1.6, 0.8]} radius={0.12}>
        <meshStandardMaterial color="#1e40af" roughness={0.5} metalness={0.15} />
      </RoundedBox>

      {/* Enhanced chest definition - Pectoral muscles */}
      <Box position={[-0.25, 1.4, 0.35]} args={[0.35, 0.3, 0.2]} rotation={[0, 0, -0.1]}>
        <meshStandardMaterial color="#1d4ed8" roughness={0.6} metalness={0.1} />
      </Box>
      <Box position={[0.25, 1.4, 0.35]} args={[0.35, 0.3, 0.2]} rotation={[0, 0, 0.1]}>
        <meshStandardMaterial color="#1d4ed8" roughness={0.6} metalness={0.1} />
      </Box>

      {/* Abdominal muscles - Six pack */}
      <Box position={[0, 0.8, 0.35]} args={[0.6, 0.8, 0.15]}>
        <meshStandardMaterial color="#1d4ed8" roughness={0.7} />
      </Box>
      <Box position={[-0.15, 0.9, 0.4]} args={[0.12, 0.15, 0.1]}>
        <meshStandardMaterial color="#1e40af" roughness={0.6} />
      </Box>
      <Box position={[0.15, 0.9, 0.4]} args={[0.12, 0.15, 0.1]}>
        <meshStandardMaterial color="#1e40af" roughness={0.6} />
      </Box>
      <Box position={[-0.15, 0.7, 0.4]} args={[0.12, 0.15, 0.1]}>
        <meshStandardMaterial color="#1e40af" roughness={0.6} />
      </Box>
      <Box position={[0.15, 0.7, 0.4]} args={[0.12, 0.15, 0.1]}>
        <meshStandardMaterial color="#1e40af" roughness={0.6} />
      </Box>
      <Box position={[-0.15, 0.5, 0.4]} args={[0.12, 0.15, 0.1]}>
        <meshStandardMaterial color="#1e40af" roughness={0.6} />
      </Box>
      <Box position={[0.15, 0.5, 0.4]} args={[0.12, 0.15, 0.1]}>
        <meshStandardMaterial color="#1e40af" roughness={0.6} />
      </Box>

      {/* Enhanced Left Arm Group - Bodybuilder arms */}
      <group ref={leftArmRef} position={[-0.8, 1.4, 0]}>
        {/* Enhanced Shoulder (deltoid) */}
        <Sphere position={[0, 0.1, 0]} args={[0.22]}>
          <meshStandardMaterial color="#d4a574" roughness={0.7} metalness={0.05} />
        </Sphere>
        {/* Enhanced Upper arm (massive bicep) */}
        <Cylinder position={[0, -0.2, 0]} args={[0.18, 0.15, 0.7]} rotation={[0, 0, Math.PI / 6]}>
          <meshStandardMaterial color="#d4a574" roughness={0.7} />
        </Cylinder>
        {/* Bicep peak definition */}
        <Sphere position={[0.1, -0.1, 0.1]} args={[0.12]}>
          <meshStandardMaterial color="#c4956d" roughness={0.8} />
        </Sphere>
        {/* Enhanced Forearm */}
        <Cylinder position={[-0.2, -0.8, 0]} args={[0.11, 0.09, 0.6]} rotation={[0, 0, Math.PI / 4]}>
          <meshStandardMaterial color="#d4a574" roughness={0.8} />
        </Cylinder>
        {/* Enhanced Hand */}
        <Sphere position={[-0.4, -1.1, 0]} args={[0.09]}>
          <meshStandardMaterial color="#d4a574" roughness={0.8} />
        </Sphere>
      </group>

      {/* Enhanced Right Arm Group - Bodybuilder arms */}
      <group ref={rightArmRef} position={[0.8, 1.4, 0]}>
        {/* Enhanced Shoulder (deltoid) */}
        <Sphere position={[0, 0.1, 0]} args={[0.22]}>
          <meshStandardMaterial color="#d4a574" roughness={0.7} metalness={0.05} />
        </Sphere>
        {/* Enhanced Upper arm (massive bicep) */}
        <Cylinder position={[0, -0.2, 0]} args={[0.18, 0.15, 0.7]} rotation={[0, 0, -Math.PI / 6]}>
          <meshStandardMaterial color="#d4a574" roughness={0.7} />
        </Cylinder>
        {/* Bicep peak definition */}
        <Sphere position={[-0.1, -0.1, 0.1]} args={[0.12]}>
          <meshStandardMaterial color="#c4956d" roughness={0.8} />
        </Sphere>
        {/* Enhanced Forearm */}
        <Cylinder position={[0.2, -0.8, 0]} args={[0.11, 0.09, 0.6]} rotation={[0, 0, -Math.PI / 4]}>
          <meshStandardMaterial color="#d4a574" roughness={0.8} />
        </Cylinder>
        {/* Enhanced Hand */}
        <Sphere position={[0.4, -1.1, 0]} args={[0.09]}>
          <meshStandardMaterial color="#d4a574" roughness={0.8} />
        </Sphere>
      </group>

      {/* Enhanced Left Leg Group - Massive quadriceps */}
      <group ref={leftLegRef} position={[-0.35, 0.1, 0]}>
        {/* Enhanced Thigh (massive quadriceps) */}
        <Cylinder position={[0, -0.4, 0]} args={[0.22, 0.18, 0.9]}>
          <meshStandardMaterial color="#1e40af" roughness={0.5} metalness={0.1} />
        </Cylinder>
        {/* Quadriceps definition */}
        <Box position={[0, -0.3, 0.15]} args={[0.35, 0.6, 0.1]}>
          <meshStandardMaterial color="#1d4ed8" roughness={0.6} />
        </Box>
        {/* Enhanced Calf */}
        <Cylinder position={[0, -1.1, 0]} args={[0.14, 0.11, 0.7]}>
          <meshStandardMaterial color="#d4a574" roughness={0.7} />
        </Cylinder>
        {/* Calf muscle definition */}
        <Sphere position={[0, -1.0, 0.08]} args={[0.1]}>
          <meshStandardMaterial color="#c4956d" roughness={0.8} />
        </Sphere>
        {/* Enhanced Foot */}
        <RoundedBox position={[0, -1.6, 0.12]} args={[0.2, 0.14, 0.4]} radius={0.06}>
          <meshStandardMaterial color="#1f2937" roughness={0.9} />
        </RoundedBox>
      </group>

      {/* Enhanced Right Leg Group - Massive quadriceps */}
      <group ref={rightLegRef} position={[0.35, 0.1, 0]}>
        {/* Enhanced Thigh (massive quadriceps) */}
        <Cylinder position={[0, -0.4, 0]} args={[0.22, 0.18, 0.9]}>
          <meshStandardMaterial color="#1e40af" roughness={0.5} metalness={0.1} />
        </Cylinder>
        {/* Quadriceps definition */}
        <Box position={[0, -0.3, 0.15]} args={[0.35, 0.6, 0.1]}>
          <meshStandardMaterial color="#1d4ed8" roughness={0.6} />
        </Box>
        {/* Enhanced Calf */}
        <Cylinder position={[0, -1.1, 0]} args={[0.14, 0.11, 0.7]}>
          <meshStandardMaterial color="#d4a574" roughness={0.7} />
        </Cylinder>
        {/* Calf muscle definition */}
        <Sphere position={[0, -1.0, 0.08]} args={[0.1]}>
          <meshStandardMaterial color="#c4956d" roughness={0.8} />
        </Sphere>
        {/* Enhanced Foot */}
        <RoundedBox position={[0, -1.6, 0.12]} args={[0.2, 0.14, 0.4]} radius={0.06}>
          <meshStandardMaterial color="#1f2937" roughness={0.9} />
        </RoundedBox>
      </group>
    </group>
  );
};

// Enhanced AR Integration with Space Detection
const AROverlay = ({ enableAR }: { enableAR: boolean }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [spaceDetected, setSpaceDetected] = useState(false);
  const [arPosition, setARPosition] = useState({ x: 50, y: 50 });

  useEffect(() => {
    if (!enableAR) return;

    let mounted = true;
    let animationFrame: number;

    const initAR = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            width: 1280, 
            height: 720,
            facingMode: 'environment' // Use back camera for AR
          } 
        });
        
        if (mounted && videoRef.current) {
          videoRef.current.srcObject = stream;
          
          // Start space detection when video loads
          videoRef.current.onloadedmetadata = () => {
            detectOpenSpace();
          };
        }
      } catch (error) {
        console.error('AR camera access failed:', error);
      }
    };

    const detectOpenSpace = () => {
      if (!videoRef.current || !canvasRef.current) return;
      
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const video = videoRef.current;
      
      // Set canvas size to match video
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      
      const analyzeFrame = () => {
        if (!mounted) return;
        
        ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = ctx?.getImageData(0, 0, canvas.width, canvas.height);
        
        if (imageData) {
          // Simple edge detection for open space
          const edges = detectEdges(imageData);
          const openSpaceArea = findOpenSpace(edges, canvas.width, canvas.height);
          
          if (openSpaceArea) {
            setSpaceDetected(true);
            setARPosition({
              x: (openSpaceArea.x / canvas.width) * 100,
              y: (openSpaceArea.y / canvas.height) * 100
            });
          } else {
            setSpaceDetected(false);
          }
        }
        
        animationFrame = requestAnimationFrame(analyzeFrame);
      };
      
      analyzeFrame();
    };

    // Simple edge detection algorithm
    const detectEdges = (imageData: ImageData) => {
      const data = imageData.data;
      const width = imageData.width;
      const height = imageData.height;
      const edges = new Uint8Array(width * height);
      
      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const idx = (y * width + x) * 4;
          const gray = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
          
          // Sobel operator for edge detection
          const gx = -data[((y-1)*width + x-1)*4] + data[((y-1)*width + x+1)*4] +
                    -2*data[(y*width + x-1)*4] + 2*data[(y*width + x+1)*4] +
                    -data[((y+1)*width + x-1)*4] + data[((y+1)*width + x+1)*4];
          
          const gy = -data[((y-1)*width + x-1)*4] - 2*data[((y-1)*width + x)*4] - data[((y-1)*width + x+1)*4] +
                     data[((y+1)*width + x-1)*4] + 2*data[((y+1)*width + x)*4] + data[((y+1)*width + x+1)*4];
          
          const magnitude = Math.sqrt(gx*gx + gy*gy);
          edges[y * width + x] = magnitude > 50 ? 255 : 0;
        }
      }
      
      return edges;
    };

    // Find open space (area with fewer edges)
    const findOpenSpace = (edges: Uint8Array, width: number, height: number) => {
      const blockSize = 64;
      let minEdges = Infinity;
      let bestArea = null;
      
      for (let y = 0; y < height - blockSize; y += blockSize/2) {
        for (let x = 0; x < width - blockSize; x += blockSize/2) {
          let edgeCount = 0;
          
          for (let by = y; by < y + blockSize && by < height; by++) {
            for (let bx = x; bx < x + blockSize && bx < width; bx++) {
              if (edges[by * width + bx] > 0) edgeCount++;
            }
          }
          
          if (edgeCount < minEdges && edgeCount < blockSize * blockSize * 0.1) {
            minEdges = edgeCount;
            bestArea = { x: x + blockSize/2, y: y + blockSize/2 };
          }
        }
      }
      
      return bestArea;
    };

    initAR();

    return () => {
      mounted = false;
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
      }
    };
  }, [enableAR]);

  if (!enableAR) return null;

  return (
    <div className="absolute inset-0 z-0">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-full h-full object-cover"
        style={{ transform: 'scaleX(-1)' }}
      />
      <canvas
        ref={canvasRef}
        className="hidden"
      />
      
      {/* AR Space Detection Indicator */}
      {spaceDetected && (
        <div 
          className="absolute w-8 h-8 border-2 border-green-400 rounded-full bg-green-400/20 animate-pulse"
          style={{
            left: `${arPosition.x}%`,
            top: `${arPosition.y}%`,
            transform: 'translate(-50%, -50%)'
          }}
        >
          <div className="w-full h-full rounded-full bg-green-400/40"></div>
        </div>
      )}
      
      {/* Status Indicator */}
      <div className="absolute top-4 right-4 z-20">
        <div className={`px-3 py-2 rounded-lg text-sm backdrop-blur-sm ${
          spaceDetected 
            ? 'bg-green-500/60 text-white' 
            : 'bg-yellow-500/60 text-white'
        }`}>
          {spaceDetected ? 'Open Space Detected 🎯' : 'Scanning for Open Space 🔍'}
        </div>
      </div>
    </div>
  );
};

export const Avatar3D = ({ isDemo = false, exerciseType = 'idle', enableAR = false }: Avatar3DProps) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className="w-full h-full min-h-[400px] bg-gradient-to-b from-background/50 to-background rounded-lg overflow-hidden flex items-center justify-center">
        <div className="text-center p-8">
          <div className="text-4xl mb-4">💪</div>
          <p className="text-muted-foreground">Gym Avatar temporarily unavailable</p>
          <p className="text-sm text-muted-foreground mt-2">WebGL or AR context issue - refreshing may help</p>
        </div>
      </div>
    );
  }

  try {
    return (
      <div className="relative w-full h-full min-h-[400px] bg-gradient-to-b from-background/50 to-background rounded-lg overflow-hidden">
        <AROverlay enableAR={enableAR} />
        <div className={enableAR ? "relative z-10 bg-transparent" : ""}>
          <Canvas 
            camera={{ position: [3, 3, 6], fov: 45 }} 
            style={{ background: enableAR ? 'transparent' : undefined }}
          >
            <ambientLight intensity={0.7} />
            <directionalLight 
              position={[12, 15, 8]} 
              intensity={1.2}
              castShadow
              shadow-mapSize-width={2048}
              shadow-mapSize-height={2048}
            />
            <pointLight position={[-8, 8, -8]} intensity={0.4} color="#fbbf24" />
            <spotLight 
              position={[5, 10, 5]} 
              intensity={0.8} 
              angle={0.3} 
              penumbra={0.1}
              castShadow
            />
            
            <GymBodyAvatar isDemo={isDemo} exerciseType={exerciseType} />
            
            {/* Gym floor */}
            {!enableAR && (
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]} receiveShadow>
                <planeGeometry args={[12, 12]} />
                <meshStandardMaterial 
                  color="#374151" 
                  roughness={0.8}
                  metalness={0.1}
                  transparent 
                  opacity={0.4} 
                />
              </mesh>
            )}
            
            <OrbitControls 
              enablePan={false}
              enableZoom={true}
              maxPolarAngle={Math.PI / 2}
              minDistance={4}
              maxDistance={12}
              autoRotate={isDemo}
              autoRotateSpeed={0.5}
            />
          </Canvas>
        </div>
        
        {enableAR && (
          <div className="absolute top-4 left-4 z-20">
            <div className="bg-black/60 text-white px-3 py-2 rounded-lg text-sm backdrop-blur-sm">
              AR Mode Active 💪
            </div>
          </div>
        )}
      </div>
    );
  } catch (error) {
    console.error('Avatar3D error:', error);
    setHasError(true);
    return null;
  }
};