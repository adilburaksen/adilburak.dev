// Each row is one pixel high. Dots leave the background transparent.
const ink: Record<string, string> = {
  N: '#102040', B: '#28457c', V: '#3968dc', A: '#5aa2fc', C: '#89d9ff',
  c: '#d0f3ff', W: '#fffdf1', L: '#fff599', Y: '#ffcf41', O: '#f89224',
  R: '#c45925', S: '#ff7251', s: '#ffad75', r: '#ec3d32', T: '#a62a3d',
};

const sprites = {
  hourglass: [
    '........................',
    '....NNNNNNNNNNNNNNNN....',
    '...NACCccAAVVVVVVVVBN...',
    '...NVVVBBBBBBBBBBBBBN...',
    '....NNNNNNNNNNNNNNNN....',
    '.....NAcWWWWWWWWcAN.....',
    '.....NCWccccccCCCAN.....',
    '.....NCWLYYYYYYYOAN.....',
    '......NCWYYLLYYOAN......',
    '.......NccOYYOOAN.......',
    '........NCcOYOAN........',
    '.........NccYCN.........',
    '.........NcWccN.........',
    '........NCWcYcAN........',
    '.......NCWWccccAN.......',
    '......NCWWccOccCAN......',
    '.....NCWccLYYYccCAN.....',
    '.....NCWLWYYLYYYOAN.....',
    '.....NOYYYYYYOOOORN.....',
    '....NNNNNNNNNNNNNNNN....',
    '...NACCccAAVVVVVVVVBN...',
    '...NVVVBBBBBBBBBBBBBN...',
    '....NNNNNNNNNNNNNNNN....',
    '........................',
  ],
  reports: [
    '........................',
    '........NNNNNNNNNNNNNN..',
    '.......NCCCCCCCCCCCCCAN.',
    '.......NCccccccccccccAN.',
    '.....NNNNNNNNNNNNNNcccN.',
    '....NACccccccccccccNcCN.',
    '....NcWWWWWWWWWWWcCNcCN.',
    '..NNNNNNNNNNNWWWWcCNcCN.',
    '.NccWWWWWWWWcNWWWcCNcCN.',
    '.NcWWWWWWWWCNcNWWcCNcCN.',
    '.NcWVVVVVWWCNCANWcCNcCN.',
    '.NcWWWWWWWWCNNNNNcCNcCN.',
    '.NcWBBBBBBWWWccCNcCNcCN.',
    '.NcWWWWWWWWWWWWCNcCNcCN.',
    '.NcWBBBBBBBBBWWCNcCNcCN.',
    '.NcWWWWWWWWWWWWCNcCNAAN.',
    '.NcWBBBBBBWWWWWCNcCNNN..',
    '.NcWWWWWWWWWWWWCNcCN....',
    '.NcWVVAWWVBVWWWCNAVN....',
    '.NcWWWWWWWWWWWWCNNN.....',
    '.NcWWWWWWWWWWWWCN.......',
    '.NCCCCCCCCCCCCCAN.......',
    '..NNNNNNNNNNNNNN........',
    '........................',
  ],
  bug: [
    '........................',
    '......VV........VV......',
    '......NNB......BNN......',
    '........NB....BN........',
    '...VB....NNNNNN....BV...',
    '...NB..NBVVVBBBNN..BN...',
    '....BBNBBBNNNNBBBNBB....',
    '....NNNNWWNNNNWWNNNN....',
    '.....NNNNNNNNNNNNNN.....',
    '.....NSssssNNssSSrN.....',
    '....NsWWssSNNSSSSrrN....',
    '....NsWSSSSNNSSSSrrN....',
    '.VBBNsSSNNsNNsNNSSrNBBV.',
    '.BNNNsSSNNSNNSNNSSrNNNB.',
    '.N..NsSSSSSNNSSSSrrN..N.',
    '....NSSSSSSNNSSSSrrN....',
    '...BBSSNNSSNNSSNNSrBB...',
    '..BBNNrNNSSNNSSNNrTNNB..',
    '..VN.NrSSSSNNSSSrTN.NV..',
    '..N...NrSSSNNrrrTN...N..',
    '.......NNrrNNrrNN.......',
    '.........NNNNNN.........',
    '........................',
    '........................',
  ],
  trophy: [
    '........................',
    '.....NNNNNNNNNNNNNN.....',
    '....NLWWLLLLLLLYYYON....',
    '....NOYYYYYYYYYYYORN....',
    '.NNNNNNNNNNNNNNNNNNNNNN.',
    'NYLLLNYWLYYYYYYYOONLLLYN',
    'NYNNNNYWLYYLLYYYOONNNNYN',
    'NYN..NYWLYYLLYYYOON..NYN',
    'NON..NYWYLLLLLLYOON..NON',
    '.NON.NYLLYLLLLYYOON.NON.',
    '..NONNOYYYLLLLYOORNNON..',
    '...NNNNOYLLYYLLORNNNN...',
    '.......NOYYYYOORN.......',
    '........NNOOOONN........',
    '..........NYYN..........',
    '..........NLON..........',
    '..........NYON..........',
    '.........NLYOON.........',
    '.......NNNNNNNNNN.......',
    '......NVBBBBBBBBBN......',
    '......NBBLYYYOOBBN......',
    '.....NVBBBBBBBBBBBN.....',
    '.....NNNNNNNNNNNNNN.....',
    '........................',
  ],
};

// Merge horizontal runs into a single SVG path per colour.
export default function StatIcon({ name }: { name: keyof typeof sprites }) {
  const paths: Record<string, string> = {};
  sprites[name].forEach((row, y) => {
    for (const match of row.matchAll(/([^.])\1*/g)) {
      const colour = match[1];
      const width = match[0].length;
      paths[colour] = (paths[colour] ?? '') + `M${match.index} ${y}h${width}v1h-${width}Z`;
    }
  });

  return (
    <svg width="48" height="48" viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true">
      {Object.entries(paths).map(([colour, d]) => <path key={colour} fill={ink[colour]} d={d} />)}
    </svg>
  );
}
