import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Float, Sphere } from '@react-three/drei';
import * as THREE from 'three';

// Component to create a 3D pie chart segment with enhanced visuals
function PieSegment({ startAngle, endAngle, radius, height, color, userData, isHovered, onClick }) {
  const meshRef = useRef();
  
  // Create the pie segment geometry
  const createPieSegmentGeometry = (startAngle, endAngle, radius, height) => {
    const shape = new THREE.Shape();
    
    // Center point
    shape.moveTo(0, 0);
    
    // Outer arc
    const segments = 32;
    for (let i = 0; i <= segments; i++) {
      const angle = startAngle + (endAngle - startAngle) * (i / segments);
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      shape.lineTo(x, y);
    }
    
    // Close the shape
    shape.lineTo(0, 0);
    
    const extrudeSettings = {
      depth: height,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 3,
      bevelSize: 0.15,
      bevelThickness: 0.15
    };
    
    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  };
  
  const geometry = createPieSegmentGeometry(startAngle, endAngle, radius, height);
  
  // Adjust scale when hovered
  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.scale.set(
        isHovered ? 1.05 : 1,
        isHovered ? 1.05 : 1,
        isHovered ? 1.05 : 1
      );
    }
  });
  
  return (
    <mesh 
      ref={meshRef} 
      geometry={geometry} 
      position={[0, 0, 0]}
      onClick={onClick}
      onPointerOver={() => document.body.style.cursor = 'pointer'}
      onPointerOut={() => document.body.style.cursor = 'auto'}
    >
      <meshStandardMaterial 
        color={color} 
        transparent 
        opacity={0.95}
        metalness={0.5}
        roughness={0.2}
        emissive={color.clone().multiplyScalar(0.2)}
        emissiveIntensity={isHovered ? 0.8 : 0.5}
      />
    </mesh>
  );
}

// Component to create floating particles around the pie chart
function FloatingParticles() {
  const particlesRef = useRef();
  
  // Create particle geometry
  const particleCount = 50;
  const positions = new Float32Array(particleCount * 3);
  
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 10;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
  }
  
  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.x += 0.001;
      particlesRef.current.rotation.y += 0.002;
    }
  });
  
  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial 
        size={0.05} 
        color="#43e97b" 
        transparent 
        opacity={0.7}
        sizeAttenuation
      />
    </points>
  );
}

// Component to create the full 3D pie chart with enhanced visuals
function PieChart3D({ happinessScore, onSegmentClick }) {
  const groupRef = useRef();
  const [hoveredSegment, setHoveredSegment] = useState(null);
  
  // Rotate the pie chart slowly
  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.3;
    }
  });
  
  // Calculate angles for the pie segments
  const happinessAngle = (happinessScore / 10) * Math.PI * 2;
  const remainingAngle = Math.PI * 2 - happinessAngle;
  
  // Determine color based on happiness score with enhanced gradients
  let happinessColor;
  if (happinessScore >= 9) {
    happinessColor = new THREE.Color(0x43e97b); // Vibrant green
  } else if (happinessScore >= 7) {
    happinessColor = new THREE.Color(0x38ef7d); // Bright green
  } else if (happinessScore >= 5) {
    happinessColor = new THREE.Color(0xfbb03b); // Amber
  } else if (happinessScore >= 3) {
    happinessColor = new THREE.Color(0xff9800); // Orange
  } else {
    happinessColor = new THREE.Color(0xff4e8d); // Vibrant red
  }
  
  const remainingColor = new THREE.Color(0x6c757d); // Gray
  
  return (
    <group ref={groupRef}>
      {/* Floating particles for enhanced visual effect */}
      <FloatingParticles />
      
      {/* Happiness segment with glow effect */}
      <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
        <PieSegment 
          startAngle={-Math.PI / 2} 
          endAngle={happinessAngle - Math.PI / 2} 
          radius={2} 
          height={0.6} 
          color={happinessColor}
          isHovered={hoveredSegment === 'happiness'}
          onClick={() => onSegmentClick && onSegmentClick('happiness', happinessScore)}
          onPointerOver={() => setHoveredSegment('happiness')}
          onPointerOut={() => setHoveredSegment(null)}
        />
      </Float>
      
      {/* Remaining segment */}
      <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.8}>
        <PieSegment 
          startAngle={happinessAngle - Math.PI / 2} 
          endAngle={happinessAngle + remainingAngle - Math.PI / 2} 
          radius={2} 
          height={0.6} 
          color={remainingColor}
          isHovered={hoveredSegment === 'remaining'}
          onClick={() => onSegmentClick && onSegmentClick('remaining', 10 - happinessScore)}
          onPointerOver={() => setHoveredSegment('remaining')}
          onPointerOut={() => setHoveredSegment(null)}
        />
      </Float>
      
      {/* Center glowing sphere */}
      <Sphere args={[0.3, 16, 16]} position={[0, 0, 0.3]}>
        <meshStandardMaterial 
          color={happinessColor} 
          emissive={happinessColor} 
          emissiveIntensity={0.8}
          transparent
          opacity={0.8}
        />
      </Sphere>
      
      {/* Center label with happiness score */}
      <Text
        position={[0, 0, 0.8]}
        fontSize={0.6}
        color="white"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.03}
        outlineColor="black"
        fontWeight="bold"
      >
        {happinessScore.toFixed(1)}
      </Text>
      
      {/* Labels with enhanced styling */}
      <Text
        position={[Math.cos(happinessAngle/2 - Math.PI/2) * 2.8, Math.sin(happinessAngle/2 - Math.PI/2) * 2.8, 0.2]}
        fontSize={0.35}
        color={happinessColor}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.02}
        outlineColor="black"
        fontWeight="bold"
      >
        Your Happiness
      </Text>
      
      <Text
        position={[Math.cos(happinessAngle + remainingAngle/2 - Math.PI/2) * 2.8, Math.sin(happinessAngle + remainingAngle/2 - Math.PI/2) * 2.8, 0.2]}
        fontSize={0.35}
        color={remainingColor}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.02}
        outlineColor="black"
        fontWeight="bold"
      >
        Remaining
      </Text>
      
      {/* Decorative rings */}
      <mesh rotation={[Math.PI/2, 0, 0]}>
        <ringGeometry args={[2.3, 2.4, 32]} />
        <meshBasicMaterial color={happinessColor} transparent opacity={0.5} />
      </mesh>
      
      <mesh rotation={[Math.PI/2, 0, happinessAngle]}>
        <ringGeometry args={[2.3, 2.4, 32]} />
        <meshBasicMaterial color={remainingColor} transparent opacity={0.5} />
      </mesh>
    </group>
  );
}

// Main 3D pie chart component with enhanced lighting and effects
export default function Happiness3DPieChart({ happinessScore }) {
  const [selectedSegment, setSelectedSegment] = useState(null);
  const [segmentValue, setSegmentValue] = useState(null);
  
  const handleSegmentClick = (segment, value) => {
    setSelectedSegment(segment);
    setSegmentValue(value);
    
    // Reset after 3 seconds
    setTimeout(() => {
      setSelectedSegment(null);
      setSegmentValue(null);
    }, 3000);
  };
  
  return (
    <div style={{ width: '100%', height: '500px', position: 'relative' }}>
      {/* Segment info display */}
      {selectedSegment && (
        <div style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          background: 'rgba(0, 0, 0, 0.7)',
          color: 'white',
          padding: '10px 15px',
          borderRadius: '8px',
          zIndex: 100,
          backdropFilter: 'blur(5px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          animation: 'fadeIn 0.3s ease-in-out'
        }}>
          <strong>{selectedSegment === 'happiness' ? 'Your Happiness' : 'Remaining'}:</strong> {segmentValue?.toFixed(1)}/10
        </div>
      )}
      
      <Canvas camera={{ position: [0, 5, 12], fov: 50 }}>
        {/* Enhanced lighting setup */}
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1.5} color="#ffffff" />
        <pointLight position={[-10, -10, -10]} intensity={0.8} color="#43e97b" />
        <pointLight position={[0, 10, 0]} intensity={0.6} color="#ff4e8d" />
        
        {/* Spotlight for dramatic effect */}
        <spotLight
          position={[0, 15, 0]}
          angle={0.3}
          penumbra={1}
          intensity={1}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        
        <PieChart3D 
          happinessScore={happinessScore} 
          onSegmentClick={handleSegmentClick}
        />
        
        <OrbitControls 
          enableZoom={true} 
          enablePan={true} 
          enableRotate={true}
          minDistance={5}
          maxDistance={25}
          autoRotate={true}
          autoRotateSpeed={0.5}
        />
      </Canvas>
      
      {/* Instructions */}
      <div style={{
        position: 'absolute',
        bottom: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'rgba(0, 0, 0, 0.5)',
        color: 'white',
        padding: '8px 15px',
        borderRadius: '20px',
        fontSize: '0.9rem',
        backdropFilter: 'blur(5px)',
        border: '1px solid rgba(255, 255, 255, 0.2)'
      }}>
        Drag to rotate • Scroll to zoom • Click segments for details
      </div>
    </div>
  );
}