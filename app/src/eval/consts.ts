// Physikalische Konstanten (HB S. 67–69, IMG_4838–4843, IMG_5113–5135).
// sym: Zeichenfolge in der großen Schrift; \ue000–\ue006 sind die Sonderformen der Symbole
// (kleines c, g, h; kleine 0; ε; μ; schmales C).
export type Const = { key: string; sym: string; name: string; unit: string; value: string };
export const CONSTS: Const[] = [
  { key: 'c', sym: '\ue000', name: 'Speed Light', unit: 'm/s', value: '299792458' },
  { key: 'g', sym: '\ue001', name: 'GravityAccel', unit: 'm/s²', value: '9.80665' },
  { key: 'h', sym: '\ue002', name: 'Planck Const', unit: 'J s', value: '6.626070040E-34' },
  { key: 'NA', sym: 'NA', name: 'AvogadroNum', unit: 'molculs/mol', value: '6.022140857E23' },
  { key: 'R', sym: 'R', name: 'IdealGasCnst', unit: 'J/mol/K', value: '8.3144598' },
  { key: 'me', sym: 'me', name: 'ElectrnMass', unit: 'kg', value: '9.10938356E-31' },
  { key: 'mp', sym: 'mp', name: 'ProtonMass', unit: 'kg', value: '1.672621898E-27' },
  { key: 'mn', sym: 'mn', name: 'NeutronMass', unit: 'kg', value: '1.674927471E-27' },
  { key: 'mu', sym: 'm\ue005', name: 'MuonMass', unit: 'kg', value: '1.883531594E-28' },
  { key: 'G', sym: 'G', name: 'UnvrslGravty', unit: 'm³/kg/s²', value: '6.67408E-11' },
  { key: 'F', sym: 'F', name: 'FaradayConst', unit: 'Coulombs/mol', value: '96485.33289' },
  { key: 'a0', sym: 'a\ue003', name: 'Bohr Radius', unit: 'm', value: '5.2917721067E-11' },
  { key: 're', sym: 're', name: 'ElectronRad', unit: 'm', value: '2.8179403227E-15' },
  { key: 'k', sym: 'k', name: 'Boltzmann', unit: 'J/K', value: '1.38064852E-23' },
  { key: 'e', sym: 'e', name: 'ElectronChrg', unit: 'Coulombs', value: '1.6021766208E-19' },
  { key: 'u', sym: 'u', name: 'AtomicMassU', unit: 'kg', value: '1.66053904E-27' },
  { key: 'atm', sym: 'atm', name: 'StdAtmsphr', unit: 'Pa', value: '101325' },
  { key: 'eps0', sym: '\ue004\ue003', name: 'PrmttvtyVac', unit: 'F/m', value: '8.85418781762E-12' },
  { key: 'mu0', sym: '\ue005\ue003', name: 'PrmbltyVac', unit: 'N/A²', value: '1.256637061436E-6' },
  { key: 'Cc', sym: '\ue006\ue000', name: 'CoulombCnst', unit: 'm/F', value: '8.987551787368E9' },
];
/** Editor-Knoten einer Konstante: Präfix ᴷ + Schlüssel */
export const constNode = (c: Const) => 'ᴷ' + c.key;
export const constOf = (node: string): Const | undefined => node[0] === 'ᴷ' ? CONSTS.find(c => c.key === node.slice(1)) : undefined;
