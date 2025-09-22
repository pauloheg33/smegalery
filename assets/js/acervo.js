// Sistema de Gerenciamento do Acervo
class AcervoManager {
    constructor() {
        this.currentPage = 1;
        this.currentFilters = {};
        this.currentView = 'grid'; // grid ou list
        this.selectedFiles = new Set();
        
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // Busca
        const searchInput = document.getElementById('acervo-search');
        if (searchInput) {
            searchInput.addEventListener('input', 
                Utils.debounce((e) => this.search(e.target.value), 300)
            );
        }
        
        // Alternância de visualização
        const viewToggle = document.getElementById('view-toggle');
        if (viewToggle) {
            viewToggle.addEventListener('change', (e) => this.toggleView(e.target.value));
        }
        
        // Filtros rápidos
        const quickFilters = document.querySelectorAll('.quick-filter');
        quickFilters.forEach(filter => {
            filter.addEventListener('click', (e) => {
                e.preventDefault();
                this.applyQuickFilter(filter.dataset.filter, filter.dataset.value);
            });
        });
        
        // Seleção múltipla
        const selectAllBtn = document.getElementById('select-all');
        if (selectAllBtn) {
            selectAllBtn.addEventListener('click', () => this.toggleSelectAll());
        }
        
        // Ações em lote
        const batchDownloadBtn = document.getElementById('batch-download');
        if (batchDownloadBtn) {
            batchDownloadBtn.addEventListener('click', () => this.batchDownload());
        }
        
        // Filtro por autor
        const myFilesToggle = document.getElementById('my-files-toggle');
        if (myFilesToggle) {
            myFilesToggle.addEventListener('change', (e) => {
                this.currentFilters.myFiles = e.target.checked;
                this.loadAcervo();
            });
        }
    }
    
    async loadAcervo() {
        try {
            LoadingManager.show('Carregando acervo...');
            
            const files = await window.storageManager.searchFiles(this.currentFilters);
            this.renderAcervo(files);
            
            // Atualizar contadores
            this.updateCounters(files);
            
        } catch (error) {
            console.error('Erro ao carregar acervo:', error);
            NotificationManager.error('Erro ao carregar acervo');
        } finally {
            LoadingManager.hide();
        }
    }
    
    renderAcervo(files) {
        const container = document.getElementById('acervo-grid');
        const paginationContainer = document.getElementById('acervo-pagination');
        
        if (!container) return;
        
        // Aplicar paginação
        const startIndex = (this.currentPage - 1) * CONFIG.APP.ITEMS_PER_PAGE;
        const endIndex = startIndex + CONFIG.APP.ITEMS_PER_PAGE;
        const paginatedFiles = files.slice(startIndex, endIndex);
        const totalPages = Math.ceil(files.length / CONFIG.APP.ITEMS_PER_PAGE);
        
        // Renderizar arquivos
        if (paginatedFiles.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-images"></i>
                    <h3>Nenhum arquivo encontrado</h3>
                    <p>Tente ajustar os filtros ou faça um novo upload.</p>
                    <button class="btn btn-primary" onclick="window.app.showPage('upload')">
                        Enviar Arquivos
                    </button>
                </div>
            `;
        } else {
            container.innerHTML = paginatedFiles.map(file => 
                Components.createFileCard(file)
            ).join('');
            
            // Configurar lazy loading
            Utils.lazyLoadImages();
        }
        
        // Renderizar paginação
        if (paginationContainer && totalPages > 1) {
            paginationContainer.innerHTML = Components.createPagination(
                this.currentPage, 
                totalPages, 
                files.length
            );
        }
        
        // Atualizar classe da visualização
        container.className = `acervo-grid ${this.currentView}`;
    }
    
    search(query) {
        this.currentFilters.search = query.trim();
        this.currentPage = 1;
        this.loadAcervo();
    }
    
    applyFilters() {
        const filterForm = document.getElementById('filter-form');
        if (!filterForm) return;
        
        const formData = new FormData(filterForm);
        this.currentFilters = {};
        
        for (let [key, value] of formData.entries()) {
            if (value.trim()) {
                this.currentFilters[key] = value.trim();
            }
        }
        
        // Adicionar filtro de arquivos próprios se ativo
        const myFilesToggle = document.getElementById('my-files-toggle');
        if (myFilesToggle && myFilesToggle.checked) {
            this.currentFilters.myFiles = true;
        }
        
        this.currentPage = 1;
        this.loadAcervo();
    }
    
    clearFilters() {
        const filterForm = document.getElementById('filter-form');
        if (filterForm) {
            filterForm.reset();
        }
        
        const myFilesToggle = document.getElementById('my-files-toggle');
        if (myFilesToggle) {
            myFilesToggle.checked = false;
        }
        
        this.currentFilters = {};
        this.currentPage = 1;
        this.loadAcervo();
    }
    
    applyQuickFilter(filterType, value) {
        this.currentFilters[filterType] = value;
        this.currentPage = 1;
        this.loadAcervo();
        
        // Atualizar interface do filtro
        this.updateFilterUI();
    }
    
    updateFilterUI() {
        // Atualizar badges de filtros ativos
        const filterBadges = document.getElementById('active-filters');
        if (!filterBadges) return;
        
        const badges = [];
        
        Object.entries(this.currentFilters).forEach(([key, value]) => {
            if (value && key !== 'search') {
                let label = key;
                
                switch (key) {
                    case 'escola': label = 'Escola'; break;
                    case 'evento': label = 'Evento'; break;
                    case 'tipo': label = 'Tipo'; break;
                    case 'serie': label = 'Série'; break;
                    case 'componente': label = 'Componente'; break;
                    case 'myFiles': label = 'Meus arquivos'; value = 'Sim'; break;
                }
                
                badges.push(`
                    <span class="filter-badge">
                        ${label}: ${value}
                        <button onclick="acervoManager.removeFilter('${key}')" class="remove-filter">
                            <i class="fas fa-times"></i>
                        </button>
                    </span>
                `);
            }
        });
        
        filterBadges.innerHTML = badges.join('');
        filterBadges.style.display = badges.length > 0 ? 'block' : 'none';
    }
    
    removeFilter(filterKey) {
        delete this.currentFilters[filterKey];
        
        // Limpar campo do formulário
        const input = document.querySelector(`[name="${filterKey}"]`);
        if (input) {
            input.value = '';
            if (input.type === 'checkbox') {
                input.checked = false;
            }
        }
        
        this.currentPage = 1;
        this.loadAcervo();
        this.updateFilterUI();
    }
    
    toggleView(view) {
        this.currentView = view;
        const container = document.getElementById('acervo-grid');
        if (container) {
            container.className = `acervo-grid ${view}`;
        }
    }
    
    toggleSelectAll() {
        const checkboxes = document.querySelectorAll('input[name="selectedFiles"]');
        const allSelected = Array.from(checkboxes).every(cb => cb.checked);
        
        checkboxes.forEach(checkbox => {
            checkbox.checked = !allSelected;
            if (!allSelected) {
                this.selectedFiles.add(checkbox.value);
            } else {
                this.selectedFiles.delete(checkbox.value);
            }
        });
        
        if (allSelected) {
            this.selectedFiles.clear();
        }
        
        this.updateSelectionUI();
    }
    
    updateSelectionUI() {
        const selectedCount = this.selectedFiles.size;
        const selectionInfo = document.getElementById('selection-info');
        const batchActions = document.getElementById('batch-actions');
        
        if (selectionInfo) {
            selectionInfo.textContent = selectedCount > 0 ? 
                `${selectedCount} arquivo(s) selecionado(s)` : '';
        }
        
        if (batchActions) {
            batchActions.style.display = selectedCount > 0 ? 'block' : 'none';
        }
    }
    
    async batchDownload() {
        if (this.selectedFiles.size === 0) {
            NotificationManager.warning('Selecione pelo menos um arquivo');
            return;
        }
        
        try {
            LoadingManager.show('Preparando download...');
            
            const fileIds = Array.from(this.selectedFiles);
            const downloadData = await window.storageManager.generateZipDownload(fileIds, {
                includeMetadata: true,
                structureByFolders: true
            });
            
            // Criar modal com links de download
            const modalContent = `
                <div class="download-list">
                    <h4>Arquivos Selecionados (${downloadData.files.length})</h4>
                    <p>Clique nos links abaixo para baixar cada arquivo:</p>
                    <div class="file-download-list">
                        ${downloadData.files.map(file => `
                            <div class="download-item">
                                <span class="file-name">${file.name}</span>
                                <a href="${file.downloadUrl}" target="_blank" class="btn btn-sm btn-primary">
                                    <i class="fas fa-download"></i> Baixar
                                </a>
                            </div>
                        `).join('')}
                    </div>
                    ${downloadData.metadata ? `
                        <div class="metadata-download">
                            <h5>Metadados (CSV)</h5>
                            <button onclick="Utils.downloadFile('data:text/csv;charset=utf-8,' + encodeURIComponent('${downloadData.metadata}'), 'metadados.csv')" class="btn btn-secondary">
                                <i class="fas fa-table"></i> Baixar CSV
                            </button>
                        </div>
                    ` : ''}
                </div>
            `;
            
            showModal('Download de Arquivos', modalContent, { maxWidth: '600px' });
            
        } catch (error) {
            console.error('Erro no download em lote:', error);
            NotificationManager.error('Erro ao preparar download');
        } finally {
            LoadingManager.hide();
        }
    }
    
    goToPage(page) {
        this.currentPage = page;
        this.loadAcervo();
        
        // Scroll para o topo
        Utils.scrollToElement('page-acervo', 100);
    }
    
    updateCounters(files) {
        const totalFiles = files.length;
        const photos = files.filter(f => f.type.startsWith('image/')).length;
        const videos = files.filter(f => f.type.startsWith('video/')).length;
        
        // Atualizar contadores na interface
        const counters = {
            'total-files-count': totalFiles,
            'photos-count': photos,
            'videos-count': videos
        };
        
        Object.entries(counters).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
            }
        });
    }
    
    // Carregar eventos para o filtro
    async loadEventOptions() {
        try {
            const events = Utils.storage.get(CONFIG.STORAGE_KEYS.CACHE + '_events', []);
            const eventSelect = document.getElementById('filter-evento');
            
            if (eventSelect) {
                // Manter opção atual se existir
                const currentValue = eventSelect.value;
                
                eventSelect.innerHTML = '<option value="">Todos os eventos</option>';
                
                events.forEach(event => {
                    const option = document.createElement('option');
                    option.value = event.name;
                    option.textContent = event.name;
                    if (event.name === currentValue) {
                        option.selected = true;
                    }
                    eventSelect.appendChild(option);
                });
            }
        } catch (error) {
            console.error('Erro ao carregar eventos:', error);
        }
    }
    
    // Exportar dados
    async exportData(format = 'csv') {
        try {
            LoadingManager.show('Preparando exportação...');
            
            const files = await window.storageManager.searchFiles(this.currentFilters);
            
            if (format === 'csv') {
                const csv = Utils.arrayToCsv(files.map(file => ({
                    'Nome': file.name,
                    'Tipo': file.type,
                    'Tamanho': Utils.formatFileSize(file.size),
                    'Escola': file.metadata.escola || '',
                    'Evento': file.metadata.evento || '',
                    'Data do Evento': file.metadata.dataEvento || '',
                    'Série': file.metadata.serie || '',
                    'Turma': file.metadata.turma || '',
                    'Componente': file.metadata.componente || '',
                    'Programa': file.metadata.programa || '',
                    'Descrição': file.metadata.descricao || '',
                    'Tags': file.metadata.tags?.join('; ') || '',
                    'Autor': file.uploadedBy,
                    'Data de Upload': Utils.formatDate(file.uploadedAt),
                    'URL': file.url
                })));
                
                const filename = `acervo_${new Date().toISOString().split('T')[0]}.csv`;
                Utils.downloadFile(`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`, filename);
                
                NotificationManager.success('Dados exportados com sucesso!');
            }
            
        } catch (error) {
            console.error('Erro na exportação:', error);
            NotificationManager.error('Erro ao exportar dados');
        } finally {
            LoadingManager.hide();
        }
    }
}

// Inicializar quando necessário
document.addEventListener('DOMContentLoaded', () => {
    window.acervoManager = new AcervoManager();
});