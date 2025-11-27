// ===============================================
// ARQUIVO: js/painel.js - VERSÃO COM ESTATÍSTICAS FUNCIONAIS
// ===============================================

// Variável para armazenar a lista de arquivos de imagens selecionados
let selectedFiles = [];

// Variável para armazenar os itens detalhados (salvos)
let itensDetalhados = [];

// ===============================================
// 1. BASE DE DADOS DO PLANO DE TRABALHO
// ===============================================
const planoDeTrabalho = [
    {
        item: "1.1.1",
        descricao: "LONA 380G APLICADA NO METALON (COM INSTALAÇÃO) Lonas impressas em estrutura metálica (metalon), compondo elementos cenográficos, tapadeiras de banheiros e chuveiros, áreas de comunicação visual no festival, garantindo impacto estético e organização espacial do festival. INEXIGIBILIDADE",
        qtdItem: 722.00,
        un: "METRO QUADRADO (M²)",
        vlrUnit: 70.00,
        vlrTotal: 50540.00, 
        fotosMin: 5, 
        fotosMax: 10,
        status: "pendente" // Status inicial
    },
    {
        item: "1.1.2",
        descricao: "PAINEL LUMINOSO Painel luminoso: Letra caixa em ACM, com iluminação interna de LED, Formato: 6,00 x 2,10m (escrita 'Capital Moto Week') no palco principal. Termo de Fomento",
        qtdItem: 12.60,
        un: "METRO QUADRADO (M²)",
        vlrUnit: 2780.95,
        vlrTotal: 35039.97, 
        fotosMin: 2,
        fotosMax: 5,
        status: "pendente"
    },
    {
        item: "1.1.3",
        descricao: "PAINEL LUMINOSO 2 Painel luminoso: Letra caixa em ACM, PVC e acrílico com iluminação interna de LED, Formato: 3,50 x 1,20m (escrita 'Capital Moto Week') na hause mix do palco principal. Termo de Fomento",
        qtdItem: 4.20,
        un: "METRO QUADRADO (M²)",
        vlrUnit: 2780.95,
        vlrTotal: 11679.99,
        fotosMin: 2,
        fotosMax: 5,
        status: "pendente"
    },
    {
        item: "1.1.4",
        descricao: "TECIDO: Forração em tecido liso (malha lycra ou oxford de uma cor) com sarrafo de madeira para estruturas boxtruss, caixa cênica, pórticos de acesso para acabamento estético, segurança e integração visual com a temática do festival. Termo de Fomento",
        qtdItem: 4110.00,
        un: "METRO QUADRADO (M²)",
        vlrUnit: 30.00,
        vlrTotal: 123300.00, 
        fotosMin: 5,
        fotosMax: 20,
        status: "pendente"
    },
    {
        item: "1.1.5",
        descricao: "BANNERS E SINALIZAÇÃO Banners em lona para sinalização de áreas de serviço, estacionamento e informações gerais do evento.",
        qtdItem: 150.00,
        un: "METRO QUADRADO (M²)",
        vlrUnit: 45.00,
        vlrTotal: 6750.00,
        fotosMin: 3,
        fotosMax: 10,
        status: "pendente"
    },
    {
        item: "1.1.6",
        descricao: "GRAVAÇÃO E TRANSMISSÃO AO VIVO Contratação de serviço de captação, edição de vídeos para exibição televisiva e em plataformas digitais: com captura e transmissão de áudio e vídeo composto por: 10 Câmeras Mini Ursa B4 8K; Grua Camarão eletrônica de 9 metros; Travelling com 10 metros de trilho; Estabilizador De Movimento DJI Ronin M...",
        qtdItem: 7.00,
        un: "DIÁRIA",
        vlrUnit: 12285.00,
        vlrTotal: 85995.00,
        fotosMin: 8,
        fotosMax: 25,
        status: "pendente"
    },
    {
        item: "1.1.7",
        descricao: "UNIDADE MÓVEL DE CAPTAÇÃO E TRANSMISSÃO DE ÁUDIO Locação de mesa de som com até 64 canais; Monitores de referência de áudio; Monitores de referência de vídeo; Três computadores para captação (sendo um para o principal e dois backups); Nobreak com suporte para todo o sistema; Multiplex de 56 vias...",
        qtdItem: 7.00,
        un: "DIÁRIA",
        vlrUnit: 5714.28,
        vlrTotal: 39999.96,
        fotosMin: 6,
        fotosMax: 15,
        status: "pendente"
    },
    {
        item: "1.1.8",
        descricao: "PIROTECNIA Contratação de Queima de fogos de artifício e efeitos pirotécnicos no Palco Principal em 7 noites na arena: composto por: 08 Máquinas de Fogo 10m; 80 latros Isopar; 40 Cometas Arena; 20 Rockets Cable; 06 jatos de Co2; 06 Cilindros 25kg; 02 Tortas 150bs. Termo de Fomento",
        qtdItem: 7.00,
        un: "DIÁRIA",
        vlrUnit: 15590.11,
        vlrTotal: 109130.77,
        fotosMin: 3,
        fotosMax: 15,
        status: "pendente"
    }
];

// ===============================================
// 2. FUNÇÕES DE ATUALIZAÇÃO DE ESTATÍSTICAS
// ===============================================

/**
 * @description Atualiza os cards de estatísticas com base nos dados atuais
 */
function atualizarEstatisticas() {
    const totalPlanejados = planoDeTrabalho.length;
    const totalDetalhados = itensDetalhados.length;
    
    // Conta itens em cada status
    const itensPendentes = planoDeTrabalho.filter(item => {
        return !itensDetalhados.find(det => det.itemCode === item.item);
    }).length;
    
    const itensEmRevisao = itensDetalhados.filter(item => item.status === 'revisao').length;
    
    // Atualiza os números nos cards
    document.querySelector('.stat-card:nth-child(1) h3').textContent = totalPlanejados;
    document.querySelector('.stat-card:nth-child(2) h3').textContent = totalDetalhados;
    document.querySelector('.stat-card:nth-child(3) h3').textContent = itensPendentes;
    document.querySelector('.stat-card:nth-child(4) h3').textContent = itensEmRevisao;
}

/**
 * @description Adiciona funcionalidade de clique nos cards para filtrar visualização
 */
function configurarCardsClicaveis() {
    const cards = document.querySelectorAll('.stat-card');
    
    cards.forEach((card, index) => {
        card.style.cursor = 'pointer';
        
        card.addEventListener('click', () => {
            // Remove seleção de todos os cards
            cards.forEach(c => c.style.boxShadow = '');
            
            // Destaca o card selecionado
            card.style.boxShadow = '0 8px 24px rgba(0, 61, 122, 0.25)';
            
            // Muda para a aba de lista
            document.querySelector('[data-tab="list"]').click();
            
            // Filtra a tabela baseado no card clicado
            switch(index) {
                case 0: // Todos os planejados
                    filtrarTabela('todos');
                    break;
                case 1: // Itens detalhados
                    filtrarTabela('detalhados');
                    break;
                case 2: // Itens pendentes
                    filtrarTabela('pendentes');
                    break;
                case 3: // Itens em revisão
                    filtrarTabela('revisao');
                    break;
            }
        });
    });
}

/**
 * @description Filtra a tabela de itens baseado no status
 */
function filtrarTabela(filtro) {
    const tbody = document.querySelector('#eventsTable tbody');
    const rows = tbody.querySelectorAll('tr');
    
    rows.forEach(row => {
        const statusBadge = row.querySelector('.status-badge');
        if (!statusBadge) return;
        
        switch(filtro) {
            case 'todos':
                row.style.display = '';
                break;
            case 'detalhados':
                row.style.display = '';
                break;
            case 'pendentes':
                // Mostra apenas se não estiver na lista de detalhados
                row.style.display = 'none';
                break;
            case 'revisao':
                if (statusBadge.textContent.includes('REVISÃO')) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
                break;
        }
    });
}

/**
 * @description Adiciona botão para marcar item como "Em Revisão"
 */
function marcarComoRevisao(itemCode) {
    const item = itensDetalhados.find(i => i.itemCode === itemCode);
    if (item) {
        item.status = item.status === 'revisao' ? 'detalhado' : 'revisao';
        atualizarTabelaCompleta();
        atualizarEstatisticas();
    }
}

// ===============================================
// 3. FUNÇÕES DE UTILIDADE E "IA"
// ===============================================

/**
 * @description Busca o item pelo código e preenche os campos do formulário.
 */
function preencherItem(itemCode) {
    const itemEncontrado = planoDeTrabalho.find(item => item.item === itemCode);

    const form = document.getElementById('detalhamentoForm');
    const descriptionEl = document.getElementById('description');
    const qtdItemEl = document.getElementById('qtdItem');
    const unEl = document.getElementById('un');
    const vlrUnitEl = document.getElementById('vlrUnit');
    const vlrTotalEl = document.getElementById('vlrTotal');
    const minFotosEl = document.getElementById('minFotos');
    const maxFotosEl = document.getElementById('maxFotos');

    const formatarMoeda = (valor) => `R$ ${parseFloat(valor).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
    const formatarQtd = (valor) => parseFloat(valor).toFixed(2).replace('.', ',');

    if (itemEncontrado) {
        descriptionEl.value = itemEncontrado.descricao;
        qtdItemEl.value = formatarQtd(itemEncontrado.qtdItem);
        unEl.value = itemEncontrado.un;
        vlrUnitEl.value = formatarMoeda(itemEncontrado.vlrUnit);
        vlrTotalEl.value = formatarMoeda(itemEncontrado.vlrTotal);
        
        minFotosEl.textContent = itemEncontrado.fotosMin;
        maxFotosEl.textContent = itemEncontrado.fotosMax;
        
        form.dataset.minFotos = itemEncontrado.fotosMin;
        form.dataset.maxFotos = itemEncontrado.fotosMax;

    } else {
        descriptionEl.value = '';
        qtdItemEl.value = '';
        unEl.value = '';
        vlrUnitEl.value = '';
        vlrTotalEl.value = '';
        minFotosEl.textContent = '1'; 
        maxFotosEl.textContent = '20';
        form.dataset.minFotos = '1';
        form.dataset.maxFotos = '20';
    }
}

// OUVINTE: Ativa a 'IA' ao digitar o código do item
const itemCodeInput = document.getElementById('itemCode');

if (itemCodeInput) {
    itemCodeInput.addEventListener('input', (event) => {
        const codigo = event.target.value.trim();
        preencherItem(codigo);
    });
}

// ===============================================
// 4. SISTEMA DE UPLOAD DE IMAGENS
// ===============================================
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const imagePreview = document.getElementById('imagePreview');

if (uploadArea && fileInput) {
    uploadArea.addEventListener('click', () => fileInput.click());
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'var(--primary)';
    });
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.style.borderColor = 'var(--gray-300)';
    });
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'var(--gray-300)';
        handleFiles(e.dataTransfer.files);
    });
    fileInput.addEventListener('change', (e) => {
        handleFiles(e.target.files);
        e.target.value = '';
    });
}

function handleFiles(files) {
    const form = document.getElementById('detalhamentoForm');
    const maxFotos = parseInt(form.dataset.maxFotos) || 20;

    Array.from(files).forEach(file => {
        if (file.type.startsWith('image/')) {
            if (selectedFiles.length >= maxFotos) {
                alert(`⚠️ Limite máximo de ${maxFotos} fotos atingido para este item.`);
                return;
            }

            selectedFiles.push(file);
            
            const reader = new FileReader();
            reader.onload = (e) => {
                const previewItem = document.createElement('div');
                previewItem.className = 'preview-item';
                previewItem.dataset.filename = file.name; 

                previewItem.innerHTML = `
                    <img src="${e.target.result}" alt="Preview">
                    <button class="remove-btn" onclick="removeImage(this)">
                        <i class="fas fa-times"></i>
                    </button>
                `;
                imagePreview.appendChild(previewItem);
            };
            reader.readAsDataURL(file);
        }
    });
}

function removeImage(btn) {
    const previewItem = btn.parentElement;
    const index = Array.from(imagePreview.children).indexOf(previewItem);
    
    selectedFiles.splice(index, 1);
    previewItem.remove();
}

// ===============================================
// 5. SALVAR DETALHAMENTO (COM ATUALIZAÇÃO DE STATS)
// ===============================================

const detalhamentoForm = document.getElementById('detalhamentoForm');

if (detalhamentoForm) {
    detalhamentoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const itemCode = document.getElementById('itemCode').value.trim();
        const form = detalhamentoForm;

        // Validação do item Code
        if (!planoDeTrabalho.find(item => item.item === itemCode)) {
             alert('❌ Código do Item inválido. Por favor, insira um código existente.');
             return;
        }

        // Verifica se o item já foi detalhado
        if (itensDetalhados.find(item => item.itemCode === itemCode)) {
            alert('⚠️ Este item já foi detalhado anteriormente!');
            return;
        }

        // Validação de Fotos (Mínimo)
        const minFotos = parseInt(form.dataset.minFotos) || 1;
        if (selectedFiles.length < minFotos) {
            alert(`❌ Este item requer pelo menos ${minFotos} fotos de comprovação. Você enviou apenas ${selectedFiles.length}.`);
            return;
        }

        // Montar dados para envio
        const detalheData = {
            itemCode: itemCode,
            descricao: document.getElementById('description').value,
            qtdItem: document.getElementById('qtdItem').value,
            un: document.getElementById('un').value,
            vlrUnit: document.getElementById('vlrUnit').value,
            vlrTotal: document.getElementById('vlrTotal').value,
            numFotos: selectedFiles.length,
            fotos: selectedFiles.map(file => URL.createObjectURL(file)),
            dataCadastro: new Date().toLocaleDateString('pt-BR'),
            status: 'detalhado' // Status inicial ao salvar
        };

        // Adiciona à lista de itens detalhados
        itensDetalhados.push(detalheData);

        // Adicionar à tabela
        adicionarItemNaTabela(detalheData);

        // Atualizar estatísticas
        atualizarEstatisticas();

        // Limpar formulário
        limparFormularioDetalhamento();
        
        alert('✅ Detalhamento do Item salvo com sucesso!');

        // Mudar para a aba de lista
        document.querySelector('[data-tab="list"]').click();
    });
    
    const btnLimpar = document.querySelector('#detalhamentoForm .btn-secondary');
    if (btnLimpar) {
        btnLimpar.addEventListener('click', limparFormularioDetalhamento);
    }
}

function limparFormularioDetalhamento() {
    detalhamentoForm.reset();
    imagePreview.innerHTML = '';
    selectedFiles = [];
    preencherItem('');
}

function adicionarItemNaTabela(data) {
    const eventsTable = document.querySelector('#eventsTable tbody');
    if (!eventsTable) return;
    
    const newRow = document.createElement('tr');
    const imgSrc = data.fotos && data.fotos.length > 0 ? data.fotos[0] : 'https://via.placeholder.com/60';
    
    const statusClass = data.status === 'revisao' ? 'inactive' : 'active';
    const statusText = data.status === 'revisao' ? 'EM REVISÃO' : 'CADASTRADO';
    
    newRow.innerHTML = `
        <td><img src="${imgSrc}" alt="Comprovação" class="event-image"></td>
        <td><strong>Item ${data.itemCode}</strong><br>${data.descricao.substring(0, 60)}...</td>
        <td>${data.un}</td>
        <td>${data.dataCadastro}</td>
        <td>${data.qtdItem}</td>
        <td><span class="status-badge ${statusClass}">${statusText}</span></td>
        <td>
            <div class="action-buttons">
                <button class="btn btn-secondary btn-icon btn-sm" title="Visualizar Fotos (${data.numFotos})" onclick="visualizarFotos('${data.itemCode}')">
                    <i class="fas fa-images"></i>
                </button>
                <button class="btn btn-warning btn-icon btn-sm" title="Marcar para Revisão" onclick="marcarComoRevisao('${data.itemCode}')">
                    <i class="fas fa-exclamation-circle"></i>
                </button>
                <button class="btn btn-danger btn-icon btn-sm" title="Excluir" onclick="deleteEvent(this, '${data.itemCode}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </td>
    `;
    eventsTable.appendChild(newRow);
}

function atualizarTabelaCompleta() {
    const eventsTable = document.querySelector('#eventsTable tbody');
    if (!eventsTable) return;
    
    eventsTable.innerHTML = '';
    itensDetalhados.forEach(item => adicionarItemNaTabela(item));
}

function visualizarFotos(itemCode) {
    const item = itensDetalhados.find(i => i.itemCode === itemCode);
    if (item && item.fotos) {
        alert(`📸 Item ${itemCode} possui ${item.numFotos} foto(s) de comprovação.\n\nEm um sistema completo, aqui abriria uma galeria com as fotos.`);
        // Aqui você pode implementar um modal/lightbox para mostrar as fotos
    }
}

// ===============================================
// 6. GERAÇÃO DE PDF
// ===============================================

function gerarRelatorioPDF() {
    if (itensDetalhados.length === 0) {
        alert('⚠️ Não há itens detalhados para gerar o relatório!');
        return;
    }
    
    alert(`📄 Gerando relatório com ${itensDetalhados.length} itens detalhados...\n\n✅ Total Planejados: ${planoDeTrabalho.length}\n✅ Detalhados: ${itensDetalhados.length}\n⏳ Pendentes: ${planoDeTrabalho.length - itensDetalhados.length}\n⚠️ Em Revisão: ${itensDetalhados.filter(i => i.status === 'revisao').length}`);
}

const btnGerarPDF = document.getElementById('btnGerarPDF');
if (btnGerarPDF) {
    btnGerarPDF.addEventListener('click', gerarRelatorioPDF);
}

// ===============================================
// 7. CÓDIGOS DE SISTEMA (PROTEÇÃO/LOGOUT/TABS)
// ===============================================

window.addEventListener('load', function() {
    const usuarioLogado = sessionStorage.getItem('usuarioLogado');
    if (!usuarioLogado || usuarioLogado !== 'true') {
        // Comentado para testes - descomente em produção
        // alert('⚠️ Você precisa fazer login para acessar esta página!');
        // window.location.href = 'index.html';
    } else {
        carregarDadosUsuario();
    }
    
    // Inicializa estatísticas
    atualizarEstatisticas();
    configurarCardsClicaveis();
});

function carregarDadosUsuario() {
    const nomeUsuario = sessionStorage.getItem('nomeUsuario') || 'Usuário';
    const userNameElement = document.querySelector('.user-info span');
    if (userNameElement) {
        userNameElement.textContent = nomeUsuario;
    }
    const userAvatar = document.querySelector('.user-avatar');
    if (userAvatar && nomeUsuario) {
        const iniciais = nomeUsuario.split(' ')
            .map(nome => nome[0])
            .slice(0, 2)
            .join('')
            .toUpperCase();
        userAvatar.textContent = iniciais;
    }
}

const btnLogout = document.querySelector('.btn-logout');
if (btnLogout) {
    btnLogout.addEventListener('click', function() {
        if (confirm('Deseja realmente sair?')) {
            sessionStorage.clear();
            window.location.href = 'index.html';
        }
    });
}

const tabs = document.querySelectorAll('.tab');
const tabContents = document.querySelectorAll('.tab-content');

tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const targetTab = tab.getAttribute('data-tab');
        
        tabs.forEach(t => t.classList.remove('active'));
        tabContents.forEach(content => content.classList.remove('active'));
        
        tab.classList.add('active');
        document.getElementById(targetTab).classList.add('active');
    });
});

function deleteEvent(btn, itemCode) {
    if (confirm('Deseja realmente excluir este item?')) {
        // Remove da lista de itens detalhados
        const index = itensDetalhados.findIndex(i => i.itemCode === itemCode);
        if (index > -1) {
            itensDetalhados.splice(index, 1);
        }
        
        btn.closest('tr').remove();
        atualizarEstatisticas();
        alert('✓ Item excluído com sucesso!');
    }
}