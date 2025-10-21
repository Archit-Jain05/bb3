// src/data/domainData.ts

// An interface defining the shape of a clickable element
export interface ElementData {
  id: string; // Unique ID for the element, e.g., 'crypto-chest'
  challengeId: string; // The ID that links to the challenge in Data.json
  image: string; // Path to the element's SVG/image, e.g., '/elements/chest.svg'
  position: { top: string; left: string; }; // CSS position
  width?: number;
  height?: number;
}

// An interface defining the shape of a domain's data
export interface DomainData {
  id: 'Crypto' | 'Forensic' | 'General' | 'Osint' | 'Reverse' | 'Stego' | 'Web';
  name: string;
  background: string; // Path to the background SVG
  elements: ElementData[];
}

// The actual data for all your domains
export const domainData: DomainData[] = [
  {
    id: 'Crypto',
    name: 'Cryptography Citadel',
    background: 'top-view-map.svg', // Ensure this file exists in /public/backgrounds
    elements: [
      { id: 'crypto-el-1', challengeId: 'crypto-1', image: 'clickable-chest.svg', position: { top: '30%', left: '25%' }, width: 150, height: 150 },
      { id: 'crypto-el-2', challengeId: 'crypto-2', image: 'sbone.svg', position: { top: '75%', left: '15%' }, width: 100, height: 100 },
      { id: 'crypto-el-3', challengeId: 'crypto-3', image: '/elements/cipher-wheel.svg', position: { top: '50%', left: '50%' }, width: 150, height: 150 },
      { id: 'crypto-el-4', challengeId: 'crypto-4', image: '/elements/rune-stone.svg', position: { top: '20%', left: '70%' }, width: 110, height: 110 },
      { id: 'crypto-el-5', challengeId: 'crypto-5', image: '/elements/locked-codex.svg', position: { top: '80%', left: '85%' }, width: 130, height: 130 },
      { id: 'crypto-el-6', challengeId: 'crypto-6', image: '/elements/enigma-machine.svg', position: { top: '60%', left: '70%' }, width: 140, height: 140 }
    ]
  },
  {
    id: 'Stego',
    name: 'Steganography Swamp',
    background: '/backgrounds/stego-bg.svg',
    elements: [
      { id: 'stego-el-1', challengeId: 'stego-1', image: '/elements/hidden-painting.svg', position: { top: '25%', left: '20%' }, width: 130, height: 130 },
      { id: 'stego-el-2', challengeId: 'stego-2', image: '/elements/audio-wave.svg', position: { top: '80%', left: '30%' }, width: 150, height: 100 },
      { id: 'stego-el-3', challengeId: 'stego-3', image: '/elements/pixelated-gem.svg', position: { top: '40%', left: '55%' }, width: 100, height: 100 },
      { id: 'stego-el-4', challengeId: 'stego-4', image: '/elements/metadata-file.svg', position: { top: '65%', left: '75%' }, width: 110, height: 110 },
      { id: 'stego-el-5', challengeId: 'stego-5', image: '/elements/invisible-ink.svg', position: { top: '15%', left: '80%' }, width: 120, height: 120 },
      { id: 'stego-el-6', challengeId: 'stego-6', image: '/elements/video-reel.svg', position: { top: '85%', left: '60%' }, width: 140, height: 140 }
    ]
  },
  {
    id: 'Web',
    name: 'Web Labyrinth',
    background: '/backgrounds/web-bg.svg',
    elements: [
      { id: 'web-el-1', challengeId: 'web-1', image: '/elements/cookie-jar.svg', position: { top: '20%', left: '15%' }, width: 120, height: 120 },
      { id: 'web-el-2', challengeId: 'web-2', image: '/elements/source-code.svg', position: { top: '70%', left: '25%' }, width: 140, height: 140 },
      { id: 'web-el-3', challengeId: 'web-3', image: '/elements/robot-icon.svg', position: { top: '50%', left: '50%' }, width: 130, height: 130 },
      { id: 'web-el-4', challengeId: 'web-4', image: '/elements/browser-storage.svg', position: { top: '30%', left: '80%' }, width: 110, height: 110 },
      { id: 'web-el-5', challengeId: 'web-5', image: '/elements/network-header.svg', position: { top: '80%', left: '70%' }, width: 150, height: 100 }
    ]
  },
  {
    id: 'Osint',
    name: 'OSINT Observatory',
    background: '/backgrounds/osint-bg.svg',
    elements: [
      { id: 'osint-el-1', challengeId: 'osint-1', image: '/elements/world-map.svg', position: { top: '50%', left: '50%' }, width: 160, height: 160 },
      { id: 'osint-el-2', challengeId: 'osint-2', image: '/elements/social-profile.svg', position: { top: '25%', left: '20%' }, width: 110, height: 110 },
      { id: 'osint-el-3', challengeId: 'osint-3', image: '/elements/archive-clock.svg', position: { top: '75%', left: '80%' }, width: 120, height: 120 },
      { id: 'osint-el-4', challengeId: 'osint-4', image: '/elements/camera-exif.svg', position: { top: '80%', left: '20%' }, width: 130, height: 130 },
      { id: 'osint-el-5', challengeId: 'osint-5', image: '/elements/domain-search.svg', position: { top: '20%', left: '80%' }, width: 120, height: 120 },
      { id: 'osint-el-6', challengeId: 'osint-6', image: '/elements/code-repo.svg', position: { top: '55%', left: '15%' }, width: 140, height: 140 }
    ]
  },
  {
    id: 'Reverse',
    name: 'Reverse Engineering Forge',
    background: '/backgrounds/reverse-bg.svg',
    elements: [
      { id: 'reverse-el-1', challengeId: 'reverse-1', image: '/elements/assembly-code.svg', position: { top: '25%', left: '75%' }, width: 140, height: 140 },
      { id: 'reverse-el-2', challengeId: 'reverse-2', image: '/elements/binary-file.svg', position: { top: '70%', left: '65%' }, width: 120, height: 120 },
      { id: 'reverse-el-3', challengeId: 'reverse-3', image: '/elements/padlock.svg', position: { top: '50%', left: '50%' }, width: 130, height: 130 },
      { id: 'reverse-el-4', challengeId: 'reverse-4', image: '/elements/decompiler.svg', position: { top: '30%', left: '20%' }, width: 150, height: 150 },
      { id: 'reverse-el-5', challengeId: 'reverse-5', image: '/elements/packed-box.svg', position: { top: '80%', left: '30%' }, width: 110, height: 110 }
    ]
  },
  {
    id: 'Forensic',
    name: 'Forensics Lab',
    background: '/backgrounds/forensic-bg.svg',
    elements: [
      { id: 'forensic-el-1', challengeId: 'forensic-1', image: '/elements/disk-image.svg', position: { top: '20%', left: '20%' }, width: 130, height: 130 },
      { id: 'forensic-el-2', challengeId: 'forensic-2', image: '/elements/pcap-file.svg', position: { top: '50%', left: '30%' }, width: 120, height: 120 },
      { id: 'forensic-el-3', challengeId: 'forensic-3', image: '/elements/memory-chip.svg', position: { top: '80%', left: '25%' }, width: 110, height: 110 },
      { id: 'forensic-el-4', challengeId: 'forensic-4', image: '/elements/registry-hive.svg', position: { top: '25%', left: '75%' }, width: 140, height: 140 },
      { id: 'forensic-el-5', challengeId: 'forensic-5', image: '/elements/log-file.svg', position: { top: '55%', left: '70%' }, width: 130, height: 130 },
      { id: 'forensic-el-6', challengeId: 'forensic-6', image: '/elements/file-signature.svg', position: { top: '85%', left: '80%' }, width: 120, height: 120 }
    ]
  },
  {
    id: 'General',
    name: 'General Knowledge Gauntlet',
    background: '/backgrounds/general-bg.svg',
    elements: [
      { id: 'general-el-1', challengeId: 'general-1', image: '/elements/question-mark.svg', position: { top: '10%', left: '10%' }, width: 80, height: 80 },
      { id: 'general-el-2', challengeId: 'general-2', image: '/elements/question-mark.svg', position: { top: '15%', left: '30%' }, width: 80, height: 80 },
      { id: 'general-el-3', challengeId: 'general-3', image: '/elements/question-mark.svg', position: { top: '12%', left: '50%' }, width: 80, height: 80 },
      { id: 'general-el-4', challengeId: 'general-4', image: '/elements/question-mark.svg', position: { top: '18%', left: '70%' }, width: 80, height: 80 },
      { id: 'general-el-5', challengeId: 'general-5', image: '/elements/question-mark.svg', position: { top: '11%', left: '90%' }, width: 80, height: 80 },
      { id: 'general-el-6', challengeId: 'general-6', image: '/elements/question-mark.svg', position: { top: '35%', left: '20%' }, width: 80, height: 80 },
      { id: 'general-el-7', challengeId: 'general-7', image: '/elements/question-mark.svg', position: { top: '40%', left: '40%' }, width: 80, height: 80 },
      { id: 'general-el-8', challengeId: 'general-8', image: '/elements/question-mark.svg', position: { top: '38%', left: '60%' }, width: 80, height: 80 },
      { id: 'general-el-9', challengeId: 'general-9', image: '/elements/question-mark.svg', position: { top: '42%', left: '80%' }, width: 80, height: 80 },
      { id: 'general-el-10', challengeId: 'general-10', image: '/elements/question-mark.svg', position: { top: '60%', left: '10%' }, width: 80, height: 80 },
      { id: 'general-el-11', challengeId: 'general-11', image: '/elements/question-mark.svg', position: { top: '65%', left: '30%' }, width: 80, height: 80 },
      { id: 'general-el-12', challengeId: 'general-12', image: '/elements/question-mark.svg', position: { top: '62%', left: '50%' }, width: 80, height: 80 },
      { id: 'general-el-13', challengeId: 'general-13', image: '/elements/question-mark.svg', position: { top: '68%', left: '70%' }, width: 80, height: 80 },
      { id: 'general-el-14', challengeId: 'general-14', image: '/elements/question-mark.svg', position: { top: '90%', left: '40%' }, width: 80, height: 80 },
      { id: 'general-el-15', challengeId: 'general-15', image: '/elements/question-mark.svg', position: { top: '92%', left: '60%' }, width: 80, height: 80 }
    ]
  }
];