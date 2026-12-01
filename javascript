const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Elementos da Interface
const telaInicio = document.getElementById('tela-inicio');
const telaVitoria = document.getElementById('tela-vitoria');
const hud = document.getElementById('hud');
const btnJogar = document.getElementById('btn-jogar');
const elDinheiro = document.getElementById('dinheiro');
const elCasas = document.getElementById('casas');
const elModo = document.getElementById('modo');
const elMensagem = document.getElementById('mensagem-acao');

// Estado do Jogo
let jogoAtivo = false;
let dinheiro = 100;
let casasCompradas = 0;

// Controles
const teclas = {};
window.addEventListener('keydown', (e) => {
    teclas[e.key.toLowerCase()] = true;
    if (e.key.toLowerCase() === 'e' && jogoAtivo) {
        interagir();
    }
});
window.addEventListener('keyup', (e) => {
    teclas[e.key.toLowerCase()] = false;
});

// Jogador
const player = {
    x: 400,
    y: 300,
    tamanho: 18,
    velocidade: 3,
    cor: '#38bdf8',
    veiculoAtual: null
};

// Veículos (Carros e Motos)
const veiculos = [
    { tipo: 'Carro Esportivo', x: 250, y: 280, largura: 36, altura: 20, velocidade: 6.5, cor: '#ef4444' },
    { tipo: 'Moto Rápida', x: 520, y: 280, largura: 24, altura: 12, velocidade: 8, cor: '#f97316' }
];

// Locais de Trabalho
const trabalhos = [
    { nome: 'Escritório Tech', x: 100, y: 100, largura: 90, altura: 70, salario: 150, cor: '#3b82f6' },
    { nome: 'Fábrica', x: 610, y: 450, largura: 100, altura: 80, salario: 200, cor: '#64748b' }
];

// Casas à Venda
const casas = [
    { nome: 'Casa Simples', x: 100, y: 450, largura: 70, altura: 70, preco: 300, comprada: false },
    { nome: 'Casa Moderna', x: 620, y: 90, largura: 80, altura: 80, preco: 600, comprada: false },
    { nome: 'Mansão', x: 350, y: 60, largura: 100, altura: 70, preco: 1000, comprada: false }
];

btnJogar.addEventListener('click', () => {
    telaInicio.classList.add('hidden');
    hud.classList.remove('hidden');
    jogoAtivo = true;
    loop();
});

function calcularDistancia(obj1, obj2) {
    const cx1 = obj1.x + (obj1.largura || obj1.tamanho) / 2;
    const cy1 = obj1.y + (obj1.altura || obj1.tamanho) / 2;
    const cx2 = obj2.x + (obj2.largura || obj2.tamanho) / 2;
    const cy2 = obj2.y + (obj2.altura || obj2.tamanho) / 2;
    return Math.hypot(cx1 - cx2, cy1 - cy2);
}

function interagir() {
    // 1. Se já estiver em um veículo, sair dele
    if (player.veiculoAtual) {
        player.x = player.veiculoAtual.x;
        player.y = player.veiculoAtual.y + player.veiculoAtual.altura + 10;
        player.veiculoAtual = null;
        elModo.innerText = 'A pé';
        return;
    }

    // 2. Tentar entrar em um veículo próximo
    for (let v of veiculos) {
        if (calcularDistancia(player, v) < 45) {
            player.veiculoAtual = v;
            elModo.innerText = v.tipo;
            return;
        }
    }

    // 3. Tentar trabalhar
    for (let t of trabalhos) {
        if (calcularDistancia(player, t) < 75) {
            dinheiro += t.salario;
            atualizarHUD();
            mostrarAviso(`Você trabalhou no(a) ${t.nome} e ganhou R$ ${t.salario}!`);
            return;
        }
    }

    // 4. Tentar comprar casa
    for (let c of casas) {
        if (!c.comprada && calcularDistancia(player, c) < 75) {
            if (dinheiro >= c.preco) {
                dinheiro -= c.preco;
                c.comprada = true;
                casasCompradas++;
                atualizarHUD();
                mostrarAviso(`Parabéns! Você comprou a ${c.nome}!`);
                verificarVitoria();
            } else {
                mostrarAviso(`Dinheiro insuficiente! Precisa de R$ ${c.preco}.`);
            }
            return;
        }
    }
}

let timeoutAviso;
function mostrarAviso(texto) {
    elMensagem.innerText = texto;
    elMensagem.style.opacity = 1;
    clearTimeout(timeoutAviso);
    timeoutAviso = setTimeout(() => {
        elMensagem.style.opacity = 0;
    }, 2500);
}

function atualizarHUD() {
    elDinheiro.innerText = dinheiro;
    elCasas.innerText = casasCompradas;
}

function verificarVitoria() {
    if (casasCompradas === casas.length) {
        jogoAtivo = false;
        document.getElementById('saldo-final').innerText = dinheiro;
        hud.classList.add('hidden');
        telaVitoria.classList.remove('hidden');
    }
}

function atualizarMovimento() {
    let alvo = player.veiculoAtual ? player.veiculoAtual : player;
    let vel = player.veiculoAtual ? player.veiculoAtual.velocidade : player.velocidade;
    let larg = alvo.largura || alvo.tamanho;
    let alt = alvo.altura || alvo.tamanho;

    if ((teclas['w'] || teclas['arrowup']) && alvo.y > 0) alvo.y -= vel;
    if ((teclas['s'] || teclas['arrowdown']) && alvo.y + alt < canvas.height) alvo.y += vel;
    if ((teclas['a'] || teclas['arrowleft']) && alvo.x > 0) alvo.x -= vel;
    if ((teclas['d'] || teclas['arrowright']) && alvo.x + larg < canvas.width) alvo.x += vel;

    if (player.veiculoAtual) {
        player.x = player.veiculoAtual.x;
        player.y = player.veiculoAtual.y;
    }
}

function desenharMapa() {
    // Ruas asfaltadas
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 260, canvas.width, 80); // Rua horizontal
    ctx.fillRect(360, 0, 80, canvas.height); // Rua vertical

    // Faixas da rua
    ctx.fillStyle = '#facc15';
    for (let i = 0; i < canvas.width; i += 40) {
        ctx.fillRect(i, 298, 20, 4);
    }
    for (let i = 0; i < canvas.height; i += 40) {
        ctx.fillRect(398, i, 4, 20);
    }
}

function desenharEntidades() {
    // Desenhar Trabalhos
    for (let t of trabalhos) {
        ctx.fillStyle = t.cor;
        ctx.fillRect(t.x, t.y, t.largura, t.altura);
        ctx.fillStyle = '#fff';
        ctx.font = '12px sans-serif';
        ctx.fillText(t.nome, t.x + 5, t.y + 20);
        ctx.fillText(`+R$${t.salario} [E]`, t.x + 5, t.y + 40);
    }

    // Desenhar Casas
    for (let c of casas) {
        ctx.fillStyle = c.comprada ? '#22c55e' : '#a855f7';
        ctx.fillRect(c.x, c.y, c.largura, c.altura);
        ctx.fillStyle = '#fff';
        ctx.font = '12px sans-serif';
        ctx.fillText(c.nome, c.x + 5, c.y + 20);
        ctx.fillText(c.comprada ? 'SUA CASA' : `R$${c.preco} [E]`, c.x + 5, c.y + 40);
    }

    // Desenhar Veículos
    for (let v of veiculos) {
        ctx.fillStyle = v.cor;
        ctx.fillRect(v.x, v.y, v.largura, v.altura);
        ctx.strokeStyle = '#000';
        ctx.strokeRect(v.x, v.y, v.largura, v.altura);
    }

    // Desenhar Jogador (se estiver a pé)
    if (!player.veiculoAtual) {
        ctx.fillStyle = player.cor;
        ctx.beginPath();
        ctx.arc(player.x + player.tamanho / 2, player.y + player.tamanho / 2, player.tamanho / 2, 0, Math.PI * 2);
        ctx.fill();
    }
}

function verificarProximidade() {
    if (player.veiculoAtual) return;

    for (let v of veiculos) {
        if (calcularDistancia(player, v) < 45) {
            mostrarAviso(`Pressione [E] para dirigir: ${v.tipo}`);
            return;
        }
    }
    for (let t of trabalhos) {
        if (calcularDistancia(player, t) < 75) {
            mostrarAviso(`Pressione [E] para trabalhar no(a) ${t.nome}`);
            return;
        }
    }
    for (let c of casas) {
        if (!c.comprada && calcularDistancia(player, c) < 75) {
            mostrarAviso(`Pressione [E] para comprar ${c.nome} por R$ ${c.preco}`);
            return;
        }
    }
}

function loop() {
    if (!jogoAtivo) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    desenharMapa();
    atualizarMovimento();
    desenharEntidades();
    verificarProximidade();

    requestAnimationFrame(loop);
}
