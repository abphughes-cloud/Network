import React, { useMemo, useState } from 'react';

const HEALTH_TIERS = [
  { key: 'thriving', label: 'Thriving', maxDays: 14, color: '#7CFF9B' },
  { key: 'healthy', label: 'Healthy', maxDays: 45, color: '#A8E890' },
  { key: 'needs-water', label: 'Needs water', maxDays: 90, color: '#D6C46B' },
  { key: 'wilting', label: 'Wilting', maxDays: 180, color: '#E68A5B' },
  { key: 'dying', label: 'Dying', maxDays: 365, color: '#B85A4D' },
  { key: 'lost-touch', label: 'Lost touch', maxDays: Infinity, color: '#8E8E8E' },
];

const PROJECT_COLORS = {
  'Apollo Platform': '#63D471',
  'Meridian AI': '#5DA9E9',
  'Lighthouse Ops': '#F08CC0',
  'Orion Security': '#F4C95D',
  'Nimbus Data': '#A988E2',
  'Atlas Partnerships': '#FF9F68',
  'Harbor Growth': '#4BC3B5',
  'Summit Labs': '#8FD17E',
};

const CONTACT_SEED = [
  ['Avery Chen', 'Northstar Biotech', 'Apollo Platform', 3, 'Discussed pilot rollout and hiring plans.'],
  ['Jordan Patel', 'Blue Ember Studio', 'Meridian AI', 8, 'Shared model benchmark notes and next sprint timeline.'],
  ['Mina Alvarez', 'KitePath Health', 'Lighthouse Ops', 12, 'Checking in about API migration blockers.'],
  ['Chris Morgan', 'Pioneer Freight', 'Orion Security', 15, 'Set follow-up for SOC2 prep session.'],
  ['Noah Kim', 'Verity Finance', 'Nimbus Data', 19, 'Reconnected after conference panel in Austin.'],
  ['Leah Rossi', 'Signal House', 'Atlas Partnerships', 24, 'Potential intro to enterprise buyer.'],
  ['Eli Thompson', 'Cedar & Co.', 'Harbor Growth', 28, 'Reviewed referral campaign numbers.'],
  ['Priya Das', 'Arclight Foods', 'Summit Labs', 33, 'Brainstormed product analytics instrumentation.'],
  ['Marcus Lee', 'Lumen Robotics', 'Apollo Platform', 39, 'Quarterly architecture sync and roadmap update.'],
  ['Dana Brooks', 'Helio Transit', 'Meridian AI', 44, 'Asked for budget timing and contract scope.'],
  ['Sofia Nguyen', 'Quanta Legal', 'Lighthouse Ops', 51, 'Needs deck for board update.'],
  ['Ian Cooper', 'Ridgeview Capital', 'Orion Security', 63, 'Planned security tabletop drill collaboration.'],
  ['Yara Haddad', 'Mosaic Retail', 'Nimbus Data', 71, 'Pending intro to their analytics lead.'],
  ['Ben Okafor', 'AeroPeak Energy', 'Atlas Partnerships', 79, 'Sent partnership one-pager and terms.'],
  ['Jules Park', 'Stonebridge Media', 'Harbor Growth', 86, 'Requested campaign attribution audit.'],
  ['Hana Soto', 'Willow Medical', 'Summit Labs', 93, 'Follow-up overdue on data governance concerns.'],
  ['Theo Ramirez', 'Vertex Manufacturing', 'Apollo Platform', 105, 'Needs revised integration estimate.'],
  ['Grace Liu', 'Praxis Insurance', 'Meridian AI', 118, 'Exploring internal champion alignment.'],
  ['Caleb Wright', 'Tern Logistics', 'Lighthouse Ops', 126, 'Quiet since procurement questionnaire.'],
  ['Nia Shah', 'Brightline Schools', 'Orion Security', 139, 'Security workshop interest went cold.'],
  ['Samir Ali', 'Orbit Telecom', 'Nimbus Data', 151, 'Potential re-engagement in Q3.'],
  ['Maya Ford', 'Riverbank Hotels', 'Atlas Partnerships', 167, 'Contact switched teams; need warm re-intro.'],
  ['Owen Hall', 'Palisade Ventures', 'Harbor Growth', 179, 'Investor network intro pending.'],
  ['Isla Bennett', 'Beacon Civic', 'Summit Labs', 188, 'No reply after pilot summary.'],
  ['Ravi Menon', 'Spruce Works', 'Apollo Platform', 205, 'Long pause since contract redlines.'],
  ['Emma Clarke', 'Evergreen Realty', 'Meridian AI', 224, 'Should revisit before annual planning cycle.'],
  ['Diego Silva', 'Faraday Mobility', 'Lighthouse Ops', 247, 'Used to be highly engaged, now dormant.'],
  ['Lila Perry', 'Golden Finch Press', 'Orion Security', 269, 'Missed last two follow-up windows.'],
  ['Kofi Mensah', 'Apex Manufacturing', 'Nimbus Data', 286, 'Relationship fading; restart with value add.'],
  ['Nora Blake', 'Summit Credit Union', 'Atlas Partnerships', 314, 'No contact since strategy offsite.'],
  ['Tessa Cole', 'Maple Cloud', 'Harbor Growth', 338, 'Needs thoughtful check-in message.'],
  ['Adrian Bell', 'Sunline Renewables', 'Summit Labs', 362, 'At risk of total inactivity.'],
  ['Zoe Hart', 'Novus Care', 'Apollo Platform', 402, 'Lost touch after org restructure.'],
  ['Malik Grant', 'Forge Digital', 'Meridian AI', 447, 'Former champion left company.'],
  ['Carmen Vega', 'Pinegate Systems', 'Lighthouse Ops', 523, 'No interaction in over a year.'],
];

const dayMs = 24 * 60 * 60 * 1000;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const hashString = (input) => {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

const makeRng = (seed) => {
  let state = seed || 1;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
};

const mixHex = (hexA, hexB, t) => {
  const norm = (hex) => hex.replace('#', '');
  const a = norm(hexA);
  const b = norm(hexB);
  const ar = parseInt(a.slice(0, 2), 16);
  const ag = parseInt(a.slice(2, 4), 16);
  const ab = parseInt(a.slice(4, 6), 16);
  const br = parseInt(b.slice(0, 2), 16);
  const bg = parseInt(b.slice(2, 4), 16);
  const bb = parseInt(b.slice(4, 6), 16);
  const toHex = (n) => n.toString(16).padStart(2, '0');
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const c = Math.round(ab + (bb - ab) * t);
  return `#${toHex(r)}${toHex(g)}${toHex(c)}`;
};

const getDaysSince = (lastContact) => Math.floor((Date.now() - new Date(lastContact).getTime()) / dayMs);

const getTier = (days) => HEALTH_TIERS.find((tier) => days <= tier.maxDays) || HEALTH_TIERS[HEALTH_TIERS.length - 1];

const getHealthScore = (days) => clamp(1 - days / 420, 0, 1);

const formatDate = (value) => new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

const Firefly = ({ id, x, y, delay, duration, radius }) => (
  <g opacity="0.8">
    <circle cx={x} cy={y} r={radius} fill="#f8ffb5">
      <animate attributeName="opacity" values="0.15;0.95;0.2" dur={`${duration}s`} begin={`${delay}s`} repeatCount="indefinite" />
      <animate attributeName="cx" values={`${x - 3};${x + 3};${x - 1};${x - 3}`} dur={`${duration * 1.8}s`} begin={`${delay}s`} repeatCount="indefinite" />
      <animate attributeName="cy" values={`${y + 1};${y - 4};${y + 2};${y + 1}`} dur={`${duration * 1.4}s`} begin={`${delay + 0.3}s`} repeatCount="indefinite" />
    </circle>
    <circle cx={x} cy={y} r={radius * 3} fill="none" stroke="#efff9d" strokeOpacity="0.35">
      <animate attributeName="r" values={`${radius * 2};${radius * 3.8};${radius * 2}`} dur={`${duration}s`} begin={`${delay}s`} repeatCount="indefinite" />
      <animate attributeName="opacity" values="0.45;0;0.45" dur={`${duration}s`} begin={`${delay}s`} repeatCount="indefinite" />
    </circle>
  </g>
);

const GroundMist = ({ width, baseY }) => (
  <g>
    {[0, 1, 2].map((i) => (
      <ellipse
        key={`mist-${i}`}
        cx={width * (0.24 + i * 0.28)}
        cy={baseY + 18 + i * 4}
        rx={width * 0.22}
        ry={20 + i * 4}
        fill="rgba(201, 229, 213, 0.12)"
      >
        <animate attributeName="cx" values={`${width * (0.2 + i * 0.26)};${width * (0.26 + i * 0.3)};${width * (0.2 + i * 0.26)}`} dur={`${26 + i * 5}s`} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.08;0.18;0.08" dur={`${12 + i * 3}s`} repeatCount="indefinite" />
      </ellipse>
    ))}
  </g>
);

const Tree = ({ contact, x, groundY, selected, onSelect }) => {
  const days = getDaysSince(contact.lastContact);
  const tier = getTier(days);
  const healthScore = getHealthScore(days);
  const projectColor = PROJECT_COLORS[contact.project] || '#80cfa9';

  const rng = makeRng(hashString(contact.id));
  const trunkHeight = 28 + healthScore * 74 + rng() * 8;
  const canopyScale = clamp(0.25 + healthScore * 0.95, 0.15, 1.15);
  const trunkLean = (rng() - 0.5) * 7;
  const trunkWidth = clamp(2 + healthScore * 3.4, 1.5, 5.8);
  const sway = tier.key === 'thriving' || tier.key === 'healthy';
  const isBare = tier.key === 'lost-touch';
  const showBranches = tier.key === 'wilting' || tier.key === 'dying' || tier.key === 'lost-touch';
  const desaturation = clamp(1 - healthScore, 0, 0.85);

  const canopyColor = mixHex(projectColor, '#7a7a7a', desaturation);
  const trunkColor = mixHex(projectColor, '#6f6257', 0.5 + desaturation * 0.5);

  const leafCount = Math.round(3 + canopyScale * 9);
  const leaves = [...Array(leafCount)].map((_, idx) => {
    const angle = (Math.PI * 2 * idx) / leafCount;
    const spread = 10 + rng() * 18 + canopyScale * 12;
    const lx = Math.cos(angle) * spread * (0.7 + rng() * 0.5);
    const ly = -trunkHeight + Math.sin(angle) * (8 + rng() * 8) - 8;
    const rx = 6 + canopyScale * 8 + rng() * 6;
    const ry = 5 + canopyScale * 6 + rng() * 5;
    return { lx, ly, rx, ry, key: `${contact.id}-leaf-${idx}` };
  });

  const branchCount = 2 + Math.floor((1 - healthScore) * 5);
  const branches = [...Array(branchCount)].map((_, idx) => {
    const dir = idx % 2 === 0 ? -1 : 1;
    const by = groundY - trunkHeight + 10 + idx * 7;
    const len = 12 + rng() * 15 + (1 - healthScore) * 12;
    return {
      x1: x + trunkLean * 0.3,
      y1: by,
      x2: x + trunkLean * 0.3 + dir * len,
      y2: by - (6 + rng() * 10),
      key: `${contact.id}-branch-${idx}`,
    };
  });

  return (
    <g
      onClick={() => onSelect(contact.id)}
      style={{ cursor: 'pointer' }}
      role="button"
      aria-label={`tree-${contact.name}`}
    >
      {selected && (
        <circle cx={x} cy={groundY - trunkHeight * 0.75} r={36} fill="none" stroke="#9fffc8" strokeWidth="1.5" strokeDasharray="5 5">
          <animate attributeName="r" values="30;37;30" dur="1.6s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.35;1;0.35" dur="1.6s" repeatCount="indefinite" />
        </circle>
      )}
      <g>
        {sway && (
          <animateTransform
            attributeName="transform"
            type="rotate"
            values={`0 ${x} ${groundY};2.2 ${x} ${groundY};-2 ${x} ${groundY};0 ${x} ${groundY}`}
            dur={`${5 + rng() * 2}s`}
            repeatCount="indefinite"
          />
        )}

        <line
          x1={x}
          y1={groundY}
          x2={x + trunkLean}
          y2={groundY - trunkHeight}
          stroke={trunkColor}
          strokeWidth={trunkWidth}
          strokeLinecap="round"
        />

        {showBranches &&
          branches.map((branch) => (
            <line
              key={branch.key}
              x1={branch.x1}
              y1={branch.y1}
              x2={branch.x2}
              y2={branch.y2}
              stroke={mixHex(trunkColor, '#4f4b46', 0.35)}
              strokeWidth={1.4}
              strokeLinecap="round"
            />
          ))}

        {!isBare &&
          leaves.map((leaf) => (
            <ellipse
              key={leaf.key}
              cx={x + trunkLean + leaf.lx}
              cy={groundY + leaf.ly}
              rx={leaf.rx}
              ry={leaf.ry}
              fill={canopyColor}
              opacity={0.45 + healthScore * 0.5}
            />
          ))}

        {tier.key === 'thriving' && (
          <circle cx={x + trunkLean} cy={groundY - trunkHeight - 8} r={14} fill="none" stroke="#9FFFC8" strokeOpacity="0.65">
            <animate attributeName="r" values="8;16;8" dur="2.4s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.65;0.15;0.65" dur="2.4s" repeatCount="indefinite" />
          </circle>
        )}
      </g>
    </g>
  );
};

const NetworkForest = () => {
  const [contacts, setContacts] = useState(() => {
    const now = Date.now();
    return CONTACT_SEED.map(([name, company, project, daysAgo, notes], idx) => ({
      id: `c-${idx + 1}-${name.toLowerCase().replace(/\s+/g, '-')}`,
      name,
      company,
      project,
      notes,
      lastContact: new Date(now - daysAgo * dayMs).toISOString(),
    }));
  });

  const [selectedId, setSelectedId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [groupBy, setGroupBy] = useState('project');
  const [showAlerts, setShowAlerts] = useState(false);

  const enriched = useMemo(
    () =>
      contacts.map((contact) => {
        const days = getDaysSince(contact.lastContact);
        const tier = getTier(days);
        const healthScore = getHealthScore(days);
        return { ...contact, days, tier, healthScore };
      }),
    [contacts],
  );

  const filtered = useMemo(() => (filter === 'all' ? enriched : enriched.filter((c) => c.tier.key === filter)), [enriched, filter]);

  const grouped = useMemo(() => {
    const keyFn = (item) => (groupBy === 'project' ? item.project : item.company);
    const map = new Map();
    filtered.forEach((item) => {
      const key = keyFn(item);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(item);
    });
    return [...map.entries()];
  }, [filtered, groupBy]);

  const selectedContact = enriched.find((c) => c.id === selectedId) || null;
  const neglected = useMemo(() => enriched.filter((c) => c.healthScore < 0.4).sort((a, b) => b.days - a.days), [enriched]);

  const tierCounts = useMemo(
    () =>
      HEALTH_TIERS.reduce((acc, tier) => {
        acc[tier.key] = enriched.filter((contact) => contact.tier.key === tier.key).length;
        return acc;
      }, {}),
    [enriched],
  );

  const width = 1200;
  const height = 540;
  const groundY = 395;
  const panelOpen = showAlerts || selectedContact;

  const groveLayouts = useMemo(() => {
    if (!grouped.length) return [];
    const usableWidth = width - 120;
    const groupWidth = usableWidth / grouped.length;

    return grouped.map(([groupLabel, items], groupIndex) => {
      const left = 60 + groupWidth * groupIndex;
      const localSpacing = groupWidth / (items.length + 1);
      const trees = items.map((item, idx) => ({
        ...item,
        x: left + localSpacing * (idx + 1),
      }));
      return { groupLabel, left, right: left + groupWidth, trees };
    });
  }, [grouped]);

  const waterTree = (id) => {
    setContacts((prev) =>
      prev.map((contact) =>
        contact.id === id
          ? {
              ...contact,
              lastContact: new Date().toISOString(),
            }
          : contact,
      ),
    );
  };

  return (
    <div
      style={{
        fontFamily: '"DM Sans", sans-serif',
        color: '#e7f7e9',
        minHeight: '100vh',
        background: 'radial-gradient(circle at 70% 8%, #283b35 0%, #0f1816 40%, #090d0c 100%)',
        padding: 20,
      }}
    >
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
      <link
        href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Playfair+Display:wght@600;700&display=swap"
        rel="stylesheet"
      />

      <div style={{ display: 'flex', gap: 16, alignItems: 'stretch' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <header
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              marginBottom: 14,
              padding: '12px 16px',
              borderRadius: 16,
              background: 'rgba(26, 39, 33, 0.6)',
              border: '1px solid rgba(143, 197, 164, 0.2)',
            }}
          >
            <div>
              <h1 style={{ margin: 0, fontFamily: '"Playfair Display", serif', letterSpacing: 0.4 }}>🌲 Network Forest</h1>
              <div style={{ opacity: 0.85, fontSize: 14, marginTop: 4 }}>
                {contacts.length} contacts • {neglected.length} neglected
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowAlerts((prev) => !prev)}
              style={{
                background: showAlerts ? '#2f6f54' : 'rgba(56, 82, 69, 0.8)',
                border: '1px solid rgba(196, 242, 212, 0.3)',
                color: '#dff8e2',
                borderRadius: 999,
                padding: '10px 14px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {showAlerts ? 'Hide Alerts' : 'Show Alerts'}
            </button>
          </header>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 8,
              alignItems: 'center',
              marginBottom: 12,
              padding: 12,
              borderRadius: 14,
              background: 'rgba(17, 29, 23, 0.62)',
              border: '1px solid rgba(127, 171, 144, 0.22)',
            }}
          >
            {['all', ...HEALTH_TIERS.map((tier) => tier.key)].map((tierKey) => {
              const tierMeta = HEALTH_TIERS.find((tier) => tier.key === tierKey);
              const label = tierKey === 'all' ? 'All' : tierMeta.label;
              const active = filter === tierKey;
              return (
                <button
                  key={tierKey}
                  type="button"
                  onClick={() => setFilter(tierKey)}
                  style={{
                    borderRadius: 999,
                    border: active ? '1px solid rgba(236, 255, 244, 0.55)' : '1px solid rgba(133, 166, 145, 0.32)',
                    background: active ? 'rgba(79, 120, 94, 0.7)' : 'rgba(33, 49, 40, 0.75)',
                    color: '#eaf8ee',
                    padding: '7px 12px',
                    cursor: 'pointer',
                    fontSize: 13,
                  }}
                >
                  {label}
                </button>
              );
            })}

            <div style={{ marginLeft: 'auto', display: 'flex', border: '1px solid rgba(166, 208, 181, 0.3)', borderRadius: 999 }}>
              {['project', 'company'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setGroupBy(mode)}
                  style={{
                    border: 'none',
                    background: groupBy === mode ? 'rgba(92, 149, 111, 0.8)' : 'rgba(28, 42, 34, 0.72)',
                    color: '#e6f5ea',
                    padding: '7px 14px',
                    borderRadius: 999,
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                  }}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div
            style={{
              borderRadius: 18,
              border: '1px solid rgba(154, 194, 170, 0.25)',
              background: 'linear-gradient(180deg, rgba(14, 23, 20, 0.45), rgba(9, 16, 13, 0.92))',
              overflow: 'hidden',
            }}
          >
            <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: '50vh', minHeight: 360 }}>
              <defs>
                <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#d8ead8" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#d8ead8" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="groundShade" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22362f" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#0f1815" stopOpacity="1" />
                </linearGradient>
              </defs>

              <circle cx={980} cy={75} r={26} fill="#dbe8cf" opacity="0.85" />
              <circle cx={980} cy={75} r={65} fill="url(#moonGlow)" />

              {[...Array(26)].map((_, i) => {
                const rng = makeRng(hashString(`star-${i}`));
                const sx = 30 + rng() * (width - 60);
                const sy = 20 + rng() * 150;
                const r = 0.6 + rng() * 1.7;
                return (
                  <circle key={`star-${i}`} cx={sx} cy={sy} r={r} fill="#ddf1df" opacity={0.45 + rng() * 0.4}>
                    <animate attributeName="opacity" values="0.2;0.9;0.2" dur={`${4 + rng() * 7}s`} repeatCount="indefinite" />
                  </circle>
                );
              })}

              {[...Array(16)].map((_, i) => {
                const rng = makeRng(hashString(`firefly-${i}`));
                return (
                  <Firefly
                    key={`firefly-${i}`}
                    id={`firefly-${i}`}
                    x={70 + rng() * (width - 140)}
                    y={150 + rng() * 170}
                    radius={0.9 + rng() * 1.3}
                    delay={rng() * 4}
                    duration={3 + rng() * 4}
                  />
                );
              })}

              <rect x={0} y={groundY} width={width} height={height - groundY} fill="url(#groundShade)" />
              <line x1={0} y1={groundY} x2={width} y2={groundY} stroke="rgba(140, 190, 160, 0.4)" strokeWidth="1" />

              <GroundMist width={width} baseY={groundY} />

              {groveLayouts.map((group) => (
                <g key={group.groupLabel}>
                  <text
                    x={(group.left + group.right) / 2}
                    y={groundY + 34}
                    fill="rgba(221, 240, 227, 0.73)"
                    textAnchor="middle"
                    style={{ fontSize: 13, letterSpacing: 0.4 }}
                  >
                    {group.groupLabel}
                  </text>

                  {group.trees.map((contact) => (
                    <Tree
                      key={contact.id}
                      contact={contact}
                      x={contact.x}
                      groundY={groundY}
                      selected={selectedId === contact.id}
                      onSelect={(id) => {
                        setSelectedId(id);
                        setShowAlerts(false);
                      }}
                    />
                  ))}
                </g>
              ))}
            </svg>
          </div>

          <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {Object.entries(PROJECT_COLORS).map(([project, color]) => (
              <div key={project} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, opacity: 0.9 }}>
                <span style={{ width: 12, height: 12, borderRadius: 3, background: color, display: 'inline-block' }} />
                {project}
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: 14,
              borderRadius: 14,
              border: '1px solid rgba(131, 173, 149, 0.25)',
              background: 'rgba(16, 25, 21, 0.68)',
              padding: '10px 12px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
              justifyContent: 'space-between',
            }}
          >
            {HEALTH_TIERS.map((tier) => (
              <div key={tier.key} style={{ fontSize: 13 }}>
                <span style={{ opacity: 0.85 }}>{tier.label}:</span>{' '}
                <strong style={{ color: tier.color }}>{tierCounts[tier.key] || 0}</strong>
              </div>
            ))}
          </div>
        </div>

        {panelOpen && (
          <aside
            style={{
              width: 320,
              maxWidth: '40vw',
              borderRadius: 16,
              border: '1px solid rgba(155, 204, 177, 0.28)',
              background: 'rgba(12, 19, 16, 0.92)',
              padding: 14,
              alignSelf: 'flex-start',
            }}
          >
            {showAlerts ? (
              <>
                <h3 style={{ margin: '2px 0 10px', fontFamily: '"Playfair Display", serif' }}>⚠️ Alerts</h3>
                <div style={{ fontSize: 13, opacity: 0.82, marginBottom: 12 }}>Contacts needing urgent care (health &lt; 0.4)</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '70vh', overflow: 'auto' }}>
                  {neglected.length ? (
                    neglected.map((contact) => (
                      <button
                        key={`alert-${contact.id}`}
                        type="button"
                        onClick={() => {
                          setSelectedId(contact.id);
                          setShowAlerts(false);
                        }}
                        style={{
                          textAlign: 'left',
                          background: 'rgba(51, 29, 29, 0.55)',
                          border: '1px solid rgba(182, 104, 96, 0.45)',
                          color: '#ffe9df',
                          borderRadius: 10,
                          padding: '8px 10px',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ fontWeight: 600 }}>{contact.name}</div>
                        <div style={{ fontSize: 12, opacity: 0.85 }}>{contact.company}</div>
                        <div style={{ fontSize: 12, opacity: 0.8 }}>{contact.days} days since contact</div>
                      </button>
                    ))
                  ) : (
                    <div style={{ opacity: 0.85 }}>No neglected contacts. Forest is healthy 🌱</div>
                  )}
                </div>
              </>
            ) : (
              selectedContact && (
                <>
                  <h3 style={{ margin: '2px 0 8px', fontFamily: '"Playfair Display", serif' }}>{selectedContact.name}</h3>
                  <div style={{ fontSize: 13, marginBottom: 4 }}>{selectedContact.company}</div>
                  <div style={{ fontSize: 13, marginBottom: 10, opacity: 0.85 }}>Project: {selectedContact.project}</div>
                  <div style={{ fontSize: 12, opacity: 0.8 }}>Last contact: {formatDate(selectedContact.lastContact)}</div>
                  <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 10 }}>{selectedContact.days} days ago • {selectedContact.tier.label}</div>

                  <div style={{ marginBottom: 12 }}>
                    <div style={{ height: 10, background: 'rgba(255,255,255,0.08)', borderRadius: 999, overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${Math.round(selectedContact.healthScore * 100)}%`,
                          height: '100%',
                          background: selectedContact.tier.color,
                          transition: 'width 220ms ease',
                        }}
                      />
                    </div>
                  </div>

                  <div
                    style={{
                      fontSize: 12,
                      lineHeight: 1.4,
                      padding: 10,
                      borderRadius: 10,
                      background: 'rgba(37, 53, 43, 0.6)',
                      border: '1px solid rgba(126, 168, 141, 0.24)',
                      marginBottom: 12,
                    }}
                  >
                    {selectedContact.notes}
                  </div>

                  <button
                    type="button"
                    onClick={() => waterTree(selectedContact.id)}
                    style={{
                      width: '100%',
                      border: '1px solid rgba(177, 230, 196, 0.42)',
                      background: 'linear-gradient(180deg, #347352, #295a42)',
                      color: '#f0fff4',
                      padding: '10px 12px',
                      borderRadius: 10,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    💧 Water this tree
                  </button>
                </>
              )
            )}
          </aside>
        )}
      </div>
    </div>
  );
};

export default NetworkForest;
