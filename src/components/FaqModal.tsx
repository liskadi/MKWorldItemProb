import React, { useEffect, useState } from 'react';

export interface FaqItem {
  id: string;
  question: string;
  tag: string;
  answer: React.ReactNode;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'what-is-mkworlditemprob',
    tag: 'Project & Decompilation',
    question: 'What is MKWorldItemProb, and how was this data obtained?',
    answer: (
      <>
        <p>
          <strong>MKWorldItemProb</strong> is an interactive item probability matrix, global availability cap reference,
          and real-time scenario calculator for <em>Mario Kart World</em> (<code>v1.9.0</code>).
        </p>
        <p>
          Unlike traditional community charts built from manual item-box sampling, every weight, timing gate, position
          clamp, and cap in this application was extracted directly by <strong>liskadi</strong> through static
          decompilation and reverse engineering of the game&apos;s executable binary (<code>main</code>) and
          parameter archives (<code>general_format.Product_190.sarc.zs</code>).
        </p>
      </>
    ),
  },
  {
    id: 'how-reverse-engineered',
    tag: 'Reverse Engineering',
    question: 'How was Mario Kart World decompiled and reverse engineered for this tool?',
    answer: (
      <>
        <p>
          To reconstruct the exact item roulette logic, <strong>liskadi</strong> decompiled the ARM64 item-slot
          director routines in <code>main</code> and mapped how the game reads its binary parameter tables (
          <code>24KartRace.game__ItemTableGParam.bgyml</code> and{' '}
          <code>Default.game__ItemOwnerGParam.bgyml</code>).
        </p>
        <p>
          This reverse-engineering work revealed the complete multi-stage decision pipeline: how player placements map into
          item pools in 12-player and 24-player lobbies, how opening race timers clamp placement pools during the first
          30 seconds, when each of the 27 pullable race items unlocks, how distance behind 1st place shifts your pool,
          and how inventory duplicate rules and server checks filter the roulette before a random roll occurs.
        </p>
      </>
    ),
  },
  {
    id: 'weighted-roulette-math',
    tag: 'Lottery Math',
    question: 'How does the game calculate item probabilities from raw weights?',
    answer: (
      <>
        <p>
          Each placement column in an item table assigns integer <strong>weights</strong> (<code>W</code>) to all 27
          pullable race items. When you touch an Item Box, the engine builds your active pool by taking the base weights
          for your effective placement pool and setting <code>W = 0</code> for any item that is currently:
        </p>
        <ul>
          <li>Locked out by the opening race timer (first 25s, 30s, or 35s)</li>
          <li>
            Blocked by Slot 2 restrictions (<code>No 2x Slot</code> duplicate prevention, or holding an orbiting triple —{' '}
            <strong>Triple Bananas</strong>, <strong>Triple Green Shells</strong>, or{' '}
            <strong>Triple Red Shells</strong> — which blocks all three in Slot 2; <strong>Triple Mushrooms</strong>{' '}
            remain allowed)
          </li>
          <li>On an active room-wide cooldown (started when pulled) or at its maximum simultaneous race cap</li>
        </ul>
        <p>
          The exact probability of rolling any remaining eligible item is its active weight divided by the sum of all
          active weights in that column: <code>Probability (%) = (W / ΣW) × 100</code>.
        </p>
      </>
    ),
  },
  {
    id: 'five-time-phases-and-clamps',
    tag: 'Phases & Clamps',
    question: 'Why are there 4 Race Time Phases (0s to 35s+), and what do "Clamped" positions mean?',
    answer: (
      <>
        <p>
          <em>Mario Kart World</em> does not activate its full item table immediately when a race starts. Instead, the
          first 35 seconds of every race progress through <strong>4 time phases</strong> controlled by two mechanisms:
          per-item opening lockout timers and opening placement clamps:
        </p>
        <ul>
          <li>
            <strong>Phase 1 (0s – 25s):</strong> Only 10 basic items are unlocked (17 items, including Triple Green
            Shells as of <code>v1.9.0</code>, are locked out). In addition, opening position clamps force{' '}
            <code>1st</code> place to pull from <code>4th</code> place&apos;s item pool, <code>2nd–4th</code> to pull
            from <code>5th</code>, and <code>8th+</code> to pull from <code>7th</code> so the opening pack isn&apos;t
            immediately flooded with power items.
          </li>
          <li>
            <strong>Phase 2 (25s – 30s):</strong> Front and mid-pack clamps expire (<code>1st–7th</code> pull normally)
            and 10 mid-tier items (including Triple Green Shells) unlock, while <code>8th+</code> remains clamped to{' '}
            <code>7th</code> place&apos;s pool for 5 more seconds.
          </li>
          <li>
            <strong>Phase 3 (30s – 35s):</strong> All position clamps expire so every placement pulls its true pool, and
            Super Horn, Blooper, Kamek, and Bullet Bill unlock.
          </li>
          <li>
            <strong>Phase 4 (35s+):</strong> Golden Mushroom, Spiny Shell (Blue Shell), and Lightning (moved up from 45s
            in <code>v1.9.0</code>) unlock, making all 27 race items and all placement pools 100% active.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'lobby-size-12p-vs-24p',
    tag: '12P vs. 24P Lobbies',
    question: 'How do 24-Player lobbies map into the 12 item probability pools?',
    answer: (
      <>
        <p>
          Internally, each item probability table defines <strong>12 placement pools</strong> (<code>1st</code> through{' '}
          <code>12th</code>). In a 12-player race, each placement maps 1-to-1 to its matching pool.
        </p>
        <p>
          In a 24-player race, the game uses <code>ItemRankTable</code> to group the 24 placements into those 12 pools:{' '}
          <code>1st → 1st</code>, <code>2nd → 2nd</code>, <code>3rd → 3rd</code>, <code>4th → 4th</code>,{' '}
          <code>5th → 5th</code>, <code>6th–7th → 6th</code>, <code>8th–10th → 7th</code>, <code>11th–14th → 8th</code>,{' '}
          <code>15th–18th → 9th</code>, <code>19th–21st → 10th</code>, <code>22nd–23rd → 11th</code>, and{' '}
          <code>24th → 12th</code>. You can view 24-player probabilities either across all 24 individual placements or
          condensed into the 12 grouped tiers.
        </p>
      </>
    ),
  },
  {
    id: 'table-sources',
    tag: 'Item Tables',
    question: 'What is the difference between "Standard Race" and "CPU/AI Racers"?',
    answer: (
      <>
        <p>
          <strong>Standard Race</strong> (<code>ItemTableStandard</code>) is the primary probability table used by human
          players in Grand Prix, VS Race, and Online Race modes.
        </p>
        <p>
          <strong>CPU/AI Racers</strong> (<code>ItemTableSimpleCom</code>) is a dedicated table used exclusively by
          computer-controlled (COM) opponents. It adjusts the weights of several disruptive and comeback items so AI
          racers behave consistently across single-player and mixed lobbies.
        </p>
      </>
    ),
  },
  {
    id: 'caps-cooldowns-server-check',
    tag: 'Caps & Server Rules',
    question: 'What do "World Racer Cap", "Global Cooldown", and "Online Server Check" mean?',
    answer: (
      <>
        <ul>
          <li>
            <strong>World Racer Cap &amp; Max Held:</strong> Each item type has a maximum limit on how many instances
            can exist on the course and in racer inventories at the same time (for example, at most 1 Spiny Shell, 1
            Blooper, 1 Kamek, 3 Bullet Bills/Lightnings, or 150 Mushrooms as of <code>v1.9.0</code>). Items without an
            explicit cap entry (<strong>Coin</strong>, <strong>Feather</strong>, and <strong>Hammer</strong>) inherit
            the engine default cap of <code>100</code> actors — meaning all <code>12/12</code> or <code>24/24</code>{' '}
            racers (including both 1st and 2nd) can hold a Coin or Feather at the same time, while{' '}
            <code>No 2x Slot</code> only stops one racer from holding two copies. Multi-piece items like Triple Shells (
            <code>3</code> per pull) or Fire/Ice Flowers (<code>8</code> per pull) deduct their piece count from the
            shared cap.
          </li>
          <li>
            <strong>Global Cooldown (Starts on Pull):</strong> Four items trigger a room-wide cooldown timer{' '}
            <strong>when pulled</strong> (not when used): <strong>Blooper (30s)</strong>,{' '}
            <strong>Kamek (45s)</strong>, <strong>Spiny Shell (90s)</strong>, and <strong>Lightning (90s)</strong>.
            Online matches subtract <code>4s</code> (<code>26s</code>, <code>41s</code>, <code>86s</code>,{' '}
            <code>86s</code>). For example, if a player holds a Spiny Shell past 90s (86s online) and then uses it,
            its cooldown has already finished and clearing the 1-per-room cap lets another racer pull one on the very
            next item set; because Lightning has a room cap of <code>3</code>, another can even be pulled after the
            cooldown expires while the first is held.
          </li>
          <li>
            <strong>Online Server Check &amp; Anti-Cheat Limits:</strong> In online matches, restricted items marked
            with <code>Online Server Check</code> require real-time verification from the game server while your item
            roulette spins to guarantee that global caps and cooldowns are never exceeded across the room. Additionally,{' '}
            <code>v1.9.0</code> enforces per-player online Anti-Cheat (<code>AC</code>) limits on{' '}
            <strong>Spiny Shell</strong> and <strong>Lightning</strong>: up to <code>3</code> uses per item before{' '}
            <code>3:00</code> in normal races (or <code>6</code> uses before <code>8:00</code> in long races like
            Knockout Tour), and forbidden before <code>30s</code>.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'double-item-box-odds',
    tag: 'Calculator & Slot 2',
    question: 'How does the Double Item Box (≥1) probability calculation work?',
    answer: (
      <>
        <p>
          In <em>Mario Kart World</em> (<code>IsEnableSame = false</code>), <strong>no</strong> pullable race item can
          be rolled in Slot 2 if you already hold that item in Slot 1. In addition, holding any orbiting triple item (
          <strong>Triple Bananas</strong>, <strong>Triple Green Shells</strong>, or <strong>Triple Red Shells</strong>)
          in Slot 1 blocks all three orbiting triples from rolling in Slot 2 — whereas{' '}
          <strong>Triple Mushrooms</strong> are exempt (holding an orbiting triple still allows Triple Mushrooms in
          Slot 2, and holding Triple Mushrooms only blocks another Triple Mushroom).
        </p>
        <p>
          When you hit a <strong>Double Item Box</strong> with two empty slots, your second slot&apos;s probability
          distribution dynamically shifts based on whichever item landed in Slot 1. If Slot 1 is already occupied, only
          Slot 2 is rolled. Section 03&apos;s calculator evaluates all eligible Slot 1/Slot 2 paths — including active
          Section 3 <strong>Room State</strong> caps and cooldowns — to give exact conditional odds.
        </p>
      </>
    ),
  },
];

interface FaqModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FaqModal: React.FC<FaqModalProps> = ({ isOpen, onClose }) => {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    'what-is-mkworlditemprob': true,
  });

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleItem = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = () => {
    setOpenIds(Object.fromEntries(FAQ_ITEMS.map((it) => [it.id, true])));
  };

  const collapseAll = () => setOpenIds({});

  return (
    <div
      className="faq-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="faq-modal-title"
      onClick={onClose}
    >
      <div className="faq-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="faq-modal-header">
          <div className="faq-modal-title-group">
            <div className="section-eyebrow">REVERSE ENGINEERING &amp; METHODOLOGY FAQ</div>
            <h2 id="faq-modal-title">Frequently Asked Questions</h2>
            <p className="faq-modal-subtitle">
              How <strong>MKWorldItemProb</strong> works and how <em>Mario Kart World</em> (<code>v1.9.0</code>) was
              decompiled by <strong>liskadi</strong>.
            </p>
          </div>

          <div className="faq-modal-actions">
            <button type="button" className="faq-action-btn" onClick={expandAll}>
              Expand All
            </button>
            <button type="button" className="faq-action-btn" onClick={collapseAll}>
              Collapse All
            </button>
            <button
              type="button"
              className="faq-close-btn"
              onClick={onClose}
              aria-label="Close FAQ Modal"
              title="Close (Esc)"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="faq-accordion-list">
          {FAQ_ITEMS.map((item, idx) => {
            const isExpanded = !!openIds[item.id];
            return (
              <div
                key={item.id}
                className={`faq-accordion-item ${isExpanded ? 'is-open' : ''}`}
              >
                <button
                  type="button"
                  className="faq-question-btn"
                  aria-expanded={isExpanded}
                  onClick={() => toggleItem(item.id)}
                >
                  <span className="faq-q-index">Q{idx + 1}</span>
                  <span className="faq-q-text">{item.question}</span>
                  <span className="faq-q-tag">{item.tag}</span>
                  <span className="faq-chevron" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      width="18"
                      height="18"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </span>
                </button>

                <div className="faq-answer-wrapper" aria-hidden={!isExpanded}>
                  <div className="faq-answer-inner">
                    <div className="faq-answer-content">{item.answer}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="faq-modal-footer">
          <button type="button" className="faq-done-btn" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
