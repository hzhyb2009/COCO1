
import React from 'react';
import { Unit, UnitClass, GamePhase } from '../types';
import { Zap, Shield, Heart, Sword } from 'lucide-react';

interface UnitProps {
  unit: Unit;
  onClick?: () => void;
  onDragStart?: (e: React.DragEvent, unitId: string) => void;
  showHealthBar?: boolean;
  isShop?: boolean;
  isSelected?: boolean;
  gamePhase?: GamePhase;
  roundResult?: 'WIN' | 'LOSS' | null;
}

export const UnitComponent: React.FC<UnitProps> = ({ 
  unit, 
  onClick, 
  onDragStart, 
  showHealthBar = true, 
  isShop = false,
  isSelected = false,
  gamePhase,
  roundResult
}) => {
  const hpPercent = Math.max(0, (unit.currentHp / unit.stats.maxHp) * 100);
  const manaPercent = Math.max(0, (unit.currentMana / unit.stats.manaMax) * 100);
  
  const getBorderColor = () => {
    if (unit.isEnemy) return 'border-red-500';
    if (unit.templateId === 'xiaohu') return 'border-blue-500';
    if (unit.templateId === 'kewen') return 'border-purple-500';
    return 'border-green-400';
  };

  const isSkillReady = unit.stats.manaMax > 0 && unit.currentMana >= unit.stats.manaMax;
  const isDead = unit.currentHp <= 0;
  
  // Battle Wear & Tear Visuals
  const isDamaged = hpPercent < 60 && !isDead && !isShop;
  const isCritical = hpPercent < 30 && !isDead && !isShop;

  // Animations
  let animClass = '';
  if (isDead) {
    animClass = 'animate-collapse';
  } else if (unit.actionState === 'attack') {
    animClass = 'animate-attack';
  } else if (unit.actionState === 'hit') {
    animClass = 'animate-hit';
  } else if (gamePhase === GamePhase.ROUND_OVER && roundResult === 'WIN' && !unit.isEnemy) {
    animClass = 'animate-cheer';
  }

  return (
    <div
      draggable={!unit.isEnemy && !!onDragStart && !isDead}
      onDragStart={(e) => onDragStart && onDragStart(e, unit.id)}
      onClick={(e) => {
        // Stop propagation so the grid cell click handler doesn't fire immediately if we just want to select the unit
        if (onClick) {
             e.stopPropagation();
             onClick();
        }
      }}
      className={`
        relative flex flex-col items-center justify-center transition-all duration-200
        ${isShop ? 'w-full h-full cursor-pointer hover:scale-105' : 'w-full h-full'}
        ${!unit.isEnemy && !isShop && !isDead ? 'cursor-grab active:cursor-grabbing' : ''}
        ${isSelected ? 'z-20 scale-110' : ''}
      `}
      // 3D Billboard Effect: If on board (not shop), counter-rotate to stand up
      // When dead, the 'animate-collapse' handles the rotation, so we remove this inline style
      style={(!isShop && !isDead) ? { transform: 'rotateX(-25deg) translateY(-15%) scale(1.2)' } : {}}
    >
      {/* Selection Indicator Ring */}
      {isSelected && !isDead && (
        <div className="absolute inset-[-8px] border-4 border-yellow-400 rounded-full animate-pulse z-0 pointer-events-none shadow-[0_0_15px_rgba(250,204,21,0.6)]"></div>
      )}

      {/* Health Bar */}
      {showHealthBar && !isDead && (
        <div className="absolute -top-5 w-full px-1 z-30 pointer-events-none" style={{ transform: 'scale(0.8)' }}>
          <div className="w-full h-1.5 bg-gray-700 rounded-full overflow-hidden border border-black">
            <div 
              className={`h-full ${unit.isEnemy ? 'bg-red-500' : 'bg-green-500'} transition-all duration-300`} 
              style={{ width: `${hpPercent}%` }} 
            />
          </div>
          {unit.stats.manaMax > 0 && (
            <div className="w-full h-1 mt-0.5 bg-gray-700 rounded-full overflow-hidden border border-black">
              <div 
                className="h-full bg-blue-400 transition-all duration-300" 
                style={{ width: `${manaPercent}%` }} 
              />
            </div>
          )}
        </div>
      )}

      {/* Avatar Wrapper with Animation */}
      <div 
        key={unit.actionId} // Force restart of animation when actionId changes
        className={`
          relative w-12 h-12 md:w-16 md:h-16 rounded-full border-2 overflow-hidden bg-gray-800 shadow-lg transition-transform z-10 flex items-center justify-center
          ${getBorderColor()}
          ${animClass}
          ${isCritical ? 'animate-danger-pulse border-red-600' : ''}
        `}
        // Enhance 3D effect for the avatar circle itself
        style={{ boxShadow: '0 10px 20px rgba(0,0,0,0.5)' }}
      >
        <img 
          src={unit.avatar} 
          alt={unit.name} 
          className={`w-full h-full object-cover transition-all duration-500 
            ${isDamaged ? 'sepia brightness-75 contrast-125' : ''}
            ${isCritical ? 'brightness-50 saturate-150' : ''}
          `}
          onError={(e) => {
            e.currentTarget.style.display = 'none';
            e.currentTarget.nextElementSibling?.classList.remove('hidden');
          }}
        />
        {/* Fallback Icon if image fails */}
        <div className="hidden absolute inset-0 flex items-center justify-center text-2xl select-none">
           📦
        </div>
        
        {/* Battle Scars / Damage Overlay */}
        {isDamaged && !isDead && (
           <div className="absolute inset-0 pointer-events-none bg-black/20 mix-blend-overlay">
              {/* Simple scratches using CSS border/transform tricks could go here, keeping it simple for now */}
              <div className="absolute top-2 left-2 w-full h-0.5 bg-black/40 rotate-45"></div>
              <div className="absolute bottom-3 right-3 w-3/4 h-0.5 bg-black/40 -rotate-12"></div>
           </div>
        )}
        
        {/* Attack Visual Overlay */}
        {unit.actionState === 'attack' && (
           <div className="absolute inset-0 flex items-center justify-center z-30 bg-white/20 animate-pulse">
              <Sword size={32} className="text-white drop-shadow-lg rotate-45" />
           </div>
        )}
      </div>

      {/* Skill Icon Indicator */}
      {!isShop && !isDead && unit.stats.manaMax > 0 && (
        <div 
          className={`
            absolute -top-2 -right-2 z-40 
            w-5 h-5 md:w-6 md:h-6 
            rounded-full flex items-center justify-center border border-gray-900
            transition-all duration-300
            ${isSkillReady 
              ? 'bg-yellow-400 text-black scale-110 animate-bounce shadow-[0_0_10px_rgba(250,204,21,0.8)]' 
              : 'bg-gray-700 text-gray-400 scale-90 opacity-80'}
          `}
          title={isSkillReady ? '技能就绪！' : '充能中...'}
        >
          <Zap size={12} className={`md:w-3.5 md:h-3.5 ${isSkillReady ? 'fill-black' : ''}`} />
        </div>
      )}

      {/* Level Stars */}
      {!isDead && (
        <div className="absolute -bottom-3 flex space-x-0.5 pointer-events-none z-20 bg-black/50 px-1 rounded-full">
          {Array.from({ length: unit.level }).map((_, i) => (
            <span key={i} className="text-yellow-400 text-[8px] md:text-[10px] drop-shadow-md">★</span>
          ))}
        </div>
      )}

      {/* Combat Indicator (Highlight Ring) */}
      {isSkillReady && !isShop && unit.currentHp > 0 && (
        <div className="absolute inset-0 rounded-full animate-pulse border-2 border-yellow-300 pointer-events-none z-10"></div>
      )}
    </div>
  );
};
