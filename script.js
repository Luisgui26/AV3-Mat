/*
  Lógica da aplicação.
  O sistema valida o formato Mercosul LLLNLNN e compara as três primeiras letras
  com as faixas oficiais selecionadas para Amapá, Pará e Roraima.
  As explicações técnicas ficam nos comentários para manter a interface limpa.
*/

const plateForm = document.getElementById('plateForm');
const plateInput = document.getElementById('plateInput');
const resultBox = document.getElementById('resultBox');

// Tabela reduzida apenas para os estados exigidos no trabalho.
// Cada item guarda o estado, a região e uma lista de intervalos oficiais.
const stateRanges = [
  {
    state: 'Amapá',
    region: 'Norte 2',
    ranges: [
      ['NEI', 'NFB'],
      ['QLN', 'QLT'],
      ['SAK', 'SAM'],
    ],
  },
  {
    state: 'Pará',
    region: 'Norte 2',
    ranges: [
      ['JTA', 'JWE'],
      ['NSE', 'NTC'],
      ['OBT', 'OCA'],
      ['OFI', 'OFW'],
      ['OSW', 'OTZ'],
      ['QDA', 'QEZ'],
      ['QVA', 'QVZ'],
      ['RWK', 'RXD'],
    ],
  },
  {
    state: 'Roraima',
    region: 'Norte 2',
    ranges: [
      ['NAH', 'NBA'],
      ['NUH', 'NUL'],
      ['RZA', 'RZD'],
    ],
  },
];

// Remove espaços e coloca a placa em maiúsculas para evitar diferenças de digitação.
function normalizePlate(value) {
  return value.trim().toUpperCase().replace(/\s+/g, '');
}

// Validação exata do padrão Mercosul solicitado: LLLNLNN.
function isValidMercosulPlate(plate) {
  return /^[A-Z]{3}\d[A-Z]\d{2}$/.test(plate);
}

// Como as letras são comparadas em ordem alfabética, basta verificar se o prefixo
// está entre o início e o fim da faixa oficial.
function isPrefixInsideRange(prefix, start, end) {
  return prefix >= start && prefix <= end;
}

// Procura em todas as faixas o estado correspondente às três primeiras letras da placa.
function findStateByPrefix(prefix) {
  for (const item of stateRanges) {
    for (const [start, end] of item.ranges) {
      if (isPrefixInsideRange(prefix, start, end)) {
        return {
          state: item.state,
          region: item.region,
          range: `${start} a ${end}`,
        };
      }
    }
  }

  return null;
}

// Atualiza o painel de resultado com classes visuais diferentes para cada situação.
function renderResult(message, type) {
  resultBox.className = `result-box result-box--${type}`;
  resultBox.textContent = message;
}

// Função principal: normaliza, valida e identifica o estado a partir do prefixo da placa.
function identifyPlateState(rawPlate) {
  const plate = normalizePlate(rawPlate);

  if (!plate) {
    renderResult('Digite uma placa para iniciar a consulta.', 'empty');
    return;
  }

  if (!isValidMercosulPlate(plate)) {
    renderResult('Placa inválida. Use o formato Mercosul LLLNLNN, por exemplo ABC1D23.', 'error');
    return;
  }

  const prefix = plate.slice(0, 3);
  const match = findStateByPrefix(prefix);

  if (!match) {
    renderResult('Esta placa não pertence aos estados contemplados neste projeto.', 'warning');
    return;
  }

  renderResult(
    `Estado identificado: ${match.state}\n` +
      `Região: ${match.region}\n` +
      `Faixa de letras correspondente: ${match.range}`,
    'success'
  );
}

plateForm.addEventListener('submit', (event) => {
  event.preventDefault();
  identifyPlateState(plateInput.value);
});

// Limpa o destaque do resultado enquanto o usuário digita novamente.
plateInput.addEventListener('input', () => {
  resultBox.className = 'result-box result-box--empty';
  if (!plateInput.value.trim()) {
    resultBox.textContent = 'Digite uma placa para iniciar a consulta.';
  }
});
