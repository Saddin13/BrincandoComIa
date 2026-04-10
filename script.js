const ROWS = 6;
const COLS = 7;
const EMPTY = '-';
const PLAYER = '1';
const AI = '2';
const MAX_DEPTH = 6; // Nível de dificuldade da IA

let board = [];
let currentPlayer = PLAYER;
let gameActive = true;
let moveHistory = [];
let currentMovePair = {}; // Para armazenar o par de jogadas do turno (Humano e IA)
let moveCount = 1;

// Elementos da UI
const boardEl = document.getElementById('board');
const previewRowEl = document.getElementById('previewRow');
const statusEl = document.getElementById('status');
const btnRestart = document.getElementById('btnRestart');
const moveListEl = document.getElementById('moveList');

// Inicialização
function initGame() {
    board = Array.from({ length: ROWS }, () => Array(COLS).fill(EMPTY));
    currentPlayer = PLAYER;
    gameActive = true;
    moveHistory = [];
    currentMovePair = {};
    moveCount = 1;
    moveListEl.innerHTML = '';
    
    // Configura a linha de Preview
    previewRowEl.innerHTML = '';
    for (let c = 0; c < COLS; c++) {
        const pCell = document.createElement('div');
        pCell.classList.add('preview-cell');
        pCell.dataset.col = c;
        previewRowEl.appendChild(pCell);
    }

    statusEl.innerHTML = "Sua vez! Escolha uma coluna.";
    statusEl.style.color = "var(--text-primary)";
    renderBoard();
}

// Renderiza o tabuleiro no DOM
function renderBoard() {
    boardEl.innerHTML = '';
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.row = r;
            cell.dataset.col = c;
            
            if (board[r][c] === PLAYER) cell.classList.add('player-piece');
            if (board[r][c] === AI) cell.classList.add('ai-piece');
            
            // Eventos interativos
            cell.addEventListener('click', () => handlePlayerMove(c));
            cell.addEventListener('mouseenter', () => updatePreview(c));
            cell.addEventListener('mouseleave', clearPreview);
            
            boardEl.appendChild(cell);
        }
    }
}

// Atualiza o DOM para adicionar as peças (sem re-renderizar tudo para manter animação limpa)
function updateCellDOM(r, c, player) {
    const cells = Array.from(boardEl.children);
    const index = r * COLS + c;
    const cell = cells[index];
    if (player === PLAYER) cell.classList.add('player-piece');
    else if (player === AI) cell.classList.add('ai-piece');
}

function updatePreview(col) {
    if (!gameActive || currentPlayer !== PLAYER) return;
    clearPreview();
    if (isColumnValid(board, col)) {
        const pCells = Array.from(previewRowEl.children);
        if (pCells[col]) {
            pCells[col].classList.add('active-preview');
        }
    }
}

function clearPreview() {
    if(!previewRowEl) return;
    const pCells = Array.from(previewRowEl.children);
    pCells.forEach(pc => pc.classList.remove('active-preview'));
}

function handlePlayerMove(col) {
    if (!gameActive || currentPlayer !== PLAYER) return;
    
    clearPreview();
    
    if (!isColumnValid(board, col)) {
        statusEl.textContent = "Essa coluna já está cheia!";
        return;
    }

    const row = getAvailableRow(board, col);
    board[row][col] = PLAYER;
    updateCellDOM(row, col, PLAYER);
    
    // Registra movimento
    currentMovePair.player = col + 1; // Colunas de 1 a 7 na UI
    
    // Verifica vitória do jogador
    let winner = checkWinner(board);
    if (winner === PLAYER) {
        endGame("Você venceu! Parabéns!", "var(--player-color)", board);
        addHistoryRow(currentMovePair.player, "-");
        return;
    } else if (isBoardFull(board)) {
        endGame("Empate!", "var(--text-secondary)", board);
        addHistoryRow(currentMovePair.player, "-");
        return;
    }

    // Passa a vez para IA
    currentPlayer = AI;
    statusEl.innerHTML = "A IA está pensando... 🤔";
    
    // Usa setTimeout para dar tempo da UI atualizar antes de rodar o Minimax bloqueante
    setTimeout(makeAIMove, 50);
}

function makeAIMove() {
    if (!gameActive) return;

    let col = getBestAIMove(board, MAX_DEPTH);
    let row = getAvailableRow(board, col);
    
    board[row][col] = AI;
    updateCellDOM(row, col, AI);

    // Registra movimento
    currentMovePair.ai = col + 1;
    addHistoryRow(currentMovePair.player, currentMovePair.ai);
    currentMovePair = {}; // Reseta para o próximo turno

    let winner = checkWinner(board);
    if (winner === AI) {
        endGame("A Inteligência Artificial venceu!", "var(--ai-color)", board);
        return;
    } else if (isBoardFull(board)) {
        endGame("Empate!", "var(--text-secondary)", board);
        return;
    }

    currentPlayer = PLAYER;
    statusEl.innerHTML = "Sua vez! Escolha uma coluna.";
}

function addHistoryRow(p1Move, aiMove) {
    const li = document.createElement('li');
    li.classList.add('move-row');
    
    li.innerHTML = `
        <div class="move-num">${moveCount}.</div>
        <div class="move-p1">Col ${p1Move}</div>
        <div class="move-p2">${aiMove !== "-" ? "Col " + aiMove : "-"}</div>
    `;
    
    moveListEl.appendChild(li);
    moveListEl.scrollTop = moveListEl.scrollHeight;
    moveCount++;
}

// -------------------------------------------------------------------
// Lógica Traduzida do Python (Minimax e utilitários)
// -------------------------------------------------------------------

function isColumnValid(b, col) {
    return b[0][col] === EMPTY;
}

function getAvailableRow(b, col) {
    for (let r = ROWS - 1; r >= 0; r--) {
        if (b[r][col] === EMPTY) {
            return r;
        }
    }
    return -1;
}

function isBoardFull(b) {
    for (let c = 0; c < COLS; c++) {
        if (b[0][c] === EMPTY) return false;
    }
    return true;
}

function evaluateBoard(b) {
    let score = 0;
    // Domínio do Centro como no Python
    let centerCount = 0;
    for (let r = 0; r < ROWS; r++) {
        if (b[r][3] === AI) centerCount++;
    }
    score += centerCount * 3;
    
    // Você pode expandir aqui para janelas de 4 tokens se quiser melhorar a IA.
    return score;
}

function checkWinner(b) {
    // Horizontal
    for (let i = 0; i < ROWS; i++) {
        for (let j = 0; j < COLS - 3; j++) {
            if (b[i][j] !== EMPTY && b[i][j] === b[i][j+1] && b[i][j] === b[i][j+2] && b[i][j] === b[i][j+3])
                return b[i][j];
        }
    }
    // Vertical
    for (let i = 0; i < ROWS - 3; i++) {
        for (let j = 0; j < COLS; j++) {
            if (b[i][j] !== EMPTY && b[i][j] === b[i+1][j] && b[i][j] === b[i+2][j] && b[i][j] === b[i+3][j])
                return b[i][j];
        }
    }
    // Diagonal Direita
    for (let i = 0; i < ROWS - 3; i++) {
        for (let j = 0; j < COLS - 3; j++) {
            if (b[i][j] !== EMPTY && b[i][j] === b[i+1][j+1] && b[i][j] === b[i+2][j+2] && b[i][j] === b[i+3][j+3])
                return b[i][j];
        }
    }
    // Diagonal Esquerda
    for (let i = 0; i < ROWS - 3; i++) {
        for (let j = 3; j < COLS; j++) {
            if (b[i][j] !== EMPTY && b[i][j] === b[i+1][j-1] && b[i][j] === b[i+2][j-2] && b[i][j] === b[i+3][j-3])
                return b[i][j];
        }
    }
    return 0; // Nenhum vencedor
}

// Cópia profunda da matriz
function copyBoard(b) {
    return b.map(row => [...row]);
}

function getBestAIMove(b, depth) {
    let bestScore = -Infinity;
    let validCols = [];
    for (let i = 0; i < COLS; i++) {
        if (isColumnValid(b, i)) validCols.push(i);
    }
    
    let idealCol = validCols[Math.floor(Math.random() * validCols.length)];

    for (let col of validCols) {
        let tempBoard = copyBoard(b);
        let row = getAvailableRow(tempBoard, col);
        tempBoard[row][col] = AI;
        
        let score = minimax(tempBoard, depth - 1, false, -Infinity, Infinity);
        
        if (score > bestScore) {
            bestScore = score;
            idealCol = col;
        }
    }
    return idealCol;
}

// Minimax com Poda Alpha-Beta (Otimizado para JS)
function minimax(b, depth, isMaximizing, alpha, beta) {
    let winner = checkWinner(b);
    if (winner === AI) return 100000000;
    if (winner === PLAYER) return -100000000;
    if (depth === 0 || isBoardFull(b)) return evaluateBoard(b);

    let validCols = [];
    for (let i = 0; i < COLS; i++) {
        if (isColumnValid(b, i)) validCols.push(i);
    }

    if (isMaximizing) {
        let maxScore = -Infinity;
        for (let col of validCols) {
            let tempBoard = copyBoard(b);
            let row = getAvailableRow(tempBoard, col);
            tempBoard[row][col] = AI;
            
            let score = minimax(tempBoard, depth - 1, false, alpha, beta);
            maxScore = Math.max(maxScore, score);
            alpha = Math.max(alpha, score);
            if (beta <= alpha) break; // Alpha-beta pruning
        }
        return maxScore;
    } else {
        let minScore = Infinity;
        for (let col of validCols) {
            let tempBoard = copyBoard(b);
            let row = getAvailableRow(tempBoard, col);
            tempBoard[row][col] = PLAYER;
            
            let score = minimax(tempBoard, depth - 1, true, alpha, beta);
            minScore = Math.min(minScore, score);
            beta = Math.min(beta, score);
            if (beta <= alpha) break;
        }
        return minScore;
    }
}

function endGame(msg, color, b) {
    gameActive = false;
    statusEl.innerHTML = msg;
    statusEl.style.color = color;
    
    // Highlight da peça vencedora (opcional: busca onde deu connect 4 e adiciona classe .winner)
    // Para simplificar, as regras já mostram a vitória visualmente no CSS com o board.
}

btnRestart.addEventListener('click', initGame);

// Iniciar
initGame();
