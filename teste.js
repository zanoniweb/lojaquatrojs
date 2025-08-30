// Array de produtos
const produtos = [
    { id: 1, nome: "Fone de Ouvido Sem Fio", preco: 150.00, imagem: "https://via.placeholder.com/200x200?text=Fone" },
    { id: 2, nome: "Mouse Gamer RGB", preco: 99.90, imagem: "https://via.placeholder.com/200x200?text=Mouse" },
    { id: 3, nome: "Teclado Mecânico", preco: 250.00, imagem: "https://via.placeholder.com/200x200?text=Teclado" }
];

// Carrega o carrinho do localStorage ou inicializa um novo
let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];

// **CHAVE PIX DA SUA LOJA (AJUSTE AQUI)**
// Pode ser um CPF, CNPJ, telefone (com DDD) ou e-mail
const CHAVE_PIX = "44999999999"; // Exemplo de número de celular

function atualizarContadorCarrinho() {
    const totalItens = carrinho.reduce((acc, item) => acc + item.quantidade, 0);
    const contador = document.getElementById('contador-carrinho');
    if (contador) {
        contador.textContent = totalItens;
    }
}

function adicionarAoCarrinho(produtoId) {
    const produtoExistente = carrinho.find(item => item.id === produtoId);
    if (produtoExistente) {
        produtoExistente.quantidade++;
    } else {
        const produto = produtos.find(p => p.id === produtoId);
        carrinho.push({ ...produto, quantidade: 1 });
    }
    localStorage.setItem('carrinho', JSON.stringify(carrinho));
    atualizarContadorCarrinho();
    alert("Produto adicionado ao carrinho!");
}

function removerDoCarrinho(produtoId) {
    carrinho = carrinho.filter(item => item.id !== produtoId);
    localStorage.setItem('carrinho', JSON.stringify(carrinho));
    exibirItensDoCarrinho();
    atualizarContadorCarrinho();
}

function atualizarQuantidade(produtoId, quantidade) {
    const produto = carrinho.find(item => item.id === produtoId);
    if (produto) {
        produto.quantidade = parseInt(quantidade, 10);
        if (produto.quantidade <= 0) {
            removerDoCarrinho(produtoId);
        } else {
            localStorage.setItem('carrinho', JSON.stringify(carrinho));
            exibirItensDoCarrinho();
        }
    }
}

function exibirProdutos() {
    const containerProdutos = document.getElementById('lista-produtos');
    if (!containerProdutos) return;
    
    produtos.forEach(produto => {
        const divProduto = document.createElement('div');
        divProduto.classList.add('produto-card');
        divProduto.innerHTML = `
            <img src="${produto.imagem}" alt="${produto.nome}">
            <h3>${produto.nome}</h3>
            <p>R$ ${produto.preco.toFixed(2)}</p>
            <button class="btn-adicionar" onclick="adicionarAoCarrinho(${produto.id})">Adicionar</button>
        `;
        containerProdutos.appendChild(divProduto);
    });
}

function exibirItensDoCarrinho() {
    const containerCarrinho = document.getElementById('itens-carrinho');
    if (!containerCarrinho) return;

    containerCarrinho.innerHTML = '';
    if (carrinho.length === 0) {
        containerCarrinho.innerHTML = '<p>Seu carrinho está vazio.</p>';
    } else {
        carrinho.forEach(item => {
            const divItem = document.createElement('div');
            divItem.classList.add('item-carrinho');
            divItem.innerHTML = `
                <div class="item-info">
                    <img src="${item.imagem}" alt="${item.nome}">
                    <div>
                        <h4>${item.nome}</h4>
                        <p>R$ ${item.preco.toFixed(2)}</p>
                    </div>
                </div>
                <div class="item-actions">
                    <input type="number" value="${item.quantidade}" min="1" onchange="atualizarQuantidade(${item.id}, this.value)">
                    <button class="btn-remover" onclick="removerDoCarrinho(${item.id})">Remover</button>
                </div>
            `;
            containerCarrinho.appendChild(divItem);
        });
    }
    calcularTotalCarrinho();
}

function calcularTotalCarrinho() {
    const totalElement = document.getElementById('total-carrinho');
    const total = carrinho.reduce((sum, item) => sum + (item.preco * item.quantidade), 0);
    totalElement.textContent = total.toFixed(2);
}

// **Função para criar o link do QR Code com a chave PIX**
function criarQrCodeUrl(chavePix, valor) {
    const dadosPix = `Chave: ${chavePix}; Valor: R$ ${valor.toFixed(2)}; Loja: Sua Loja`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(dadosPix)}`;
}

function gerarPdfPedido(event) {
    event.preventDefault();

    if (carrinho.length === 0) {
        alert('Seu carrinho está vazio. Adicione produtos antes de gerar o pedido.');
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    let y = 15;

    const nomeCliente = document.getElementById('nome-cliente').value;
    const enderecoCliente = document.getElementById('endereco-cliente').value;
    const emailCliente = document.getElementById('email-cliente').value;
    const telefoneCliente = document.getElementById('telefone-cliente').value;
    const metodoPagamento = document.querySelector('input[name="metodo-pagamento"]:checked').value;
    const total = carrinho.reduce((sum, item) => sum + (item.preco * item.quantidade), 0);
    
    // Validação dos dados do cliente
    if (!nomeCliente || !enderecoCliente || !emailCliente || !telefoneCliente) {
        alert('Por favor, preencha todos os dados do cliente.');
        return;
    }

    // Título e dados do cliente
    doc.setFontSize(20);
    doc.text("Pedido - Sua Loja Online", 105, y, null, null, "center");
    y += 10;
    doc.setFontSize(12);
    doc.text(`Cliente: ${nomeCliente}`, 10, y);
    y += 7;
    doc.text(`Endereço: ${enderecoCliente}`, 10, y);
    y += 7;
    doc.text(`E-mail: ${emailCliente}`, 10, y);
    y += 7;
    doc.text(`Telefone: ${telefoneCliente}`, 10, y);
    y += 10;
    doc.text(`Data do Pedido: ${new Date().toLocaleDateString('pt-BR')}`, 10, y);
    y += 10;

    // Resumo dos produtos
    doc.text("--- Itens da Compra ---", 10, y);
    y += 7;

    carrinho.forEach(item => {
        const subtotal = (item.preco * item.quantidade).toFixed(2);
        doc.text(`- ${item.nome} (x${item.quantidade})`, 15, y);
        doc.text(`R$ ${subtotal}`, 180, y, null, null, "right");
        y += 7;
    });

    y += 5;
    doc.text("-----------------------------------", 10, y);
    y += 10;
    doc.setFontSize(16);
    doc.text(`Total a Pagar: R$ ${total.toFixed(2)}`, 10, y);
    y += 15;

    // Seção de pagamento
    doc.setFontSize(12);
    doc.text(`Método de Pagamento: ${metodoPagamento === 'pix' ? 'Pix' : 'Boleto'}`, 10, y);
    y += 10;

    if (metodoPagamento === 'boleto') {
        const dataVencimento = new Date();
        dataVencimento.setDate(dataVencimento.getDate() + 3);
        const vencimentoFormatado = dataVencimento.toLocaleDateString('pt-BR');

        doc.setFontSize(14);
        doc.text("Dados para Pagamento via Boleto", 10, y);
        y += 8;
        doc.setFontSize(12);
        doc.text("Razão Social: Sua Loja Online LTDA", 10, y); y += 7;
        doc.text("CNPJ: 12.345.678/0001-90", 10, y); y += 7;
        doc.text("Banco: Banco Digital", 10, y); y += 7;
        doc.text("Agência: 0001", 10, y); y += 7;
        doc.text("Conta: 12345-6", 10, y); y += 7;
        doc.text(`Vencimento: ${vencimentoFormatado}`, 10, y); y += 7;
        doc.text(`Valor: R$ ${total.toFixed(2)}`, 10, y); y += 10;
        doc.text("Este documento não possui código de barras ou linha digitável.", 10, y);
    } else {
        doc.text("Escaneie o QR Code abaixo para pagar via Pix:", 10, y);
        y += 7;
        doc.text(`PIX (Chave): ${CHAVE_PIX}`, 10, y); y += 7;
        doc.text(`Valor: R$ ${total.toFixed(2)}`, 10, y);
    }

    doc.save(`pedido-${nomeCliente}.pdf`);
}

// Inicia o carrossel na página inicial
function iniciarCarrossel() {
    const wrapper = document.querySelector('.slider-wrapper');
    const prevBtn = document.querySelector('.slider-prev');
    const nextBtn = document.querySelector('.slider-next');
    if (!wrapper || !prevBtn || !nextBtn) return;

    let currentIndex = 0;
    const slides = wrapper.children;
    const totalSlides = slides.length;
    let slideWidth = 0;

    function updateSlideWidth() {
        slideWidth = slides[0].clientWidth;
        wrapper.style.width = `${totalSlides * slideWidth}px`;
    }

    const firstImage = slides[0];
    if (firstImage.complete) {
        updateSlideWidth();
    } else {
        firstImage.onload = () => {
            updateSlideWidth();
        };
    }

    function goToSlide(index) {
        if (index < 0) {
            index = totalSlides - 1;
        } else if (index >= totalSlides) {
            index = 0;
        }
        currentIndex = index;
        wrapper.style.transform = `translateX(-${currentIndex * slideWidth}px)`;
    }

    nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));
    prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));

    setInterval(() => goToSlide(currentIndex + 1), 5000);
    
    window.addEventListener('resize', () => {
        updateSlideWidth();
        goToSlide(currentIndex);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    // Carrega o carrossel na página inicial
    if (document.querySelector('.slider-container')) {
        iniciarCarrossel();
    }
    
    // Carrega produtos na página de loja
    if (document.getElementById('lista-produtos')) {
        exibirProdutos();
    }
    
    // Carrega carrinho na página de carrinho
    if (document.getElementById('itens-carrinho')) {
        exibirItensDoCarrinho();
        // Atualiza a imagem do QR Code na tela com a chave PIX
        const qrCodeImg = document.getElementById('qr-code-img');
        if (qrCodeImg) {
            const total = carrinho.reduce((sum, item) => sum + (item.preco * item.quantidade), 0);
            qrCodeImg.src = criarQrCodeUrl(CHAVE_PIX, total);
        }
    }
    
    // Atualiza o contador em todas as páginas
    atualizarContadorCarrinho();

    // Lógica do formulário de pagamento
    const formPedido = document.getElementById('form-pedido');
    if (formPedido) {
        const qrCodeContainer = document.getElementById('qr-code-container');
        const dadosBoletoContainer = document.getElementById('dados-boleto-container');
        
        formPedido.addEventListener('change', (e) => {
            if (e.target.name === 'metodo-pagamento') {
                if (e.target.value === 'pix') {
                    qrCodeContainer.style.display = 'block';
                    dadosBoletoContainer.style.display = 'none';
                } else {
                    qrCodeContainer.style.display = 'none';
                    dadosBoletoContainer.style.display = 'block';
                }
            }
        });
        
        formPedido.addEventListener('submit', gerarPdfPedido);
    }
});