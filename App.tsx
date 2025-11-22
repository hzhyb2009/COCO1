
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { 
  Unit, GamePhase, UnitClass, FloatingText, StoryMoment, UnitStats, Difficulty
} from './types';
import { BOARD_SIZE, UNIT_TEMPLATES, MAX_BENCH_SLOTS, BASE_XP_COST, SYNERGIES, MAP_LOCATIONS, MAP_STORIES, MAP_LITERATURE, AUDIO_SOURCES, MAP_BGM_LIST, MAP_BACKGROUNDS, DIFFICULTY_SETTINGS, MAP_THEMES } from './constants';
import { UnitComponent } from './components/UnitComponent';
import { generateBattleStartStory, generateVictorySpeech } from './services/geminiService';
import { audioService } from './services/audioService';
import { Play, RefreshCw, Coins, Users, Sword, Skull, MessageSquare, Trophy, Heart, ArrowRight, Zap, ThumbsUp, Volume2, VolumeX, MapPin, Hand, CloudRain, Snowflake, Wind, Flame, BookOpen } from 'lucide-react';

// Helper to generate unique IDs
const uuid = () => Math.random().toString(36).substr(2, 9);

const App: React.FC = () => {
  // --- State ---
  const [phase, setPhase] = useState<GamePhase>(GamePhase.MENU);
  const [introStep, setIntroStep] = useState(0); // 0: Story, 1: Villains, 2: Controls, 3: Rules
  const [round, setRound] = useState(1);
  const [gold, setGold] = useState(10);
  const [hp, setHp] = useState(100);
  const [shopUnits, setShopUnits] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.EASY);
  
  const [myUnits, setMyUnits] = useState<Unit[]>([]);
  const [enemyUnits, setEnemyUnits] = useState<Unit[]>([]);
  const [bench, setBench] = useState<Unit[]>([]);
  
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  
  const [storyText, setStoryText] = useState<string | null>(null);
  // New state to track what kind of story we are showing
  const [storyType, setStoryType] = useState<'MAP_INTRO' | 'BATTLE_BANTER'>('MAP_INTRO');

  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [roundResult, setRoundResult] = useState<'WIN' | 'LOSS' | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  
  const [boardTerrain, setBoardTerrain] = useState<{id: string, deco: string, rot: number}[]>([]);
  const [impactEffect, setImpactEffect] = useState<string | null>(null);

  // Refs for game loop
  const battleInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  // --- Audio Management ---
  useEffect(() => {
    // Determine correct track based on phase
    if (phase === GamePhase.MENU) {
      audioService.playBGM(AUDIO_SOURCES.BGM.MENU);
    } else if (phase === GamePhase.VICTORY) {
      audioService.playBGM(AUDIO_SOURCES.BGM.VICTORY);
    } else if (phase === GamePhase.GAME_OVER) {
      audioService.playBGM(AUDIO_SOURCES.BGM.GAME_OVER);
    } else {
      // For INTRO, PREPARATION, STORY_EVENT, BATTLE, ROUND_OVER
      // Play the Piano Theme for the current map (round)
      // Round 1-15 maps to index 0-14
      const trackIndex = (round - 1) % MAP_BGM_LIST.length;
      const mapTheme = MAP_BGM_LIST[trackIndex];
      audioService.playBGM(mapTheme);
    }
  }, [phase, round]);

  const toggleMute = () => {
    const newState = audioService.toggleMute();
    setIsMuted(newState);
  };

  // --- Helpers ---
  const getCurrentLocation = (r: number) => {
    const index = Math.max(0, Math.min(r - 1, MAP_LOCATIONS.length - 1));
    return MAP_LOCATIONS[index];
  };

  const getCurrentBackground = (r: number) => {
    const index = Math.max(0, Math.min(r - 1, MAP_BACKGROUNDS.length - 1));
    return MAP_BACKGROUNDS[index];
  };

  const getCurrentTheme = (r: number) => {
     const index = Math.max(0, Math.min(r - 1, MAP_THEMES.length - 1));
     return MAP_THEMES[index];
  };

  const getCurrentLiterature = (r: number) => {
    const index = Math.max(0, Math.min(r - 1, MAP_LITERATURE.length - 1));
    return MAP_LITERATURE[index];
  };

  const getWeatherType = (r: number) => {
    // Rounds 6-10 are Northern/Winter locations (Beijing, Tianjin, Manzhouli, etc.)
    if (r >= 6 && r <= 10) return 'SNOW';
    // Rounds 1, 2, 11, 12 are Rainy (Chengdu, Dujiangyan, Suzhou, Hangzhou)
    if ([1, 2, 11, 12].includes(r)) return 'RAIN';
    // Others are clear/breeze
    return 'BREEZE';
  };

  // --- Terrain Generation ---
  const generateTerrain = useCallback(() => {
     const newTerrain = [];
     for(let y=0; y<BOARD_SIZE.cols; y++) {
        for(let x=0; x<BOARD_SIZE.rows; x++) {
            const rand = Math.random();
            let deco = '';
            // Randomly assign decorations
            if (rand > 0.96) deco = '🍄'; // Mushroom
            else if (rand > 0.92) deco = '🪨'; // Stone
            else if (rand > 0.88) deco = '🌻'; // Sunflower
            else if (rand > 0.84) deco = '🌼'; // Daisy
            else if (rand > 0.75) deco = '🌿'; // Fern
            else if (rand > 0.65) deco = '🌱'; // Sprout
            
            newTerrain.push({
                id: `${x}-${y}`,
                deco,
                rot: Math.floor(Math.random() * 40) - 20 // Random rotation +/- 20deg
            });
        }
     }
     setBoardTerrain(newTerrain);
  }, []);

  // --- Synergy Calculation ---

  const activeSynergies = useMemo(() => {
    const counts: Record<string, number> = {};
    
    // Identify distinct unit templates on the board (not bench)
    const boardUnits = myUnits.filter(u => u.position !== null);
    const distinctTemplates = new Set<string>();
    
    boardUnits.forEach(u => {
      if (!distinctTemplates.has(u.templateId)) {
        distinctTemplates.add(u.templateId);
        u.traits.forEach(trait => {
          counts[trait] = (counts[trait] || 0) + 1;
        });
      }
    });

    // Map to synergy objects with current status
    return Object.values(SYNERGIES).map(def => {
      const count = counts[def.id] || 0;
      const activeTier = [...def.breakpoints].reverse().find(b => count >= b.count);
      const nextTier = def.breakpoints.find(b => count < b.count);
      
      return {
        ...def,
        count,
        activeTier,
        nextTier
      };
    }).sort((a, b) => {
       // Sort by active first, then count
       if (a.activeTier && !b.activeTier) return -1;
       if (!a.activeTier && b.activeTier) return 1;
       return b.count - a.count;
    });
  }, [myUnits]);

  // --- Initialization ---
  
  const startGame = (selectedDifficulty: Difficulty) => {
    setDifficulty(selectedDifficulty);
    audioService.playSFX('GAME_START');
    setIntroStep(0);
    setPhase(GamePhase.INTRO);
  };

  const showMapIntro = (r: number) => {
    const storyIndex = Math.max(0, Math.min(r - 1, MAP_STORIES.length - 1));
    setStoryText(MAP_STORIES[storyIndex]);
    setStoryType('MAP_INTRO');
    setPhase(GamePhase.STORY_EVENT);
  };

  const finishIntro = () => {
    const settings = DIFFICULTY_SETTINGS[difficulty];
    setRound(1);
    setGold(settings.startGold);
    setHp(settings.maxHp);
    setMyUnits([]);
    setBench([]);
    setSelectedUnitId(null);
    refreshShop();
    loadEnemies(1);
    generateTerrain(); // Generate initial terrain
    
    // Show the intro for the first map
    showMapIntro(1);
  };

  const loadEnemies = (currentRound: number) => {
    let enemies: Unit[] = [];
    const settings = DIFFICULTY_SETTINGS[difficulty];
    const multiplier = settings.enemyStatsMultiplier;

    const createEnemy = (templateKey: string, x: number, y: number) => {
      const template = UNIT_TEMPLATES[templateKey];
      if (!template) {
          console.warn(`Template not found: ${templateKey}`);
          return null;
      }
      const stats = {
         ...template.stats,
         maxHp: Math.floor(template.stats.maxHp * multiplier),
         attack: Math.floor(template.stats.attack * multiplier),
         defense: Math.floor(template.stats.defense * multiplier)
      };
      return {
        ...template,
        id: uuid(),
        position: { x, y },
        currentHp: stats.maxHp,
        currentMana: 0,
        isEnemy: true,
        stats: stats, // Apply difficulty multiplier
        baseStats: { ...stats }, 
        actionState: 'idle',
        actionId: 0
      } as Unit;
    };

    if (currentRound === 15) {
       // Final Boss
       const e1 = createEnemy('zhuge', 3, 0);
       const e2 = createEnemy('zhuge_baby', 2, 1);
       const e3 = createEnemy('zhuge_baby', 4, 1);
       const e4 = createEnemy('zhuge_minion', 1, 2);
       const e5 = createEnemy('zhuge_minion', 5, 2);
       if (e1) enemies.push(e1);
       if (e2) enemies.push(e2);
       if (e3) enemies.push(e3);
       if (e4) enemies.push(e4);
       if (e5) enemies.push(e5);

    } else if (currentRound >= 11) {
       // Zhuge minions phase
       const count = Math.min(6, 3 + Math.floor((currentRound - 10) / 2));
       for(let i=0; i<count; i++) {
          const type = Math.random() > 0.5 ? 'zhuge_minion' : 'zhuge_baby';
          const e = createEnemy(type, i % 6, Math.floor(i/6));
          if (e) enemies.push(e);
       }
    } else if (currentRound === 10) {
       // TC Boss
       const e1 = createEnemy('tc', 3, 1);
       const e2 = createEnemy('ex', 2, 2);
       const e3 = createEnemy('ex', 4, 2);
       if (e1) enemies.push(e1);
       if (e2) enemies.push(e2);
       if (e3) enemies.push(e3);
    } else if (currentRound >= 5) {
       // TC Friends phase
       const count = Math.min(6, 2 + Math.floor((currentRound - 4) / 1.5));
       for(let i=0; i<count; i++) {
          const type = Math.random() > 0.7 ? 'ex' : 'tc_minion';
          const e = createEnemy(type, i % 6, Math.floor(i/6));
          if (e) enemies.push(e);
       }
    } else {
      // Start phase (TC minions)
      const count = Math.min(6, Math.ceil(currentRound / 1.5));
      for (let i = 0; i < count; i++) {
        const e = createEnemy('tc_minion', i % 6, Math.floor(i / 6));
        if (e) enemies.push(e);
      }
    }
    setEnemyUnits(enemies);
  };

  // --- Shop Logic ---

  const refreshShop = () => {
    const keys = Object.keys(UNIT_TEMPLATES).filter(k => 
      !['tc_minion', 'ex', 'tc', 'zhuge_minion', 'zhuge_baby', 'zhuge'].includes(k)
    );
    const newShop = Array.from({ length: 5 }).map(() => keys[Math.floor(Math.random() * keys.length)]);
    setShopUnits(newShop);
  };

  const handleReroll = () => {
    const cost = DIFFICULTY_SETTINGS[difficulty].rerollCost;
    if (gold >= cost) {
      audioService.playSFX('REROLL');
      setGold(g => g - cost);
      refreshShop();
    }
  };

  const buyUnit = (templateId: string) => {
    const template = UNIT_TEMPLATES[templateId];
    if (gold >= template.cost && bench.length < MAX_BENCH_SLOTS) {
      audioService.playSFX('BUY');
      setGold(g => g - template.cost);
      const newUnit: Unit = {
        ...template,
        id: uuid(),
        position: null,
        currentHp: template.stats.maxHp,
        currentMana: 0,
        isEnemy: false,
        baseStats: { ...template.stats }, // Copy stats to baseStats
        actionState: 'idle',
        actionId: 0
      };
      
      // Add to bench via functional update to ensure we have latest state when checking upgrades
      setBench(prevBench => {
        const updatedBench = [...prevBench, newUnit];
        return updatedBench;
      });
      
      // Trigger upgrade check in next tick
      setTimeout(() => checkUpgrade(templateId), 0);
    }
  };

  const checkUpgrade = (templateId: string) => {
    setBench(prevBench => {
      const sameUnits = prevBench.filter(u => u.templateId === templateId && u.level === 1);
      if (sameUnits.length >= 3) {
        audioService.playSFX('LEVEL_UP');
        
        // Identify IDs to remove (consume exactly 3)
        const unitsToConsume = sameUnits.slice(0, 3);
        const idsToConsume = new Set(unitsToConsume.map(u => u.id));
        
        // Keep units NOT in the consumption list
        const kept = prevBench.filter(u => !idsToConsume.has(u.id));
        
        const base = unitsToConsume[0];
        // Calc upgraded stats
        const upgradedStats: UnitStats = {
             ...base.stats,
             maxHp: base.stats.maxHp * 1.8,
             attack: base.stats.attack * 1.5,
             defense: base.stats.defense * 1.5
        };
        
        const newUnit: Unit = {
          ...base,
          id: uuid(),
          level: 2,
          stats: upgradedStats,
          baseStats: { ...upgradedStats },
          actionState: 'idle' as const,
          actionId: 0
        };
        newUnit.currentHp = newUnit.stats.maxHp;
        addFloatingText("Level Up!", 0, 0, 'yellow');
        
        // Deselect if we just merged the selected unit
        if (selectedUnitId && idsToConsume.has(selectedUnitId)) {
          setSelectedUnitId(null);
        }
        return [...kept, newUnit];
      }
      return prevBench;
    });
  };

  // --- Movement Logic (Drag & Click) ---

  // Unified function to move a unit from Source to Target
  const attemptMoveUnit = (unitId: string, targetLocation: 'board' | 'bench', targetX?: number, targetY?: number, targetIndex?: number) => {
    // 1. Find where the unit currently is
    const inBenchIdx = bench.findIndex(u => u.id === unitId);
    const inBoardIdx = myUnits.findIndex(u => u.id === unitId);
    
    if (inBenchIdx === -1 && inBoardIdx === -1) return; // Unit not found

    const unit = inBenchIdx !== -1 ? bench[inBenchIdx] : myUnits[inBoardIdx];
    
    // 2. Handle move to Bench
    if (targetLocation === 'bench') {
       // If moving from bench to bench (reordering), or board to bench
       if (inBoardIdx !== -1) {
          // From Board to Bench
          if (bench.length < MAX_BENCH_SLOTS) {
             setMyUnits(prev => prev.filter(u => u.id !== unitId));
             setBench(prev => [...prev, { ...unit, position: null }]);
             
             // Check for upgrades if we moved a unit back to bench
             setTimeout(() => checkUpgrade(unit.templateId), 0);
          }
       } 
       return;
    }

    // 3. Handle move to Board
    if (targetLocation === 'board' && targetX !== undefined && targetY !== undefined) {
       // Check if target cell is occupied
       const occupiedUnit = myUnits.find(u => u.position?.x === targetX && u.position?.y === targetY);

       if (occupiedUnit) {
          if (occupiedUnit.id === unitId) return; // Same spot
          
          // SWAP Logic
          if (inBenchIdx !== -1) {
             // Swap Bench <-> Board
             const newBench = [...bench];
             newBench[inBenchIdx] = { ...occupiedUnit, position: null }; // Send board unit to bench
             setBench(newBench);
             // Check upgrades for the unit sent to bench
             setTimeout(() => checkUpgrade(occupiedUnit.templateId), 0);

             setMyUnits(prev => prev.map(u => {
                if (u.id === occupiedUnit.id) return { ...unit, position: { x: targetX, y: targetY } }; // Replace board unit
                return u;
             }));
          } else {
             // Swap Board <-> Board
             setMyUnits(prev => prev.map(u => {
                if (u.id === unitId) return { ...u, position: { x: targetX, y: targetY } };
                if (u.id === occupiedUnit.id) return { ...u, position: unit.position };
                return u;
             }));
          }
       } else {
          // MOVE to Empty Logic
          if (inBenchIdx !== -1) {
             // Bench -> Board
             const newBench = [...bench];
             newBench.splice(inBenchIdx, 1);
             setBench(newBench);
             setMyUnits(prev => [...prev, { ...unit, position: { x: targetX, y: targetY } }]);
          } else {
             // Board -> Board
             setMyUnits(prev => prev.map(u => {
                if (u.id === unitId) return { ...u, position: { x: targetX, y: targetY } };
                return u;
             }));
          }
       }
    }
    
    // Clear selection after successful move
    setSelectedUnitId(null);
    audioService.playSFX('BUY'); // Reuse a click/thud sound
  };

  // -- Click Handlers --

  const handleUnitClick = (unitId: string) => {
    if (phase !== GamePhase.PREPARATION) return;
    
    if (selectedUnitId === unitId) {
      setSelectedUnitId(null); // Deselect
    } else {
      if (selectedUnitId) {
         // Try to find positions to swap
         const unitA = myUnits.find(u => u.id === selectedUnitId) || bench.find(u => u.id === selectedUnitId);
         const unitB = myUnits.find(u => u.id === unitId) || bench.find(u => u.id === unitId);
         
         if (unitA && unitB) {
             // If Unit B is on board, treat as a move target
             if (unitB.position) {
                attemptMoveUnit(selectedUnitId, 'board', unitB.position.x, unitB.position.y);
                return;
             }
         }
      }
      setSelectedUnitId(unitId);
    }
  };

  const handleBoardCellClick = (x: number, y: number) => {
    if (phase !== GamePhase.PREPARATION) return;

    if (selectedUnitId) {
      // Try to move selected unit here
      attemptMoveUnit(selectedUnitId, 'board', x, y);
    } else {
      // Check if there is a unit here to select
      const unit = myUnits.find(u => u.position?.x === x && u.position?.y === y);
      if (unit) {
        setSelectedUnitId(unit.id);
      }
    }
  };

  const handleBenchSlotClick = (index: number) => {
    if (phase !== GamePhase.PREPARATION) return;
    
    if (selectedUnitId) {
       attemptMoveUnit(selectedUnitId, 'bench');
    }
  };

  // -- Drag Handlers --

  const handleDropOnBoard = (e: React.DragEvent, x: number, y: number) => {
    e.preventDefault();
    const unitId = e.dataTransfer.getData("unitId");
    if (unitId) {
      attemptMoveUnit(unitId, 'board', x, y);
    }
  };

  const handleDragOver = (e: React.DragEvent) => e.preventDefault();


  // --- Battle Logic ---

  const startRound = async () => {
    // Trigger story if boss (10 & 15), NOT round 1 anymore because that's handled by Map Intro
    setSelectedUnitId(null); // Clear selection on start
    
    if (round === 10 || round === 15) {
      setPhase(GamePhase.STORY_EVENT);
      setStoryType('BATTLE_BANTER');
      const enemyName = enemyUnits.find(u => u.stats.maxHp > 500)?.name || "敌人";
      const text = await generateBattleStartStory(round, enemyName);
      setStoryText(text);
    } else {
      proceedToBattle();
    }
  };

  const proceedToBattle = () => {
    applySynergiesAndStart();
    setStoryText(null);
  };

  const applySynergiesAndStart = () => {
     // Apply buffs based on activeSynergies
     setMyUnits(prev => prev.map(unit => {
        let newStats = { ...unit.baseStats }; // Start from base
        
        // Apply active synergy effects
        activeSynergies.forEach(syn => {
           if (syn.activeTier && unit.traits.includes(syn.id)) {
              newStats = syn.activeTier.apply(newStats);
           }
        });

        // Special logic for "Love" synergy mana start
        let startMana = 0;
        const loveSynergy = activeSynergies.find(s => s.id === 'Love' && s.activeTier);
        if (loveSynergy && unit.traits.includes('Love')) {
           startMana = newStats.manaMax;
        }

        return {
          ...unit,
          stats: newStats,
          currentHp: newStats.maxHp, // Heal to full (or buffed full)
          currentMana: startMana
        };
     }));

     setPhase(GamePhase.BATTLE);
  };

  const addFloatingText = (text: string, x: number, y: number, color: string = 'white') => {
    const id = uuid();
    setFloatingTexts(prev => [...prev, { id, text, x, y, color }]);
    setTimeout(() => {
      setFloatingTexts(prev => prev.filter(ft => ft.id !== id));
    }, 1000);
  };

  // The main game loop
  useEffect(() => {
    if (phase !== GamePhase.BATTLE) {
      if (battleInterval.current) clearInterval(battleInterval.current);
      return;
    }

    battleInterval.current = setInterval(() => {
      processBattleStep();
    }, 800); // Slow tick for visibility

    return () => {
      if (battleInterval.current) clearInterval(battleInterval.current);
    };
  }, [phase, hp]);

  const triggerBoardImpact = (intensity: 'heavy' | 'light') => {
    if (impactEffect) return; // throttle
    setImpactEffect(intensity);
    setTimeout(() => setImpactEffect(null), 400);
  };

  const processBattleStep = () => {
    setMyUnits(prevMy => {
      // Reset action states at the start of processing for the new step
      let nextMy = prevMy.map(u => ({...u, actionState: 'idle' as const}));
      let nextEnemy: Unit[] = [];
      let hasHighDamage = false;
      
      setEnemyUnits(prevEnemy => {
        nextEnemy = prevEnemy.map(u => ({...u, actionState: 'idle' as const}));
        
        // Check end conditions
        const myAlive = nextMy.filter(u => u.currentHp > 0);
        const enemyAlive = nextEnemy.filter(u => u.currentHp > 0);

        if (myAlive.length === 0) {
           setRoundResult('LOSS');
           setPhase(GamePhase.ROUND_OVER);
           return prevEnemy;
        }
        if (enemyAlive.length === 0) {
           audioService.playSFX('VICTORY_STINGER');
           setRoundResult('WIN');
           setPhase(GamePhase.ROUND_OVER);
           return [];
        }

        // --- COMBAT LOGIC START ---
        const allUnits = [...nextMy, ...nextEnemy].filter(u => u.currentHp > 0);
        let sfxTriggered = false;

        allUnits.forEach(actor => {
            const isActorEnemy = actor.isEnemy;
            const targets = isActorEnemy ? nextMy : nextEnemy;
            const aliveTargets = targets.filter(t => t.currentHp > 0);
            
            if (aliveTargets.length === 0) return;

            // Find nearest
            let target = aliveTargets[0];
            let minDist = 999;
            aliveTargets.forEach(t => {
              if(!t.position || !actor.position) return;
              const dist = Math.sqrt(Math.pow(t.position.x - actor.position.x, 2) + Math.pow(t.position.y - actor.position.y, 2));
              if (dist < minDist) {
                minDist = dist;
                target = t;
              }
            });

            if (!target || !target.position || !actor.position) return;

             // Action
             const dist = Math.sqrt(Math.pow(target.position.x - actor.position.x, 2) + Math.pow(target.position.y - actor.position.y, 2));
             
             if (dist <= actor.stats.range) {
                // Attack
                const dmg = Math.floor(actor.stats.attack * (100 / (100 + target.stats.defense)));
                target.currentHp -= Math.max(1, dmg);
                actor.currentMana += 15;
                
                // Set Animation States
                actor.actionState = 'attack';
                actor.actionId = (actor.actionId || 0) + 1;
                target.actionState = 'hit';
                target.actionId = (target.actionId || 0) + 1;

                if (dmg > 40) hasHighDamage = true;

                // Play SFX (throttled in service)
                if (!sfxTriggered) {
                   audioService.playSFX('ATTACK');
                   sfxTriggered = true;
                }
                if (target.currentHp <= 0 && !target.isEnemy) {
                    // Ally died sound?
                }

                addFloatingText(`${dmg}`, target.position.x, target.position.y, isActorEnemy ? '#ff6b6b' : '#ffffff');
             } else {
                // Move
                const dx = target.position.x - actor.position.x;
                const dy = target.position.y - actor.position.y;
                // Simple grid movement
                const moveX = dx === 0 ? 0 : (dx > 0 ? 1 : -1);
                const moveY = dy === 0 ? 0 : (dy > 0 ? 1 : -1);
                
                if (Math.abs(dx) >= Math.abs(dy)) {
                    actor.position.x += moveX;
                } else {
                    actor.position.y += moveY;
                }
             }
        });
        // --- COMBAT LOGIC END ---
        
        return nextEnemy.filter(u => u.currentHp > 0); // Filter visually later so we can animate death
      });

      if (hasHighDamage) {
        triggerBoardImpact('light');
      }
      
      return nextMy.filter(u => u.currentHp > 0);
    });
  };

  const resetUnitsForNextRound = () => {
    // Reset stats to baseStats to remove temporary buffs
    setMyUnits(prev => prev.map(u => ({
      ...u,
      stats: { ...u.baseStats },
      currentHp: u.baseStats.maxHp,
      currentMana: 0,
      actionState: 'idle',
      actionId: 0,
      position: u.position
    })));
  };

  // Round Over Handler
  useEffect(() => {
    if (phase === GamePhase.ROUND_OVER && roundResult) {
      const timer = setTimeout(() => {
        if (roundResult === 'WIN') {
          handleWinRound();
        } else {
          handleLoseRound();
        }
      }, 2500); // Display summary animation for 2.5s
      return () => clearTimeout(timer);
    }
  }, [phase, roundResult]);

  const handleLoseRound = () => {
     const damage = 10 + Math.floor(round / 2);
     const newHp = hp - damage;
     setHp(newHp);
     resetUnitsForNextRound();
     
     if (newHp <= 0) {
       setPhase(GamePhase.GAME_OVER);
     } else {
       setPhase(GamePhase.PREPARATION);
     }
  };

  const handleWinRound = async () => {
    const nextRound = round + 1;
    setRound(nextRound);
    setGold(g => g + 5 + Math.floor(gold / 10));
    resetUnitsForNextRound();
    loadEnemies(nextRound);
    generateTerrain(); // Re-generate terrain for the new location/round
    
    const loc = getCurrentLocation(nextRound);
    addFloatingText(`抵达: ${loc}`, 2.5, 2.5, '#60a5fa');
    
    // Victory Condition (Round 16 effectively, since we just incremented round)
    if (round === 15) {
      // We still ask for a victory speech for flavor, but the UI will show the Happy Ending
      const speech = await generateVictorySpeech("诸葛亮");
      setStoryText(speech);
      setPhase(GamePhase.VICTORY);
    } else {
      // Show Map Intro for the next round
      showMapIntro(nextRound);
    }
  };

  // --- UI Components ---

  const renderSynergyPanel = () => {
    return (
      <div className="absolute left-4 top-20 w-48 bg-gray-900/80 border border-gray-700 rounded-lg p-2 z-20 backdrop-blur-sm hidden md:block">
        <h3 className="text-sm font-bold text-gray-400 mb-2 px-2">当前羁绊</h3>
        <div className="space-y-2">
           {activeSynergies.filter(s => s.count > 0).map(syn => (
             <div key={syn.id} className={`p-2 rounded border ${syn.activeTier ? 'bg-blue-900/30 border-blue-500' : 'bg-gray-800 border-gray-700'}`}>
                <div className="flex items-center justify-between mb-1">
                   <span className="flex items-center gap-1 font-bold text-sm">
                     <span className="text-lg">{syn.icon}</span> {syn.name}
                   </span>
                   <span className={`text-xs px-1.5 rounded ${syn.activeTier ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-400'}`}>
                     {syn.count}
                   </span>
                </div>
                <div className="text-[10px] text-gray-300 leading-tight">
                  {syn.activeTier ? (
                    <span className="text-green-400">{syn.activeTier.effectDesc}</span>
                  ) : (
                    <span className="text-gray-500">下级: {syn.nextTier?.count} {syn.name}</span>
                  )}
                </div>
             </div>
           ))}
           {activeSynergies.every(s => s.count === 0) && (
             <div className="text-xs text-gray-500 p-2 text-center">暂无激活羁绊</div>
           )}
        </div>
      </div>
    );
  };

  const renderBoard = () => {
    const currentTheme = getCurrentTheme(round);
    const currentBg = getCurrentBackground(round);
    
    // Dynamic styles for the 3D board using themes
    const boardContainerStyle = {
       '--theme-color': currentTheme.color,
       '--theme-border': currentTheme.border,
       '--theme-light': currentTheme.tileLight,
       '--theme-dark': currentTheme.tileDark,
       '--theme-glow': currentTheme.glow,
       '--theme-floor': currentTheme.floor || '#1a1a2e'
    } as React.CSSProperties;

    const cells = [];
    
    for (let y = 0; y < BOARD_SIZE.cols; y++) {
      for (let x = 0; x < BOARD_SIZE.rows; x++) {
        const myUnit = myUnits.find(u => u.position?.x === x && u.position?.y === y);
        const enemyUnit = enemyUnits.find(u => u.position?.x === x && u.position?.y === y);
        const unit = myUnit || enemyUnit;
        
        const isLight = (x + y) % 2 === 0;
        
        // Retrieve terrain data
        const tileIndex = y * 6 + x;
        const terrainData = boardTerrain[tileIndex];
        
        // Highlight logic
        const isTargetable = phase === GamePhase.PREPARATION && selectedUnitId && !unit?.isEnemy && (!unit || unit.id !== selectedUnitId);

        cells.push(
          <div 
            key={`${x}-${y}`} 
            className={`
                w-full h-full relative flex items-center justify-center transition-all duration-300
                ${isTargetable ? 'shadow-[inset_0_0_20px_var(--theme-glow)] ring-2 ring-yellow-400/80 z-10' : ''}
                hover:brightness-125
            `}
            style={{
               backgroundColor: isLight ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)', // Semi-transparent to show background
               // Crystal/Glass Block Effect
               boxShadow: 'inset 1px 1px 2px rgba(255,255,255,0.2), inset -1px -1px 2px rgba(0,0,0,0.1)',
               borderTop: '1px solid rgba(255,255,255,0.3)',
               borderLeft: '1px solid rgba(255,255,255,0.1)',
               backdropFilter: 'blur(2px)',
            }}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDropOnBoard(e, x, y)}
            onClick={() => handleBoardCellClick(x, y)}
          >
             {/* Terrain Decorations */}
             {terrainData && terrainData.deco && (
               <span 
                 className="absolute opacity-90 select-none pointer-events-none drop-shadow-md" 
                 style={{ 
                   transform: `rotate(${terrainData.rot}deg) scale(${1 + Math.random()*0.2}) translateY(-5px)`,
                   fontSize: 'clamp(14px, 2.5vw, 24px)',
                   zIndex: 1
                 }}
               >
                 {terrainData.deco}
               </span>
             )}
             
            {unit && (
              <div className="w-full h-full p-1 z-20">
                 <UnitComponent 
                   unit={unit} 
                   isSelected={selectedUnitId === unit.id}
                   onClick={() => handleUnitClick(unit.id)}
                   onDragStart={myUnit && phase === GamePhase.PREPARATION ? (e) => e.dataTransfer.setData("unitId", unit.id) : undefined}
                   gamePhase={phase}
                   roundResult={roundResult}
                 />
              </div>
            )}
          </div>
        );
      }
    }

    return (
      <div className={`relative w-full h-full flex items-center justify-center ${impactEffect ? 'animate-board-shake' : ''}`} style={boardContainerStyle}>
          {/* Flash Overlay for Impact */}
          {impactEffect === 'heavy' && <div className="absolute inset-0 bg-white/30 z-50 animate-board-flash pointer-events-none mix-blend-overlay rounded-xl"></div>}
          
          {/* 3D Platform Base (Thickness) */}
          <div 
            className="absolute top-0 left-0 w-full h-full rounded-xl"
            style={{
               zIndex: -1,
               transform: 'translateZ(-30px) translateY(30px) scale(1.0)', 
               boxShadow: '0 30px 60px rgba(0,0,0,0.6)',
               backgroundColor: 'var(--theme-floor)'
            }}
          ></div>
          
          {/* Glowing Aura Under Board */}
          <div 
            className="absolute -inset-8 rounded-3xl blur-2xl bg-[var(--theme-glow)] opacity-30 animate-pulse"
            style={{ transform: 'translateZ(-60px)' }}
          ></div>

          {/* The Grid Itself - Now embedded with the background image */}
          <div 
            className="grid grid-cols-6 gap-1 p-2 rounded-xl transition-all duration-500 relative w-full h-full overflow-hidden"
            style={{ 
              gridTemplateRows: 'repeat(6, minmax(0, 1fr))',
              // Embedded Image Logic
              backgroundImage: `linear-gradient(to bottom, ${currentTheme.floor}aa, ${currentTheme.floor}dd), url(${currentBg})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              border: '4px solid var(--theme-border)',
              transformStyle: 'preserve-3d',
            }}
          >
            {cells}
          </div>
      </div>
    );
  };

  // --- Main Render ---

  if (phase === GamePhase.MENU) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white p-4 space-y-6 relative">
         <button 
            onClick={toggleMute} 
            className="absolute top-4 right-4 p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition-colors"
         >
            {isMuted ? <VolumeX /> : <Volume2 />}
         </button>

        <div className="text-center space-y-2">
           <h1 className="text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 drop-shadow-lg">
             小胡可文大冒险
           </h1>
           <p className="text-gray-400 text-xl tracking-widest uppercase">自走棋传说</p>
        </div>

        <div className="flex flex-col md:flex-row gap-6 mt-8">
           <button 
             onClick={() => startGame(Difficulty.EASY)}
             className="group relative px-8 py-6 bg-gray-800 border-2 border-green-500 rounded-xl hover:bg-gray-700 transition-all hover:scale-105 text-left w-64"
           >
              <div className="flex items-center gap-3 mb-2">
                 <div className="p-2 bg-green-500/20 rounded-full text-green-400 group-hover:bg-green-500 group-hover:text-white transition-colors">
                   <Heart size={24} />
                 </div>
                 <span className="text-2xl font-bold text-green-400">简单模式</span>
              </div>
              <p className="text-gray-400 text-sm">剧情体验，轻松通关<br/>预计时长: 30分钟</p>
           </button>

           <button 
             onClick={() => startGame(Difficulty.HARD)}
             className="group relative px-8 py-6 bg-gray-800 border-2 border-red-600 rounded-xl hover:bg-gray-700 transition-all hover:scale-105 text-left w-64"
           >
              <div className="flex items-center gap-3 mb-2">
                 <div className="p-2 bg-red-600/20 rounded-full text-red-500 group-hover:bg-red-600 group-hover:text-white transition-colors">
                   <Flame size={24} />
                 </div>
                 <span className="text-2xl font-bold text-red-500">困难模式</span>
              </div>
              <p className="text-gray-400 text-sm">硬核挑战，死亡常伴<br/>预计时长: 3小时+</p>
           </button>
        </div>
      </div>
    );
  }

  // Intro Sequence
  if (phase === GamePhase.INTRO) {
    const content = [
      {
        title: "羁绊的开始",
        text: "在这个充满未知的数字世界里，小胡和可文渴望着永远在一起。\n他们组成了最强的二人战队，准备迎接命运的挑战。",
        visual: (
          <div className="flex gap-8 items-center justify-center mb-8">
             <img src={UNIT_TEMPLATES['xiaohu'].avatar} className="w-32 h-32 rounded-full border-4 border-blue-500 shadow-lg" />
             <Heart className="text-pink-500 animate-pulse" size={48} fill="currentColor" />
             <img src={UNIT_TEMPLATES['kewen'].avatar} className="w-32 h-32 rounded-full border-4 border-pink-500 shadow-lg" />
          </div>
        )
      },
      {
        title: "强大的阻碍",
        text: "然而，现实总是充满Bug和Deadline。\n邪恶的Boss诸葛亮、严苛的TC以及无数的前任(EX)挡在了他们面前！",
        visual: (
          <div className="flex gap-4 items-center justify-center mb-8">
             <div className="relative">
                <img src={UNIT_TEMPLATES['tc'].avatar} className="w-24 h-24 rounded-full border-4 border-gray-500 grayscale hover:grayscale-0 transition-all" />
                <div className="absolute -bottom-2 -right-2 bg-red-600 text-xs px-2 rounded text-white">TC</div>
             </div>
             <div className="relative scale-125 z-10">
                <img src={UNIT_TEMPLATES['zhuge'].avatar} className="w-32 h-32 rounded-full border-4 border-red-600 shadow-[0_0_20px_rgba(220,38,38,0.6)]" />
                <div className="absolute -bottom-2 -right-2 bg-red-800 text-xs px-2 rounded text-white font-bold">诸葛亮</div>
             </div>
             <div className="relative">
                <img src={UNIT_TEMPLATES['ex'].avatar} className="w-24 h-24 rounded-full border-4 border-orange-500 grayscale hover:grayscale-0 transition-all" />
                <div className="absolute -bottom-2 -right-2 bg-orange-600 text-xs px-2 rounded text-white">EX</div>
             </div>
          </div>
        )
      },
      {
        title: "操作指南",
        text: "电脑：拖拽单位部署\n手机：点击选中 -> 点击目标位置移动\n\n集齐3个相同单位自动升级！",
        visual: (
          <div className="flex gap-8 items-center justify-center mb-8 text-gray-300">
             <div className="flex flex-col items-center gap-3 animate-bounce">
               <div className="relative">
                 <div className="w-20 h-20 bg-gray-800 rounded-full border-4 border-yellow-400 flex items-center justify-center shadow-[0_0_15px_rgba(250,204,21,0.5)]">
                    <Hand size={32} className="text-yellow-400" />
                 </div>
               </div>
               <span className="font-bold text-yellow-300">点击选中</span>
             </div>
             <ArrowRight size={32} className="text-gray-500" />
             <div className="w-20 h-20 border-2 border-dashed border-gray-500 rounded bg-gray-800/50 flex items-center justify-center">
                <span className="text-gray-500 text-xs">目标位置</span>
             </div>
          </div>
        )
      },
      {
        title: "战斗规则",
        text: "招募伙伴，升级单位，触发羁绊。\n只有通过15轮的严酷考验，战胜最终Boss诸葛亮，他们才能迎来真正的幸福！",
        visual: (
          <div className="flex gap-8 items-center justify-center mb-8 text-gray-300">
             <div className="flex flex-col items-center gap-2">
               <div className="w-16 h-16 bg-gray-800 rounded border border-gray-600 flex items-center justify-center"><Coins className="text-yellow-400" /></div>
               <span className="text-sm">运营经济</span>
             </div>
             <ArrowRight size={24} />
             <div className="flex flex-col items-center gap-2">
               <div className="w-16 h-16 bg-gray-800 rounded border border-gray-600 flex items-center justify-center"><Users className="text-blue-400" /></div>
               <span className="text-sm">构建阵容</span>
             </div>
             <ArrowRight size={24} />
             <div className="flex flex-col items-center gap-2">
               <div className="w-16 h-16 bg-gray-800 rounded border border-gray-600 flex items-center justify-center"><Trophy className="text-yellow-400" /></div>
               <span className="text-sm">赢得胜利</span>
             </div>
          </div>
        )
      }
    ];

    const currentSlide = content[introStep];

    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
         <button 
            onClick={toggleMute} 
            className="absolute top-4 right-4 p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition-colors z-50"
         >
            {isMuted ? <VolumeX /> : <Volume2 />}
         </button>
         {/* Background Ambience */}
         <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20"></div>
         
         <div className="relative z-10 max-w-2xl w-full animate-fade-in-up key={introStep}">
            {currentSlide.visual}
            
            <h2 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 mb-6">
              {currentSlide.title}
            </h2>
            <p className="text-xl text-gray-300 leading-relaxed whitespace-pre-line mb-12 min-h-[80px]">
              {currentSlide.text}
            </p>

            <div className="flex justify-center">
              {introStep < content.length - 1 ? (
                <button 
                  onClick={() => setIntroStep(s => s + 1)}
                  className="px-8 py-3 bg-gray-800 hover:bg-gray-700 border border-gray-600 rounded-full text-lg font-bold flex items-center gap-2 transition-all hover:scale-105"
                >
                  下一步 <ArrowRight size={20} />
                </button>
              ) : (
                <button 
                  onClick={finishIntro}
                  className="px-10 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-full text-xl font-bold shadow-xl flex items-center gap-3 transition-all hover:scale-105"
                >
                  <Sword size={24} /> 开始冒险
                </button>
              )}
            </div>
         </div>

         {/* Progress Dots */}
         <div className="absolute bottom-10 flex gap-3">
            {content.map((_, idx) => (
              <div 
                key={idx} 
                className={`w-3 h-3 rounded-full transition-all duration-300 ${idx === introStep ? 'bg-blue-500 w-8' : 'bg-gray-700'}`} 
              />
            ))}
         </div>
      </div>
    );
  }

  if (phase === GamePhase.STORY_EVENT) {
    const litData = storyType === 'MAP_INTRO' ? getCurrentLiterature(round) : null;

    return (
      <div className="min-h-screen flex items-center justify-center bg-black/90 z-50 absolute inset-0">
        <div className="max-w-2xl w-full p-8 bg-gray-800 rounded-xl border border-gray-700 text-center space-y-6 animate-fade-in-up relative overflow-hidden">
           {/* Background Decorative Icon */}
           <div className="absolute -right-10 -top-10 text-gray-700 opacity-20 pointer-events-none">
              {storyType === 'MAP_INTRO' ? <MapPin size={200} /> : <Skull size={200} />}
           </div>

           <h2 className={`text-3xl font-bold ${storyType === 'MAP_INTRO' ? 'text-blue-400' : 'text-red-500'} relative z-10`}>
             {storyType === 'MAP_INTRO' ? `📍 抵达：${getCurrentLocation(round)}` : '⚠️ 强敌来袭！'}
           </h2>
           
           <div className="text-xl text-gray-200 leading-relaxed whitespace-pre-line min-h-[80px] bg-gray-900/50 p-6 rounded-lg border border-gray-700 relative z-10">
             {storyText || "正在读取数据..."}
           </div>

           {/* Literature Card */}
           {litData && storyType === 'MAP_INTRO' && (
             <div className="relative z-10 bg-amber-50/10 border border-amber-500/30 rounded-lg p-4 text-left flex gap-4 items-start transform transition-all hover:scale-105 hover:bg-amber-50/15">
                <div className="p-3 bg-amber-500/20 rounded-full shrink-0">
                   <BookOpen size={24} className="text-amber-400" />
                </div>
                <div>
                   <h4 className="text-amber-300 font-bold text-lg mb-1">
                      {litData.title} <span className="text-sm text-gray-400 font-normal">—— {litData.author}</span>
                   </h4>
                   <p className="text-gray-200 font-serif italic mb-2">"{litData.content}"</p>
                   <p className="text-xs text-gray-400">{litData.desc}</p>
                </div>
             </div>
           )}
           
           <button 
             onClick={() => {
                if (storyType === 'MAP_INTRO') {
                   setPhase(GamePhase.PREPARATION);
                } else {
                   proceedToBattle();
                }
             }}
             className={`px-8 py-3 rounded-full text-lg font-bold shadow-lg transition-transform hover:scale-105 relative z-10 ${storyType === 'MAP_INTRO' ? 'bg-blue-600 hover:bg-blue-500 text-white' : 'bg-red-600 hover:bg-red-500 text-white'}`}
           >
             {storyType === 'MAP_INTRO' ? '进入整备' : '开始战斗'}
           </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 overflow-hidden flex flex-col relative">
      {/* Background Image */}
      <div 
         className="absolute inset-0 z-0 transition-all duration-1000"
         style={{
            backgroundImage: `url(${getCurrentBackground(round)})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'brightness(0.4) blur(2px)'
         }}
      ></div>

      {/* Weather Overlay */}
      {(phase === GamePhase.PREPARATION || phase === GamePhase.BATTLE || phase === GamePhase.ROUND_OVER) && (
         <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
            {getWeatherType(round) === 'SNOW' && Array.from({ length: 30 }).map((_, i) => (
               <div 
                 key={`snow-${i}`} 
                 className="absolute animate-snow text-white/70"
                 style={{
                    left: `${Math.random() * 100}%`,
                    top: `-${Math.random() * 20}%`,
                    fontSize: `${Math.random() * 10 + 10}px`,
                    animationDuration: `${Math.random() * 5 + 5}s`,
                    animationDelay: `-${Math.random() * 5}s`
                 }}
               >
                 ❄️
               </div>
            ))}
            {getWeatherType(round) === 'RAIN' && Array.from({ length: 50 }).map((_, i) => (
               <div 
                 key={`rain-${i}`} 
                 className="absolute animate-rain bg-blue-200/40 w-0.5 h-4 rounded-full"
                 style={{
                    left: `${Math.random() * 100}%`,
                    top: `-${Math.random() * 20}%`,
                    animationDuration: `${Math.random() * 0.5 + 0.5}s`,
                    animationDelay: `-${Math.random() * 2}s`
                 }}
               ></div>
            ))}
            {getWeatherType(round) === 'BREEZE' && Array.from({ length: 15 }).map((_, i) => (
               <div 
                 key={`breeze-${i}`} 
                 className="absolute animate-breeze bg-white/20 w-2 h-2 rounded-full blur-[1px]"
                 style={{
                    left: `${Math.random() * 100}%`,
                    bottom: `-${Math.random() * 20}%`,
                    animationDuration: `${Math.random() * 4 + 4}s`,
                    animationDelay: `-${Math.random() * 5}s`
                 }}
               ></div>
            ))}
         </div>
      )}

      {/* Header */}
      <header className="h-16 bg-gray-800/80 backdrop-blur-md border-b border-gray-700 flex items-center justify-between px-4 shadow-md z-10 relative">
        <div className="flex items-center gap-4 md:gap-8">
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-400 uppercase tracking-wider">Round</span>
            <span className="text-2xl font-bold font-mono text-blue-400 leading-none">{round}</span>
          </div>
          
          {/* Map Location Indicator */}
          <div className="hidden md:flex items-center gap-2 bg-gray-700/50 px-3 py-1.5 rounded-full border border-gray-600">
             <MapPin size={16} className="text-red-400" />
             <span className="font-bold text-sm text-gray-200">{getCurrentLocation(round)}</span>
          </div>

          <div className="flex flex-col hidden sm:flex">
             <span className="text-[10px] text-gray-400 uppercase tracking-wider">Enemy</span>
             <span className="font-bold text-red-400 text-sm truncate max-w-[100px]">
               {enemyUnits.length > 0 ? enemyUnits[0].name : '...'}
             </span>
          </div>
        </div>

        {/* Top bar synergy indicators (compact) - only show most important */}
        <div className="flex gap-4 text-sm hidden lg:flex">
             {activeSynergies.filter(s => s.activeTier).map(s => (
               <span key={s.id} className="px-3 py-1 bg-gray-700/50 border border-gray-500 rounded-full text-gray-300 flex items-center gap-1">
                   <span>{s.icon}</span> {s.name} ({s.count})
                </span>
             ))}
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-yellow-400">
            <Coins size={20} />
            <span className="text-xl font-mono font-bold">{gold}</span>
          </div>
          <div className="flex items-center gap-2 text-green-400">
            <Heart size={20} className="fill-current" />
            <span className="text-xl font-mono font-bold">{hp}</span>
          </div>
           <button 
            onClick={toggleMute} 
            className="p-2 bg-gray-700 rounded-full hover:bg-gray-600 transition-colors"
           >
            {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
           </button>
        </div>
      </header>

      {/* Main Battlefield */}
      <main className="flex-1 relative flex justify-center items-center p-4 z-10 overflow-hidden" style={{ perspective: '1200px' }}>
        
        {/* Synergy Panel */}
        {renderSynergyPanel()}

        {/* Grid */}
        <div className="relative w-full max-w-[600px] aspect-square flex items-center justify-center">
             {/* Board Container with 3D Tilt and Dynamic Theme */}
             <div 
                className="relative w-full h-full transition-transform duration-500"
                style={{ 
                  transform: 'rotateX(25deg) scale(0.9)',
                  transformStyle: 'preserve-3d',
                }}
            >
              {renderBoard()}
            </div>
        </div>

        {/* Floating Text Layer */}
        {floatingTexts.map(ft => (
          <div 
            key={ft.id}
            className="absolute pointer-events-none font-bold text-xl animate-damage z-50 whitespace-nowrap"
            style={{ 
               left: `calc(50% + ${(ft.x - 2.5) * 60}px)`, 
               top: `calc(40% + ${(ft.y - 2.5) * 60}px)`,
               color: ft.color,
               textShadow: '1px 1px 0 #000'
            }}
          >
            {ft.text}
          </div>
        ))}

        {/* Round Over Animation Overlay */}
        {phase === GamePhase.ROUND_OVER && roundResult && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/50 backdrop-blur-[2px] animate-fade-in-up">
             <div className={`flex flex-col items-center p-8 rounded-2xl shadow-2xl border-4 transform transition-all ${
                roundResult === 'WIN' 
                  ? 'bg-blue-900/80 border-yellow-400 scale-110' 
                  : 'bg-gray-900/80 border-gray-600 animate-shake'
             }`}>
                <h2 className={`text-4xl font-bold mb-6 ${roundResult === 'WIN' ? 'text-yellow-300 drop-shadow-md' : 'text-gray-400'}`}>
                   {roundResult === 'WIN' ? 'VICTORY!' : 'DEFEAT...'}
                </h2>

                <div className="flex gap-8 items-center">
                   <div className={`flex flex-col items-center ${roundResult === 'WIN' ? 'animate-bounce' : 'grayscale opacity-80'}`}>
                      <img 
                        src={UNIT_TEMPLATES['xiaohu'].avatar} 
                        className="w-20 h-20 rounded-full border-2 border-white shadow-lg bg-gray-800"
                      />
                   </div>
                   <div className="text-4xl">
                      {roundResult === 'WIN' ? '❤️' : '💔'}
                   </div>
                   <div className={`flex flex-col items-center ${roundResult === 'WIN' ? 'animate-bounce' : 'grayscale opacity-80'}`} style={{ animationDelay: '0.1s' }}>
                      <img 
                        src={UNIT_TEMPLATES['kewen'].avatar} 
                        className="w-20 h-20 rounded-full border-2 border-white shadow-lg bg-gray-800"
                      />
                   </div>
                </div>

                <p className="mt-6 text-xl font-bold text-white">
                   {roundResult === 'WIN' ? '我们是最棒的！' : '别灰心，我们在一起！'}
                </p>
             </div>
          </div>
        )}

        {phase === GamePhase.GAME_OVER && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-50">
            <div className="text-center">
              <h2 className="text-4xl text-red-500 font-bold mb-4 flex items-center justify-center gap-2"><Skull size={40}/> 游戏结束</h2>
              <p className="text-gray-400 mb-6">在这段旅途中倒下了...</p>
              <button onClick={() => setPhase(GamePhase.MENU)} className="px-6 py-3 bg-white text-black font-bold rounded hover:scale-105 transition">返回菜单</button>
            </div>
          </div>
        )}
        
        {phase === GamePhase.VICTORY && (
          <div className="absolute inset-0 bg-gradient-to-br from-pink-900 via-purple-900 to-indigo-900 flex flex-col items-center justify-center z-50 overflow-hidden">
             
             {/* Floating Hearts Background */}
             {Array.from({ length: 20 }).map((_, i) => (
                <div 
                  key={i}
                  className="absolute text-pink-500/30 animate-float-heart pointer-events-none select-none"
                  style={{ 
                    left: `${Math.random() * 100}%`,
                    animationDelay: `${Math.random() * 5}s`,
                    fontSize: `${Math.random() * 40 + 20}px`
                  }}
                >
                  ❤️
                </div>
             ))}
             
             <div className="relative z-10 text-center animate-fade-in-up space-y-8">
                 <div className="flex justify-center items-end -space-x-4 mb-6">
                    <img 
                      src={UNIT_TEMPLATES['xiaohu'].avatar} 
                      className="w-32 h-32 rounded-full border-4 border-blue-400 shadow-[0_0_30px_rgba(59,130,246,0.5)] z-0 transform -rotate-6" 
                    />
                    <Heart size={64} className="text-red-500 z-10 animate-gentle-pulse drop-shadow-lg mb-4" fill="currentColor" />
                    <img 
                      src={UNIT_TEMPLATES['kewen'].avatar} 
                      className="w-32 h-32 rounded-full border-4 border-pink-400 shadow-[0_0_30px_rgba(236,72,153,0.5)] z-0 transform rotate-6" 
                    />
                 </div>

                 <h1 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-pink-300 to-purple-300 drop-shadow-sm">
                   幸福结局
                 </h1>
                 
                 <div className="bg-black/30 p-6 rounded-xl backdrop-blur-md max-w-lg mx-auto border border-white/10">
                    <p className="text-2xl text-white font-bold mb-4">
                      "在这个充满未知的世界里，只要有你在身边，就是最好的归宿。"
                    </p>
                    <p className="text-gray-300 italic">
                      {storyText || "小胡和可文永远相爱，一起开心快乐！"}
                    </p>
                 </div>

                 <button 
                   onClick={() => setPhase(GamePhase.MENU)}
                   className="px-10 py-4 bg-white text-pink-900 font-bold rounded-full text-xl hover:bg-pink-100 hover:scale-105 transition shadow-xl flex items-center gap-2 mx-auto"
                 >
                   <RefreshCw /> 再次回味
                 </button>
             </div>
          </div>
        )}
      </main>

      {/* Bottom Control Bar */}
      {(phase === GamePhase.PREPARATION || phase === GamePhase.BATTLE || phase === GamePhase.ROUND_OVER) && (
        <div className="h-48 bg-gray-800/90 backdrop-blur-md border-t border-gray-700 flex flex-col md:flex-row relative z-20">
          
          {/* Bench Area */}
          <div className="flex-1 p-4 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-gray-700 relative bg-gray-800/50">
            <h3 className="text-xs font-bold text-gray-400 mb-2 uppercase tracking-widest w-full text-center">备战席 ({bench.length}/{MAX_BENCH_SLOTS})</h3>
            <div className="flex gap-2 md:gap-4 h-20 md:h-24 bg-gray-900/50 p-2 rounded-xl border border-gray-700/50">
              {Array.from({ length: MAX_BENCH_SLOTS }).map((_, i) => {
                 const unit = bench[i];
                 return (
                    <div 
                      key={i} 
                      className={`
                        w-16 h-16 md:w-20 md:h-20 rounded-lg border-2 border-dashed border-gray-600 flex items-center justify-center relative transition-colors
                        ${selectedUnitId && !unit ? 'hover:border-yellow-400 hover:bg-yellow-500/10 cursor-pointer' : ''}
                      `}
                      onClick={() => handleBenchSlotClick(i)}
                    >
                      {unit ? (
                        <UnitComponent 
                          unit={unit} 
                          isSelected={selectedUnitId === unit.id}
                          onClick={() => handleUnitClick(unit.id)}
                          onDragStart={phase === GamePhase.PREPARATION ? (e) => e.dataTransfer.setData("unitId", unit.id) : undefined}
                          gamePhase={phase}
                          roundResult={roundResult}
                        />
                      ) : (
                        <span className="text-gray-700 text-xs">{i+1}</span>
                      )}
                    </div>
                 );
              })}
            </div>
            
            {/* Action Buttons (Mobile mostly) */}
            <div className="absolute bottom-2 right-2 md:hidden">
               <button 
                 onClick={handleReroll}
                 disabled={gold < DIFFICULTY_SETTINGS[difficulty].rerollCost || phase !== GamePhase.PREPARATION}
                 className="p-2 bg-blue-900 rounded-full text-blue-200 disabled:opacity-50"
               >
                 <RefreshCw size={16} />
               </button>
            </div>
          </div>

          {/* Shop Area */}
          <div className="flex-[2] p-2 md:p-4 bg-gray-900/80 flex flex-col justify-center">
             <div className="flex justify-between items-center mb-2 px-2">
                <div className="flex items-center gap-2">
                   <span className="text-xs font-bold text-gray-400 uppercase">招募中心</span>
                   <div className="text-xs text-gray-500 flex items-center gap-1 bg-gray-800 px-2 py-0.5 rounded">
                      <span className="w-2 h-2 rounded-full bg-gray-400"></span> 普通
                      <span className="w-2 h-2 rounded-full bg-green-400"></span> 稀有
                      <span className="w-2 h-2 rounded-full bg-blue-400"></span> 史诗
                   </div>
                </div>
                <div className="flex gap-4">
                   <button 
                     onClick={handleReroll}
                     disabled={gold < DIFFICULTY_SETTINGS[difficulty].rerollCost || phase !== GamePhase.PREPARATION}
                     className="flex items-center gap-1 text-xs md:text-sm bg-blue-900 hover:bg-blue-800 px-3 py-1 rounded border border-blue-700 text-blue-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                   >
                     <RefreshCw size={14} className={gold >= DIFFICULTY_SETTINGS[difficulty].rerollCost ? "animate-spin-slow" : ""} /> 
                     刷新 (-{DIFFICULTY_SETTINGS[difficulty].rerollCost})
                   </button>
                   
                   <button 
                     onClick={startRound}
                     disabled={phase !== GamePhase.PREPARATION}
                     className={`
                       flex items-center gap-1 text-xs md:text-sm px-4 py-1 rounded font-bold shadow-lg transition-all
                       ${phase === GamePhase.PREPARATION 
                          ? 'bg-green-600 hover:bg-green-500 text-white hover:scale-105 animate-pulse' 
                          : 'bg-gray-700 text-gray-500 cursor-not-allowed'}
                     `}
                   >
                     <Sword size={14} /> 战斗!
                   </button>
                </div>
             </div>

             {/* Shop Cards */}
             <div className="grid grid-cols-5 gap-2 h-28 md:h-32">
                {shopUnits.map((templateId, idx) => {
                   const template = UNIT_TEMPLATES[templateId];
                   const canAfford = gold >= template.cost;
                   return (
                      <div 
                        key={`${templateId}-${idx}`}
                        onClick={() => phase === GamePhase.PREPARATION && buyUnit(templateId)}
                        className={`
                           relative rounded-lg border flex flex-col items-center p-1 transition-all duration-200 group overflow-hidden
                           ${canAfford && phase === GamePhase.PREPARATION ? 'cursor-pointer hover:-translate-y-1 hover:shadow-[0_0_15px_rgba(59,130,246,0.4)]' : 'opacity-60 cursor-not-allowed'}
                           ${template.templateId === 'xiaohu' ? 'bg-blue-900/20 border-blue-500/50' : 
                             template.templateId === 'kewen' ? 'bg-pink-900/20 border-pink-500/50' : 
                             'bg-gray-800 border-gray-700'}
                        `}
                      >
                         {/* Cost Badge */}
                         <div className="absolute top-1 right-1 z-10 flex items-center gap-0.5 bg-black/60 px-1.5 rounded text-yellow-400 text-[10px] font-bold backdrop-blur-sm">
                            <Coins size={10} /> {template.cost}
                         </div>
                         
                         {/* Synergy Badges (Mini) */}
                         <div className="absolute top-1 left-1 z-10 flex flex-col gap-0.5">
                            {template.traits.map(t => (
                               <div key={t} className="w-3 h-3 md:w-4 md:h-4 rounded-full bg-gray-900 border border-gray-600 flex items-center justify-center text-[8px]" title={SYNERGIES[t].name}>
                                  {SYNERGIES[t].icon}
                               </div>
                            ))}
                         </div>

                         <div className="flex-1 w-full flex items-center justify-center mt-2">
                            <UnitComponent unit={{...template, id: 'shop', level: 1, stats: template.stats, currentHp: 1, currentMana: 0, position: null, isEnemy: false, actionState: 'idle', actionId: 0, baseStats: template.stats} as Unit} isShop={true} showHealthBar={false} />
                         </div>
                         
                         <div className="w-full text-center mt-1">
                            <div className="text-[10px] md:text-xs font-bold truncate text-gray-200 group-hover:text-white">{template.name}</div>
                            <div className="text-[8px] md:text-[10px] text-gray-500 truncate">{template.unitClass}</div>
                         </div>
                      </div>
                   );
                })}
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
