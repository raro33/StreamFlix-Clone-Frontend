/* ========================================= */
/* 1. CONFIGURAÇÃO INICIAL E UTILS */
/* ========================================= */

// Obtém o nome do arquivo HTML atual
const currentPage = window.location.pathname.split('/').pop();

// Chave admin (URL secreta) e senha
const ADMIN_SECRET_URL = 'admin-access-102030';
const ADMIN_PASSWORD = 'admin'; 

// 🚨🚨 URL DO WEBHOOK DE NOTIFICAÇÕES: MUDE ISTO! 🚨🚨
const WEBHOOK_URL = 'SUA_URL_DO_WEBHOOK_AQUI'; 

// Elementos Comuns 
const modalOverlay = document.getElementById('modal-overlay');
const videoIframe = document.getElementById('video-iframe');
const playerEpisodeList = document.getElementById('player-episode-list');
let currentContentId = null;
let currentVideoId = null; 

// Helper para encontrar conteúdo
const findContentById = (id) => contents.find(c => c.id === id);


/**
 * FUNÇÃO CENTRAL DE MONITORAMENTO WEBHOOK
 */
function sendWebhook(eventName, details) {
    if (!WEBHOOK_URL || WEBHOOK_URL.includes('SUA_URL_DO_WEBHOOK_AQUI')) {
        console.warn(`[WEBHOOK] Notificação de ${eventName} (Simulada): ${details}`);
        return;
    }
    
    const profileName = sessionStorage.getItem('currentProfileName') || 'Visitante';

    const payload = {
        username: "StreamFlix Monitor",
        content: `**[${eventName}]** - ${profileName} @ ${new Date().toLocaleTimeString()} (Página: ${currentPage})\n> ${details}`
    };

    fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
    })
    .then(response => {
        if (!response.ok) {
            console.error(`[WEBHOOK ERROR] Falha ao enviar ${eventName}. Status: ${response.status}`);
        } else {
            console.log(`[WEBHOOK SUCCESS] Notificação de ${eventName} enviada.`);
        }
    })
    .catch(error => {
        console.error(`[WEBHOOK ERROR] Erro de rede ao enviar ${eventName}:`, error);
    });
}


/* ========================================= */
/* 2. FUNÇÕES DE LOGIN E PERFIL */
/* ========================================= */

function initAuth() {
    if (currentPage === 'login.html') {
        setupLoginListeners();
        sendWebhook('ENTRADA_SITE', 'Usuário acessou a página de Login.'); 
    } else if (currentPage === 'profiles.html') {
        loadProfiles();
    } else if (currentPage === 'index.html' || currentPage === 'admin.html') {
        checkSessionAndSetup();
    }
}

function setupLoginListeners() {
    const loginForm = document.getElementById('login-form');
    const adminLoginForm = document.getElementById('admin-login-form');

    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
        
        if (window.location.hash.substring(1) === ADMIN_SECRET_URL) {
            loginForm.style.display = 'none';
            adminLoginForm.style.display = 'block';
        }
    }
    
    if (adminLoginForm) {
        adminLoginForm.addEventListener('submit', handleAdminLogin);
    }
}

function handleLogin(event) {
    event.preventDefault();
    const keyInput = document.getElementById('access-key').value.trim().toUpperCase();
    const errorMessage = document.getElementById('error-message');
    
    errorMessage.style.display = 'none';

    const isValid = accessKeys.some(item => item.key === keyInput);

    if (isValid) {
        sessionStorage.setItem('isAuthenticated', 'true');
        sessionStorage.setItem('isAdmin', 'false');
        sendWebhook('LOGIN_SUCESSO', 'Nova Chave de Acesso logada com sucesso.'); 
        window.location.href = 'profiles.html';
    } else {
        errorMessage.textContent = 'Chave de acesso inválida.';
        errorMessage.style.display = 'block';
    }
}

function handleAdminLogin(event) {
    event.preventDefault();
    const passwordInput = document.getElementById('admin-password').value;
    const errorMessage = document.getElementById('admin-error-message');

    errorMessage.style.display = 'none';

    if (passwordInput === ADMIN_PASSWORD) {
        sessionStorage.setItem('isAuthenticated', 'true');
        sessionStorage.setItem('isAdmin', 'true');
        sessionStorage.setItem('currentProfileName', 'Admin');
        sendWebhook('LOGIN_ADMIN', 'Administrador logado com sucesso.'); 
        window.location.href = 'admin.html';
    } else {
        errorMessage.textContent = 'Senha de administrador incorreta.';
        errorMessage.style.display = 'block';
    }
}

function loadProfiles() {
    const profilesList = document.getElementById('profiles-list');
    if (!profilesList) return;

    profilesList.innerHTML = userProfiles.map(profile => `
        <div class="profile-item" onclick="selectProfile('${profile.name}')">
            <img src="${profile.icon}" alt="${profile.name}" class="profile-icon">
            <p class="profile-name">${profile.name}</p>
        </div>
    `).join('');
}

function selectProfile(profileName) {
    sessionStorage.setItem('currentProfileName', profileName);
    sendWebhook('ENTRADA_PERFIL', `Perfil "${profileName}" selecionado para assistir.`); 
    window.location.href = 'index.html';
}

function checkSessionAndSetup() {
    const isAuthenticated = sessionStorage.getItem('isAuthenticated');
    const isAdmin = sessionStorage.getItem('isAdmin');
    const profileName = sessionStorage.getItem('currentProfileName');

    if (!isAuthenticated) {
        window.location.href = 'login.html';
        return;
    }

    if (currentPage === 'admin.html' && isAdmin !== 'true') {
        window.location.href = 'index.html';
        return;
    }
    if (currentPage === 'index.html' && isAdmin === 'true') {
        updateNavbar(profileName);
    } else if (profileName) {
        updateNavbar(profileName);
    }
}

function updateNavbar(profileName) {
    const profileNameNav = document.querySelector('.profile-name-nav');
    if (profileNameNav) {
        profileNameNav.textContent = profileName;
    }
}

const logoutButton = document.getElementById('btn-logout');
if (logoutButton) {
    logoutButton.addEventListener('click', () => {
        const profileName = sessionStorage.getItem('currentProfileName') || 'Desconhecido';
        sendWebhook('LOGOUT', `Usuário/Admin "${profileName}" saiu do sistema.`); 
        sessionStorage.clear();
        window.location.href = 'login.html';
    });
}


/* ========================================= */
/* 3. LÓGICA DO CONTEÚDO (CARROSSEL) */
/* ========================================= */

function loadContentCarousels() {
    const heroSection = document.getElementById('hero-section');
    const contentCarousels = document.getElementById('content-carousels');
    
    if (!heroSection || !contentCarousels) return;

    // 1. Destaque (Hero)
    const heroContent = contents.find(c => c.isHero);
    if (heroContent) {
        heroSection.style.backgroundImage = `url(${heroContent.capa})`;
        heroSection.innerHTML = `
            <div class="hero-overlay"></div>
            <div class="hero-content">
                <h1 class="hero-title">${heroContent.titulo}</h1>
                <p class="hero-sinopse">${heroContent.sinopse}</p>
                <div class="hero-buttons">
                    <button class="btn-primary" onclick="openPlayer(${heroContent.id}, '${heroContent.trailer_url}', false);">
                        <i class="fas fa-play"></i> Assistir
                    </button>
                    <button class="btn-primary" style="background: rgba(109, 109, 110, 0.7); color: white;" onclick="openPlayer(${heroContent.id}, '${heroContent.trailer_url}', true);">
                        <i class="fas fa-info-circle"></i> Mais Informações
                    </button>
                </div>
            </div>
        `;
    }

    // 2. Carrosséis
    contentCarousels.innerHTML = '';
    const categories = [...new Set(contents.map(c => c.categoria))].filter(cat => cat);
    
    categories.forEach(category => {
        const categoryContents = contents.filter(c => c.categoria === category);
        const carouselId = `carousel-${category.replace(/\s+/g, '-').toLowerCase()}`;
        
        const carouselHTML = `
            <section class="carousel-section">
                <h2>${category}</h2>
                <div class="carousel-wrapper">
                    <div id="${carouselId}" class="carousel">
                        ${categoryContents.map(c => `
                            <div class="carousel-item" onclick="openPlayer(${c.id}, '${c.trailer_url}', false);">
                                <img src="${c.capa}" alt="${c.titulo}">
                            </div>
                        `).join('')}
                    </div>
                </div>
            </section>
        `;
        contentCarousels.innerHTML += carouselHTML;
    });

    makeCarouselsDraggable();
}

function makeCarouselsDraggable() {
    const carousels = document.querySelectorAll('.carousel');
    
    carousels.forEach(carousel => {
        let isDown = false;
        let startX;
        let scrollLeft;

        carousel.addEventListener('mousedown', (e) => {
            isDown = true;
            carousel.classList.add('active');
            startX = e.pageX - carousel.offsetLeft;
            scrollLeft = carousel.scrollLeft;
        });

        carousel.addEventListener('mouseleave', () => {
            isDown = false;
            carousel.classList.remove('active');
        });

        carousel.addEventListener('mouseup', () => {
            isDown = false;
            carousel.classList.remove('active');
        });

        carousel.addEventListener('mousemove', (e) => {
            if (!isDown) return; 
            e.preventDefault();
            const x = e.pageX - carousel.offsetLeft;
            const walk = (x - startX) * 1.5; 
            carousel.scrollLeft = scrollLeft - walk;
        });
    });
}


/* ========================================= */
/* 4. LÓGICA DO PLAYER (MODAL) E AJUDA */
/* ========================================= */

function openPlayer(contentId, videoId, showInfoOnly = false) {
    if (!modalOverlay || !videoIframe) return;

    currentContentId = contentId;
    currentVideoId = videoId;
    const content = findContentById(contentId);
    const helpSection = document.getElementById('modal-help');
    const infoSection = document.querySelector('.video-info');
    const videoSection = document.querySelector('.video-section');
    const episodesContainer = document.getElementById('episodes-container');
    const relatedContentContainer = document.getElementById('related-content');

    // 1. Lógica para o formulário de Ajuda (contentId = 0)
    if (contentId === 0 || contentId === undefined) {
        videoSection.style.display = 'none';
        infoSection.style.display = 'block';
        helpSection.style.display = 'block';
        if (episodesContainer) episodesContainer.style.display = 'none';
        if (relatedContentContainer) relatedContentContainer.style.display = 'none';

        document.getElementById('modal-title').textContent = 'Fale Conosco';
        document.getElementById('modal-sinopse').textContent = 'Preencha o formulário abaixo e entraremos em contato o mais breve possível.';

        sendWebhook('PLAYER_ABERTO', `Modal de Ajuda e Suporte aberto.`); 
        modalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        return;
    } 

    // 2. Lógica para Conteúdo Real
    if (!content) return;

    videoSection.style.display = 'block';
    infoSection.style.display = 'block';
    helpSection.style.display = 'none';
    
    // Preenche as informações
    document.getElementById('modal-title').textContent = content.titulo;
    document.getElementById('modal-year').textContent = content.ano;
    document.getElementById('modal-rating').textContent = `+${content.classificacao}`;
    document.getElementById('modal-sinopse').textContent = content.sinopse;
    document.getElementById('modal-elenco').textContent = content.elenco;
    
    // Configura o botão Assistir
    const btnModalPlay = document.getElementById('btn-modal-play');
    if (btnModalPlay) {
        btnModalPlay.onclick = () => loadVideo(currentVideoId, true);
    }

    // Lógica para Série
    if (content.tipo === 'serie') {
        if (episodesContainer) episodesContainer.style.display = 'block';
        loadPlayerEpisodeList(content.episodes);
        document.getElementById('modal-type').textContent = 'Série';
    } else {
        if (episodesContainer) episodesContainer.style.display = 'none';
        document.getElementById('modal-type').textContent = 'Filme';
    }
    
    loadVideo(videoId, !showInfoOnly);
    loadRelatedContent(content.id, content.categoria);

    sendWebhook('PLAYER_ABERTO', `Iniciando visualização do conteúdo ID ${contentId}: "${content.titulo}".`); 

    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden'; 
}

function loadVideo(videoId, autoPlay = false) {
    if (!videoIframe) return;
    
    currentVideoId = videoId; 
    const autoplay = autoPlay ? '?autoplay=1' : '';

    videoIframe.src = `https://www.youtube.com/embed/${videoId}${autoplay}&controls=1&modestbranding=1&rel=0`;
    
    if (currentContentId !== 0 && currentContentId !== null) {
        const content = findContentById(currentContentId);
        const episode = content.episodes ? content.episodes.find(e => e.video_id === videoId) : null;
        const detail = episode ? `Episódio E${episode.ep}: "${episode.title}"` : 'Trailer/Início';
        sendWebhook('PLAYER_MUDANCA', `Iniciando ${detail} no Conteúdo ID ${currentContentId}.`);
    }
}

function loadPlayerEpisodeList(episodes) {
    if (!playerEpisodeList) return;
    playerEpisodeList.innerHTML = episodes.map(ep => `
        <li onclick="loadVideo('${ep.video_id}', true)">
            <p><strong>EP ${ep.ep}:</strong> ${ep.title}</p>
        </li>
    `).join('');
}

function loadRelatedContent(currentId, category) {
    const relatedList = document.getElementById('related-list');
    if (!relatedList) return;

    const related = contents
        .filter(c => c.id !== currentId && c.categoria === category)
        .slice(0, 3); 

    relatedList.innerHTML = related.map(c => `
        <div class="related-item" onclick="openPlayer(${c.id}, '${c.trailer_url}', false);">
            <img src="${c.capa}" alt="${c.titulo}">
        </div>
    `).join('');
}

function closePlayer() {
    if (!modalOverlay || !videoIframe) return;

    modalOverlay.classList.remove('active');
    videoIframe.src = ''; 
    document.body.style.overflow = 'auto'; 
    
    currentContentId = null;
    currentVideoId = null;
    
    sendWebhook('PLAYER_FECHADO', 'Modal de Player/Ajuda fechado pelo usuário.'); 
}

function handleHelpSubmit(event) {
    event.preventDefault();
    const helpMessage = document.getElementById('help-message').value.trim();
    
    if (helpMessage === "") {
        alert("Por favor, descreva seu problema antes de enviar.");
        return;
    }
    
    sendWebhook('PEDIDO_AJUDA', `Mensagem recebida: "${helpMessage.substring(0, 75)}..."`); 
    
    alert("Mensagem enviada com sucesso! O Administrador entrará em contato em breve.");
    
    event.target.reset(); 
    closePlayer(); 
}

if (modalOverlay) {
    document.getElementById('btn-close-modal').addEventListener('click', closePlayer);
    const helpForm = document.getElementById('help-form');
    if (helpForm) {
        helpForm.addEventListener('submit', handleHelpSubmit);
    }
}

/* ========================================= */
/* 5. LÓGICA DO PAINEL ADMIN (FINALIZADA) */
/* ========================================= */

function initAdminPanel() {
    if (currentPage !== 'admin.html') return;
    
    loadContentTable();
    loadKeyList(); 

    const addContentForm = document.getElementById('add-content-form');
    if (addContentForm) {
        addContentForm.addEventListener('submit', handleAddOrEditContent);
    }

    document.getElementById('content-type').addEventListener('change', (e) => {
        const type = e.target.value;
        const section = document.getElementById('admin-episode-section');
        if (section) {
            section.style.display = type === 'serie' ? 'block' : 'none';
        }
    });
}

function loadContentTable() {
    const tableBody = document.getElementById('content-table-body');
    if (!tableBody) return;

    tableBody.innerHTML = contents.map(c => `
        <tr>
            <td>${c.id}</td>
            <td>${c.tipo}</td>
            <td>${c.titulo}</td>
            <td>${c.categoria}</td>
            <td>
                <button class="admin-button btn-edit" onclick="openEditModal(${c.id})">Editar</button>
                <button class="admin-button btn-delete" onclick="deleteContent(${c.id})">Excluir</button>
            </td>
        </tr>
    `).join('');
}

function handleAddOrEditContent(event) {
    event.preventDefault();

    const id = parseInt(document.getElementById('content-id').value) || null;
    const tipo = document.getElementById('content-type').value;
    const titulo = document.getElementById('content-title').value;
    const categoria = document.getElementById('content-category').value;
    const sinopse = document.getElementById('content-sinopse').value;
    const capa = document.getElementById('content-capa').value;
    const trailer_url = document.getElementById('content-trailer-url').value;
    const elenco = document.getElementById('content-elenco').value;
    const ano = parseInt(document.getElementById('content-ano').value);
    const classificacao = parseInt(document.getElementById('content-classificacao').value);
    const isHero = document.getElementById('content-is-hero').checked;

    const newContent = {
        tipo, categoria, titulo, sinopse, capa, trailer_url, elenco, ano, classificacao, isHero
    };

    if (id) {
        // EDITAR
        const index = contents.findIndex(c => c.id === id);
        if (index !== -1) {
            contents[index] = { ...contents[index], ...newContent };
            if (contents[index].tipo === 'filme') {
                delete contents[index].episodes;
            } else if (contents[index].tipo === 'serie' && !contents[index].episodes) {
                contents[index].episodes = [];
            }
        }
        alert('Conteúdo editado com sucesso!');
        sendWebhook('ADMIN_EDITAR', `Conteúdo ID ${id} ("${titulo}") foi editado.`); 
    } else {
        // ADICIONAR
        const newId = contents.length > 0 ? Math.max(...contents.map(c => c.id)) + 1 : 1;
        contents.push({ id: newId, ...newContent, episodes: tipo === 'serie' ? [] : undefined });
        alert('Conteúdo adicionado com sucesso!');
        sendWebhook('ADMIN_ADICIONAR', `${newContent.tipo.toUpperCase()} "${titulo}" (ID: ${newId}) adicionado.`);
    }

    loadContentTable();
    document.getElementById('add-content-form').reset();
    document.getElementById('content-id').value = ''; 
    document.getElementById('admin-episode-section').style.display = 'none';
    document.querySelector('#btn-submit-content').textContent = 'Adicionar Conteúdo';
    document.getElementById('form-title').textContent = 'Adicionar/Editar Conteúdo';
}

function openEditModal(id) {
    const content = findContentById(id);
    if (!content) return;

    // Preenche o formulário
    document.getElementById('content-id').value = content.id;
    document.getElementById('content-type').value = content.tipo;
    document.getElementById('content-category').value = content.categoria;
    document.getElementById('content-title').value = content.titulo;
    document.getElementById('content-sinopse').value = content.sinopse;
    document.getElementById('content-capa').value = content.capa;
    document.getElementById('content-trailer-url').value = content.trailer_url;
    document.getElementById('content-elenco').value = content.elenco;
    document.getElementById('content-ano').value = content.ano;
    document.getElementById('content-classificacao').value = content.classificacao;
    document.getElementById('content-is-hero').checked = content.isHero;

    // Atualiza o botão e o título
    document.querySelector('#btn-submit-content').textContent = 'Salvar Alterações';
    document.getElementById('form-title').textContent = `Editar Conteúdo ID ${id}`;

    // Lógica para episódios (Séries)
    const episodeSection = document.getElementById('admin-episode-section');
    if (content.tipo === 'serie' && episodeSection) {
        episodeSection.style.display = 'block';
        loadAdminEpisodeList(id);
        const addEpisodeForm = document.getElementById('add-episode-form');
        if (addEpisodeForm) {
            const newForm = addEpisodeForm.cloneNode(true);
            addEpisodeForm.parentNode.replaceChild(newForm, addEpisodeForm);
            newForm.addEventListener('submit', (e) => handleAddEpisode(e, id));
        }
    } else if (episodeSection) {
        episodeSection.style.display = 'none';
    }
}

function deleteContent(id) {
    if (confirm(`Tem certeza que deseja excluir o conteúdo com ID ${id}?`)) {
        const content = findContentById(id);
        const initialLength = contents.length;
        contents = contents.filter(c => c.id !== id);
        
        if (contents.length < initialLength) {
            alert('Conteúdo excluído com sucesso!');
            sendWebhook('ADMIN_EXCLUIR', `Conteúdo ID ${id} ("${content.titulo}") excluído.`); 
            loadContentTable();
        }
    }
}


/**
 * Função utilitária para gerar uma chave de acesso aleatória (XXXX-XXXX-XXXX-XXXX)
 * @returns {string} A nova chave gerada.
 */
function generateAccessKey() {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let key = '';
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            key += characters.charAt(Math.floor(Math.random() * characters.length));
        }
        if (i < 3) {
            key += '-';
        }
    }
    return key;
}

function generateAndAddKey() {
    let newKey = generateAccessKey();
    
    // Garante que a chave gerada é única
    while (accessKeys.some(item => item.key === newKey)) {
        newKey = generateAccessKey();
    }

    accessKeys.push({ id: accessKeys.length > 0 ? Math.max(...accessKeys.map(k => k.id)) + 1 : 1, key: newKey });
    alert(`Nova chave gerada: ${newKey}`);
    sendWebhook('ADMIN_CHAVE_NOVA', `Nova chave de acesso "${newKey}" gerada automaticamente.`); 
    loadKeyList();
}


function loadKeyList() {
    const keyList = document.getElementById('key-list');
    const generateButton = document.getElementById('btn-generate-key');

    if (!keyList) return;
    
    // Configura o listener do botão de Geração
    if(generateButton) {
        // Remove o listener antigo e adiciona o novo (para evitar duplicação)
        const newButton = generateButton.cloneNode(true);
        generateButton.parentNode.replaceChild(newButton, generateButton);
        newButton.addEventListener('click', generateAndAddKey);
    }


    keyList.innerHTML = accessKeys.map(k => `
        <li>
            <span>${k.key}</span>
            <button class="admin-button btn-delete" onclick="deleteKey('${k.key}')">Excluir</button>
        </li>
    `).join('');
}


function deleteKey(key) {
    if (confirm(`Tem certeza que deseja excluir a chave ${key}?`)) {
        const initialLength = accessKeys.length;
        accessKeys = accessKeys.filter(k => k.key !== key);
        if (accessKeys.length < initialLength) {
            alert('Chave excluída com sucesso!');
            sendWebhook('ADMIN_CHAVE_EXCLUIDA', `Chave de acesso "${key}" excluída.`); 
            loadKeyList();
        }
    }
}

function loadAdminEpisodeList(contentId) {
    const content = findContentById(contentId);
    const episodeList = document.getElementById('modal-episode-list');
    if (!content || !episodeList || content.tipo !== 'serie') return;

    episodeList.innerHTML = content.episodes.map(ep => `
        <li>
            <span>EP ${ep.ep}: ${ep.title} (ID: ${ep.video_id})</span>
            <button class="admin-button btn-delete" onclick="deleteEpisode(${contentId}, ${ep.ep})">Excluir</button>
        </li>
    `).join('');
}

function handleAddEpisode(event, contentId) {
    event.preventDefault();
    const content = findContentById(contentId);
    if (!content || content.tipo !== 'serie') return;

    const ep = parseInt(document.getElementById('episode-number').value);
    const title = document.getElementById('episode-title').value.trim();
    const video_id = document.getElementById('episode-video-id').value.trim();

    if (content.episodes.some(e => e.ep === ep)) {
        alert('Já existe um episódio com este número.');
        return;
    }

    content.episodes.push({ ep, title, video_id });
    content.episodes.sort((a, b) => a.ep - b.ep);
    
    loadAdminEpisodeList(contentId);
    document.getElementById('add-episode-form').reset();
    alert('Episódio adicionado com sucesso!');
    sendWebhook('ADMIN_EPISODIO_ADD', `Episódio E${ep} ("${title}") adicionado ao Conteúdo ID ${contentId}.`); 
}

function deleteEpisode(contentId, epNumber) {
    if (confirm(`Tem certeza que deseja excluir o Episódio ${epNumber}?`)) {
        const content = findContentById(contentId);
        if (!content || !content.episodes) return;

        content.episodes = content.episodes.filter(e => e.ep !== epNumber);
        alert('Episódio excluído com sucesso!');
        sendWebhook('ADMIN_EPISODIO_DEL', `Episódio E${epNumber} excluído do Conteúdo ID ${contentId}.`); 
        loadAdminEpisodeList(contentId);
    }
}


/* ========================================= */
/* 6. INICIALIZAÇÃO */
/* ========================================= */

document.addEventListener('DOMContentLoaded', () => {
    initAuth();
    
    if (currentPage === 'index.html') {
        loadContentCarousels();
    } else if (currentPage === 'admin.html') {
        initAdminPanel();
    }
});