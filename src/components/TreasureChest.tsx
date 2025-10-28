"use client";
import { motion } from "framer-motion";
import "./TreasureChest.css";

interface TreasureChestProps {
  points?: number;
  players?: number;
  visible?: boolean;
}

export default function TreasureChest({
  points = 100,
  players = 0,
  visible = false,
}: TreasureChestProps) {

  if (!visible) return null; // Hide when not triggered ✅

  return (
    <>
      {/* Points Popup - Top Left */}
      <motion.div
        className="points-popup"
        initial={{ opacity: 0, y: -20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 120 }}
      >
        ✨ <strong> Points</strong>
      </motion.div>

      {/* Players Popup - Top Right */}
      <motion.div
        className="players-popup"
        initial={{ opacity: 0, y: -20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 120, delay: 0.1 }}
      >
        <span className="players-label">Players tried:</span>
        <strong>{players.toLocaleString()}</strong>
      </motion.div>
    </>
  );
}
