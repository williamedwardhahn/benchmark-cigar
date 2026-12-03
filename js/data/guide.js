// Editorial content for the Guide tab.

export const anatomy = {
  capa: {
    step: '01 / Outer',
    short: 'Capa',
    title: 'Capa — the wrapper',
    subtitle: 'The leaf you see, touch and taste first.',
    description: 'Wrapper leaf is often grown under cheesecloth (tapado) to keep it thin, elastic and fine-veined. The torcedor trims each half-leaf with a curved chaveta blade and winds it in a spiral, finishing with a cap at the head.',
    metrics: [['Grown', 'Shade or sun'], ['Plant', 'Corojo type'], ['Role', 'Appearance & aroma']]
  },
  capote: {
    step: '02 / Structure',
    short: 'Capote',
    title: 'Capote — the binder',
    subtitle: 'The hidden leaf that holds the shape and steadies the burn.',
    description: 'A tougher leaf, usually from the lower part of the plant, wrapped around the filler to form the bunch. It is chosen for strength and combustion rather than looks.',
    metrics: [['Plant', 'Criollo type'], ['Chosen for', 'Tensile strength'], ['Role', 'Shape & burn']]
  },
  tripa: {
    step: '03 / Heart',
    short: 'Tripa',
    title: 'Tripa — the filler',
    subtitle: 'A blend of volado, seco and ligero, folded by hand.',
    description: 'Volado from the bottom of the plant burns easily. Seco from the middle carries aroma. Ligero from the top, where the sun is strongest, brings strength and is placed at the centre so it burns evenly. A rare fourth leaf, medio tiempo, grows above the ligero on some plants and is reserved for Cohiba Behike.',
    metrics: [['Volado', 'Combustion'], ['Seco', 'Aroma'], ['Ligero', 'Strength']]
  }
};

export const terroir = [
  { origin: 'Cuba', zone: 'Vuelta Abajo', lat: '22°N', line: 'Earth, cedar and a sweetness found nowhere else.',
    text: 'The red, sandy loam of Pinar del Río — especially around San Juan y Martínez and San Luis — is the only region that grows every type of leaf for a Habano.',
    soil: 'Red sandy loam', leaf: 'Corojo & Criollo', body: 'Mild to Full' },
  { origin: 'Nicaragua', zone: 'Estelí · Jalapa · Condega', lat: '13°N', line: 'Volcanic power, dark cocoa and black pepper.',
    text: 'Dark volcanic soils give bold, assertive tobacco. Estelí brings strength and spice, Condega balance, and Jalapa sweetness and aroma.',
    soil: 'Black volcanic loam', leaf: 'Habano-seed', body: 'Medium-Full to Full' },
  { origin: 'Dominican Republic', zone: 'Cibao Valley', lat: '19°N', line: 'Cream, toasted almond and white pepper.',
    text: 'The Yaque del Norte river valley around Santiago grows silky, nuanced leaf prized for balance. Chateau de la Fuente proved fine wrapper could be grown here too.',
    soil: 'Alluvial loam', leaf: 'Piloto Cubano & Olor', body: 'Mild to Medium-Full' },
  { origin: 'Honduras', zone: 'Jamastrán Valley', lat: '14°N', line: 'Leather, roasted nuts and warm spice.',
    text: 'Near Danlí and the Nicaraguan border, this valley is known for robust Cuban-seed tobacco, above all authentic Corojo.',
    soil: 'Mineral sandy clay', leaf: 'Corojo', body: 'Medium to Full' }
];

export const pairings = [
  { profile: 'Mild & creamy', strengths: [1, 2], pour: 'Champagne · Highland malt · Green tea',
    text: 'Bright acidity and light sweetness refresh the palate without covering delicate cream, almond and cedar.' },
  { profile: 'Medium & aromatic', strengths: [3], pour: 'Añejo rum · Cognac · Cortado',
    text: 'Caramel and roasted coffee mirror the natural sugars in a medium-bodied Havana.' },
  { profile: 'Full & dark', strengths: [4, 5], pour: 'Tawny port · Bourbon · Islay malt · Espresso',
    text: 'Dried fruit, charred oak and bitter chocolate stand up to ligero strength and maduro sweetness.' }
];

export const ritual = [
  { title: 'Store', text: 'Keep cigars at about 65–70% relative humidity and 16–18 °C (61–65 °F). Many Cuban collectors prefer the lower end of that range.' },
  { title: 'Cut', text: 'Remove just the cap — no more than 2–3 mm — with a sharp guillotine or punch. Cutting below the cap line can unravel the wrapper.' },
  { title: 'Light', text: 'Toast the foot above the flame first, turning slowly, then draw gently. Use butane or a cedar spill; lighter fluid taints the flavour.' },
  { title: 'Smoke', text: 'About one draw a minute keeps the cigar cool. Do not inhale. Let the ash build to a couple of centimetres before rolling it off.' },
  { title: 'Finish', text: 'When you are done, simply set it down and let it go out on its own. Stubbing it out releases stale, bitter smoke.' }
];
