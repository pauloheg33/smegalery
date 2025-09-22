// Aplicação Principal - Controle de Navegação e Estados
class App {
    constructor() {
        this.currentPage = 'inicio';
        this.pageHistory = ['inicio'];
        
        this.init();
    }
    
    init() {
        this.setupNavigation();
        this.setupGlobalEventListeners();
        this.handleInitialLoad();
    }
    
    setupNavigation() {
        // Navigation menu
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = item.getAttribute('data-page');
                if (page) {
                    this.showPage(page);
                }
            });
        });
        
        // Action cards on dashboard
        const actionCards = document.querySelectorAll('.action-card');
        actionCards.forEach(card => {
            card.addEventListener('click', () => {
                const action = card.getAttribute('data-action');
                this.handleActionCard(action);
            });
        });
        
        // User dropdown navigation
        const userDropdownLinks = document.querySelectorAll('.user-dropdown a[data-page]');
        userDropdownLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.getAttribute('data-page');
                this.showPage(page);
            });
        });
    }
    
    setupGlobalEventListeners() {
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case 'u':
                        e.preventDefault();
                        this.showPage('upload');
                        break;
                    case 'h':
                        e.preventDefault();
                        this.showPage('inicio');
                        break;
                    case 'a':
                        e.preventDefault();
                        this.showPage('acervo');
                        break;
                }
            }
            
            if (e.key === 'Escape') {
                closeModal();
            }
        });
        
        // Handle browser back/forward
        window.addEventListener('popstate', (e) => {
            const page = e.state?.page || 'inicio';
            this.showPage(page, false);
        });
        
        // Online/offline status
        window.addEventListener('online', () => {
            NotificationManager.success('Conexão restaurada');
        });
        
        window.addEventListener('offline', () => {
            NotificationManager.warning('Sem conexão com a internet');
        });
    }
    
    handleInitialLoad() {
        // Check URL hash for initial page
        const hash = window.location.hash.substring(1);
        const initialPage = hash || 'inicio';
        
        // Wait for authentication
        const checkAuth = () => {
            if (window.authManager && window.authManager.isUserAuthenticated()) {
                this.showPage(initialPage, false);
                this.loadDashboardStats();
            } else {
                setTimeout(checkAuth, 100);
            }
        };
        
        checkAuth();
    }
    
    showPage(pageName, addToHistory = true) {
        if (!window.authManager || !window.authManager.isUserAuthenticated()) {
            console.warn('Tentativa de navegar sem autenticação');
            return;
        }
        
        // Hide all pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        
        // Show target page
        const targetPage = document.getElementById(`page-${pageName}`);
        if (targetPage) {
            targetPage.classList.add('active');
            this.currentPage = pageName;
            
            // Update navigation
            this.updateNavigation(pageName);
            
            // Update URL
            if (addToHistory) {
                window.history.pushState({ page: pageName }, '', `#${pageName}`);
            }
            
            // Load page-specific data
            this.loadPageData(pageName);
            
            // Update page history
            if (addToHistory) {
                this.pageHistory.push(pageName);
                if (this.pageHistory.length > 10) {
                    this.pageHistory.shift(); // Keep only last 10 pages
                }
            }
            
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
            // Page-specific initialization
            this.initializePage(pageName);
            
        } else {
            console.error(`Página não encontrada: ${pageName}`);
            NotificationManager.error('Página não encontrada');
        }
    }
    
    updateNavigation(currentPage) {
        // Update nav items
        document.querySelectorAll('.nav-item').forEach(item => {
            const itemPage = item.getAttribute('data-page');
            if (itemPage === currentPage) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
        
        // Update page title
        document.title = this.getPageTitle(currentPage);
    }
    
    getPageTitle(pageName) {
        const titles = {
            inicio: 'Início - Acervo SEDUC',
            upload: 'Upload - Acervo SEDUC',
            acervo: 'Acervo - Acervo SEDUC',
            eventos: 'Eventos - Acervo SEDUC',
            escolas: 'Escolas - Acervo SEDUC',
            downloads: 'Downloads - Acervo SEDUC',
            relatorios: 'Relatórios - Acervo SEDUC',
            configuracoes: 'Configurações - Acervo SEDUC',
            politicas: 'Políticas - Acervo SEDUC'
        };
        
        return titles[pageName] || 'Acervo SEDUC Ararendá';
    }
    
    async loadPageData(pageName) {
        try {
            switch (pageName) {
                case 'inicio':
                    await this.loadDashboardData();
                    break;
                case 'acervo':
                    if (window.acervoManager) {
                        await window.acervoManager.loadEventOptions();
                        await window.acervoManager.loadAcervo();
                    }
                    break;
                case 'eventos':
                    if (window.eventosManager) {
                        await window.eventosManager.loadEventos();
                    }
                    break;
                case 'escolas':
                    await this.loadEscolasData();
                    break;
                case 'downloads':
                    await this.loadDownloadsData();
                    break;
                case 'relatorios':
                    await this.loadRelatoriosData();
                    break;
            }
        } catch (error) {
            console.error(`Erro ao carregar dados da página ${pageName}:`, error);
        }
    }
    
    initializePage(pageName) {
        switch (pageName) {
            case 'upload':
                if (window.uploadManager) {
                    window.uploadManager.resetUpload();
                }
                break;
        }
    }
    
    handleActionCard(action) {
        switch (action) {
            case 'upload':
                this.showPage('upload');
                break;
            case 'acervo':
                this.showPage('acervo');
                break;
            case 'criar-evento':
                if (window.eventosManager) {
                    window.eventosManager.showNewEventModal();
                }
                break;
        }
    }
    
    async loadDashboardData() {
        try {
            await this.loadDashboardStats();
            await this.loadRecentUploads();
            await this.loadRecentAcervo();
        } catch (error) {
            console.error('Erro ao carregar dados do dashboard:', error);
        }
    }
    
    async loadDashboardStats() {
        try {
            if (!window.storageManager || !window.storageManager.isInitialized) {
                return;
            }
            
            const stats = window.storageManager.getStorageStats();
            const events = Utils.storage.get(CONFIG.STORAGE_KEYS.CACHE + '_events', []);
            const schools = CONFIG.DEFAULTS.ESCOLAS.length;
            
            // Update stats cards
            const statsElements = {
                'total-files': stats.totalFiles,
                'total-events': events.length,
                'total-schools': schools,
                'storage-used': Utils.formatFileSize(stats.totalSize)
            };
            
            Object.entries(statsElements).forEach(([id, value]) => {
                const element = document.getElementById(id);
                if (element) {
                    element.textContent = value;
                }
            });
            
        } catch (error) {
            console.error('Erro ao carregar estatísticas:', error);
        }
    }
    
    async loadRecentUploads() {
        try {
            const recentUploadsContainer = document.getElementById('recent-uploads');
            if (!recentUploadsContainer) return;
            
            // Dados demo para demonstração
            const demoUploads = [
                {
                    id: 'demo1',
                    name: 'festa_junina_2024.jpg',
                    type: 'image/jpeg',
                    metadata: { escola: 'EEF José de Alencar', evento: 'Festa Junina' },
                    uploadedAt: '2024-06-20T10:30:00Z',
                    size: 2048000
                },
                {
                    id: 'demo2', 
                    name: 'feira_ciencias.mp4',
                    type: 'video/mp4',
                    metadata: { escola: 'EEF Maria José da Silva', evento: 'Feira de Ciências' },
                    uploadedAt: '2024-08-15T14:20:00Z',
                    size: 15728640
                }
            ];
            
            let userFiles = demoUploads;
            
            // Tentar carregar dados reais se disponível
            if (window.storageManager && window.storageManager.isInitialized) {
                try {
                    const currentUser = window.authManager.getCurrentUser();
                    const allFiles = window.storageManager.getStoredFiles();
                    
                    const realFiles = allFiles
                        .filter(file => file.uploadedBy === currentUser.id)
                        .sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt))
                        .slice(0, 5);
                        
                    if (realFiles.length > 0) {
                        userFiles = realFiles;
                    }
                } catch (e) {
                    console.log('Usando dados demo');
                }
            }
            
            if (userFiles.length === 0) {
                recentUploadsContainer.innerHTML = `
                    <div class="empty-message">
                        <p>Nenhum upload recente</p>
                        <button class="btn btn-sm btn-primary" onclick="app.showPage('upload')">
                            Fazer Upload
                        </button>
                    </div>
                `;
            } else {
                // Renderizar items recentes
                recentUploadsContainer.innerHTML = userFiles.map(file => `
                    <div class="recent-item">
                        <div class="recent-icon">
                            <i class="fas fa-${file.type && file.type.startsWith('video/') ? 'video' : 'image'}"></i>
                        </div>
                        <div class="recent-info">
                            <h4>${file.name}</h4>
                            <p>${file.metadata?.escola || 'Escola não definida'} • ${file.metadata?.evento || 'Evento'}</p>
                            <small>Enviado recentemente</small>
                        </div>
                    </div>
                `).join('');
            }
            
        } catch (error) {
            console.error('Erro ao carregar uploads recentes:', error);
        }
    }
    
    async loadRecentAcervo() {
        try {
            const recentAcervoContainer = document.getElementById('recent-acervo');
            if (!recentAcervoContainer) return;
            
            // Dados demo do acervo geral
            const demoAcervo = [
                {
                    id: 'acervo1',
                    name: 'desfile_civico_2024.jpg', 
                    type: 'image/jpeg',
                    metadata: { escola: 'EEF Presidente Vargas', evento: 'Desfile Cívico' },
                    uploadedAt: '2024-09-07T16:45:00Z',
                    uploadedBy: 'user123'
                },
                {
                    id: 'acervo2',
                    name: 'olimpiadas_escolares.mp4',
                    type: 'video/mp4', 
                    metadata: { escola: 'EEF Dom Bosco', evento: 'Olimpíadas Escolares' },
                    uploadedAt: '2024-08-30T11:20:00Z',
                    uploadedBy: 'user456'
                }
            ];
            
            let recentFiles = demoAcervo;
            
            // Tentar carregar dados reais se disponível
            if (window.storageManager && window.storageManager.isInitialized) {
                try {
                    const allFiles = window.storageManager.getStoredFiles();
                    const realRecentFiles = allFiles
                        .sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt))
                        .slice(0, 5);
                        
                    if (realRecentFiles.length > 0) {
                        recentFiles = realRecentFiles;
                    }
                } catch (e) {
                    console.log('Usando dados demo do acervo');
                }
            }
            
            if (recentFiles.length === 0) {
                recentAcervoContainer.innerHTML = `
                    <div class="empty-message">
                        <p>Nenhuma atividade recente</p>
                    </div>
                `;
            } else {
                recentAcervoContainer.innerHTML = recentFiles.map(file => `
                    <div class="recent-item">
                        <div class="recent-icon">
                            <i class="fas fa-${file.type && file.type.startsWith('video/') ? 'video' : 'image'}"></i>
                        </div>
                        <div class="recent-info">
                            <h4>${file.name}</h4>
                            <p>${file.metadata?.escola || 'Escola'} • ${file.metadata?.evento || 'Evento'}</p>
                            <small>Adicionado recentemente</small>
                        </div>
                    </div>
                `).join('');
            }
            
        } catch (error) {
            console.error('Erro ao carregar atividade do acervo:', error);
        }
    }
    
    async loadEscolasData() {
        try {
            const escolasContainer = document.getElementById('escolas-grid');
            if (!escolasContainer) return;
            
            const schools = CONFIG.DEFAULTS.ESCOLAS;
            
            escolasContainer.innerHTML = schools
                .map(school => Components.createSchoolCard(school))
                .join('');
            
        } catch (error) {
            console.error('Erro ao carregar escolas:', error);
        }
    }
    
    async loadDownloadsData() {
        try {
            const downloadsContainer = document.getElementById('downloads-list');
            if (!downloadsContainer) return;
            
            // Placeholder - implementar histórico de downloads
            downloadsContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-download"></i>
                    <h3>Nenhum download recente</h3>
                    <p>Os downloads serão listados aqui após serem gerados.</p>
                </div>
            `;
            
        } catch (error) {
            console.error('Erro ao carregar downloads:', error);
        }
    }
    
    async loadRelatoriosData() {
        try {
            await this.generateReports();
        } catch (error) {
            console.error('Erro ao carregar relatórios:', error);
        }
    }
    
    async generateReports() {
        try {
            if (!window.storageManager || !window.storageManager.isInitialized) {
                return;
            }
            
            const allFiles = window.storageManager.getStoredFiles();
            const events = Utils.storage.get(CONFIG.STORAGE_KEYS.CACHE + '_events', []);
            
            // Relatório por escola
            const filesBySchool = this.groupFilesBySchool(allFiles);
            this.renderSchoolReport(filesBySchool);
            
            // Relatório por evento
            const filesByEvent = this.groupFilesByEvent(allFiles);
            this.renderEventReport(filesByEvent);
            
            // Relatório por usuário
            const filesByUser = this.groupFilesByUser(allFiles);
            this.renderUserReport(filesByUser);
            
            // Relatório de armazenamento
            this.renderStorageReport(allFiles);
            
        } catch (error) {
            console.error('Erro ao gerar relatórios:', error);
        }
    }
    
    groupFilesBySchool(files) {
        const groups = {};
        
        files.forEach(file => {
            const school = file.metadata.escola || 'Sem escola';
            if (!groups[school]) {
                groups[school] = [];
            }
            groups[school].push(file);
        });
        
        return groups;
    }
    
    groupFilesByEvent(files) {
        const groups = {};
        
        files.forEach(file => {
            const event = file.metadata.evento || 'Sem evento';
            if (!groups[event]) {
                groups[event] = [];
            }
            groups[event].push(file);
        });
        
        return groups;
    }
    
    groupFilesByUser(files) {
        const groups = {};
        
        files.forEach(file => {
            const user = file.uploadedBy || 'Desconhecido';
            if (!groups[user]) {
                groups[user] = [];
            }
            groups[user].push(file);
        });
        
        return groups;
    }
    
    renderSchoolReport(filesBySchool) {
        const container = document.getElementById('school-report');
        if (!container) return;
        
        const reportData = Object.entries(filesBySchool)
            .map(([school, files]) => ({
                school,
                count: files.length,
                size: files.reduce((total, file) => total + (file.size || 0), 0),
                photos: files.filter(f => f.type.startsWith('image/')).length,
                videos: files.filter(f => f.type.startsWith('video/')).length
            }))
            .sort((a, b) => b.count - a.count);
        
        container.innerHTML = `
            <table class="report-table">
                <thead>
                    <tr>
                        <th>Escola</th>
                        <th>Total de Arquivos</th>
                        <th>Fotos</th>
                        <th>Vídeos</th>
                        <th>Tamanho Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${reportData.map(data => `
                        <tr>
                            <td>${data.school}</td>
                            <td>${data.count}</td>
                            <td>${data.photos}</td>
                            <td>${data.videos}</td>
                            <td>${Utils.formatFileSize(data.size)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }
    
    renderEventReport(filesByEvent) {
        const container = document.getElementById('event-report');
        if (!container) return;
        
        const reportData = Object.entries(filesByEvent)
            .map(([event, files]) => ({
                event,
                count: files.length,
                size: files.reduce((total, file) => total + (file.size || 0), 0)
            }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10); // Top 10
        
        container.innerHTML = `
            <table class="report-table">
                <thead>
                    <tr>
                        <th>Evento</th>
                        <th>Arquivos</th>
                        <th>Tamanho Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${reportData.map(data => `
                        <tr>
                            <td>${data.event}</td>
                            <td>${data.count}</td>
                            <td>${Utils.formatFileSize(data.size)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }
    
    renderUserReport(filesByUser) {
        const container = document.getElementById('user-report');
        if (!container) return;
        
        const reportData = Object.entries(filesByUser)
            .map(([user, files]) => ({
                user,
                count: files.length,
                size: files.reduce((total, file) => total + (file.size || 0), 0)
            }))
            .sort((a, b) => b.count - a.count);
        
        container.innerHTML = `
            <table class="report-table">
                <thead>
                    <tr>
                        <th>Usuário</th>
                        <th>Arquivos Enviados</th>
                        <th>Tamanho Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${reportData.map(data => `
                        <tr>
                            <td>${data.user}</td>
                            <td>${data.count}</td>
                            <td>${Utils.formatFileSize(data.size)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }
    
    renderStorageReport(files) {
        const container = document.getElementById('storage-report');
        if (!container) return;
        
        const totalSize = files.reduce((total, file) => total + (file.size || 0), 0);
        const photoSize = files
            .filter(f => f.type.startsWith('image/'))
            .reduce((total, file) => total + (file.size || 0), 0);
        const videoSize = files
            .filter(f => f.type.startsWith('video/'))
            .reduce((total, file) => total + (file.size || 0), 0);
        
        const photoPercentage = totalSize > 0 ? (photoSize / totalSize * 100).toFixed(1) : 0;
        const videoPercentage = totalSize > 0 ? (videoSize / totalSize * 100).toFixed(1) : 0;
        
        container.innerHTML = `
            <div class="storage-summary">
                <div class="storage-item">
                    <div class="storage-label">Total Utilizado</div>
                    <div class="storage-value">${Utils.formatFileSize(totalSize)}</div>
                </div>
                <div class="storage-item">
                    <div class="storage-label">Fotos (${photoPercentage}%)</div>
                    <div class="storage-value">${Utils.formatFileSize(photoSize)}</div>
                    <div class="storage-bar">
                        <div class="storage-fill" style="width: ${photoPercentage}%; background: #3498db;"></div>
                    </div>
                </div>
                <div class="storage-item">
                    <div class="storage-label">Vídeos (${videoPercentage}%)</div>
                    <div class="storage-value">${Utils.formatFileSize(videoSize)}</div>
                    <div class="storage-bar">
                        <div class="storage-fill" style="width: ${videoPercentage}%; background: #e74c3c;"></div>
                    </div>
                </div>
            </div>
        `;
    }
    
    // Métodos de utilidade
    goBack() {
        if (this.pageHistory.length > 1) {
            this.pageHistory.pop(); // Remove current page
            const previousPage = this.pageHistory[this.pageHistory.length - 1];
            this.showPage(previousPage);
        }
    }
    
    refreshCurrentPage() {
        this.loadPageData(this.currentPage);
    }
    
    exportCurrentPageData() {
        switch (this.currentPage) {
            case 'acervo':
                if (window.acervoManager) {
                    window.acervoManager.exportData('csv');
                }
                break;
            case 'relatorios':
                this.exportReports();
                break;
            default:
                NotificationManager.info('Exportação não disponível para esta página');
        }
    }
    
    exportReports() {
        // Implementar exportação de relatórios
        NotificationManager.info('Exportação de relatórios em desenvolvimento');
    }
}

// Inicializar aplicação
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
    
    // Debug helper (remover em produção)
    if (CONFIG.isDevelopment()) {
        window.debug = {
            app: window.app,
            auth: window.authManager,
            storage: window.storageManager,
            upload: window.uploadManager,
            acervo: window.acervoManager,
            eventos: window.eventosManager
        };
        
        console.log('Debug objects available:', window.debug);
    }
});