// Componentes Reutilizáveis do Sistema
const Components = {
    
    // Card de arquivo para o acervo
    createFileCard(fileData) {
        const isVideo = fileData.type.startsWith('video/');
        const currentUser = window.authManager.getCurrentUser();
        const canEdit = fileData.uploadedBy === currentUser.id;
        
        return `
            <div class="file-card" data-file-id="${fileData.id}">
                <div class="file-thumbnail">
                    ${fileData.thumbnailUrl ? 
                        `<img src="${fileData.thumbnailUrl}" alt="${fileData.name}" loading="lazy">` :
                        `<div class="file-icon">
                            <i class="fas fa-${isVideo ? 'video' : 'image'}"></i>
                        </div>`
                    }
                    ${isVideo ? '<div class="video-overlay"><i class="fas fa-play"></i></div>' : ''}
                </div>
                <div class="file-info">
                    <h4 class="file-title" title="${fileData.name}">${Utils.truncateText(fileData.name, 30)}</h4>
                    <p class="file-meta">
                        <span class="file-size">${Utils.formatFileSize(fileData.size || 0)}</span>
                        <span class="file-date">${Utils.formatDate(fileData.uploadedAt, 'relative')}</span>
                    </p>
                    <div class="file-tags">
                        ${fileData.metadata.escola ? `<span class="tag tag-escola">${fileData.metadata.escola}</span>` : ''}
                        ${fileData.metadata.evento ? `<span class="tag tag-evento">${fileData.metadata.evento}</span>` : ''}
                    </div>
                </div>
                <div class="file-actions">
                    <button class="btn-icon" onclick="Components.viewFile('${fileData.id}')" title="Visualizar">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-icon" onclick="Components.downloadFile('${fileData.id}')" title="Baixar">
                        <i class="fas fa-download"></i>
                    </button>
                    <button class="btn-icon" onclick="Components.copyLink('${fileData.url}')" title="Copiar Link">
                        <i class="fas fa-link"></i>
                    </button>
                    ${canEdit ? `
                        <button class="btn-icon" onclick="Components.editFile('${fileData.id}')" title="Editar">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-icon btn-danger" onclick="Components.deleteFile('${fileData.id}')" title="Excluir">
                            <i class="fas fa-trash"></i>
                        </button>
                    ` : ''}
                </div>
                <div class="file-selection">
                    <label class="checkbox-label">
                        <input type="checkbox" name="selectedFiles" value="${fileData.id}">
                        <span class="checkmark"></span>
                    </label>
                </div>
            </div>
        `;
    },
    
    // Card de evento
    createEventCard(eventData) {
        const fileCount = this.getEventFileCount(eventData.id);
        
        return `
            <div class="event-card" data-event-id="${eventData.id}">
                <div class="event-header">
                    <div class="event-date">
                        <span class="day">${Utils.formatDate(eventData.dateStart, 'dd')}</span>
                        <span class="month">${Utils.formatDate(eventData.dateStart, 'mm')}</span>
                    </div>
                    <div class="event-info">
                        <h3 class="event-title">${eventData.name}</h3>
                        <p class="event-meta">
                            <i class="fas fa-school"></i>
                            ${eventData.escola || 'Múltiplas escolas'}
                        </p>
                        ${eventData.location ? `
                            <p class="event-location">
                                <i class="fas fa-map-marker-alt"></i>
                                ${eventData.location}
                            </p>
                        ` : ''}
                    </div>
                </div>
                <div class="event-content">
                    ${eventData.description ? `
                        <p class="event-description">${Utils.truncateText(eventData.description, 100)}</p>
                    ` : ''}
                    <div class="event-stats">
                        <span class="stat">
                            <i class="fas fa-images"></i>
                            ${fileCount} arquivo${fileCount !== 1 ? 's' : ''}
                        </span>
                        <span class="stat">
                            <i class="fas fa-calendar"></i>
                            ${Utils.formatDate(eventData.dateStart)}
                        </span>
                    </div>
                </div>
                <div class="event-actions">
                    <button class="btn btn-sm btn-primary" onclick="Components.viewEvent('${eventData.id}')">
                        Ver Arquivos
                    </button>
                    <button class="btn btn-sm btn-secondary" onclick="Components.downloadEventFiles('${eventData.id}')">
                        Baixar Tudo
                    </button>
                </div>
            </div>
        `;
    },
    
    // Card de escola
    createSchoolCard(schoolData) {
        const fileCount = this.getSchoolFileCount(schoolData.nome);
        const eventCount = this.getSchoolEventCount(schoolData.nome);
        
        return `
            <div class="school-card" data-school-id="${schoolData.id}">
                <div class="school-header">
                    <div class="school-icon">
                        <i class="fas fa-school"></i>
                    </div>
                    <div class="school-info">
                        <h3 class="school-name">${schoolData.nome}</h3>
                        ${schoolData.inep ? `<p class="school-inep">INEP: ${schoolData.inep}</p>` : ''}
                        ${schoolData.bairro ? `<p class="school-address">${schoolData.bairro}</p>` : ''}
                    </div>
                </div>
                <div class="school-stats">
                    <div class="stat">
                        <span class="stat-number">${fileCount}</span>
                        <span class="stat-label">Arquivos</span>
                    </div>
                    <div class="stat">
                        <span class="stat-number">${eventCount}</span>
                        <span class="stat-label">Eventos</span>
                    </div>
                </div>
                <div class="school-actions">
                    <button class="btn btn-sm btn-primary" onclick="Components.viewSchool('${schoolData.nome}')">
                        Ver Acervo
                    </button>
                </div>
            </div>
        `;
    },
    
    // Item de atividade recente
    createRecentItem(itemData) {
        const isVideo = itemData.type?.startsWith('video/');
        
        return `
            <div class="recent-item" data-item-id="${itemData.id}">
                <div class="recent-item-thumb">
                    ${itemData.thumbnailUrl ? 
                        `<img src="${itemData.thumbnailUrl}" alt="${itemData.name}">` :
                        `<i class="fas fa-${isVideo ? 'video' : 'image'}"></i>`
                    }
                </div>
                <div class="recent-item-info">
                    <h4>${Utils.truncateText(itemData.name || itemData.titulo, 40)}</h4>
                    <p>
                        ${itemData.metadata?.escola || ''} 
                        ${itemData.metadata?.evento ? `• ${itemData.metadata.evento}` : ''}
                        <br>
                        <small>${Utils.formatDate(itemData.uploadedAt || itemData.createdAt, 'relative')}</small>
                    </p>
                </div>
            </div>
        `;
    },
    
    // Filtro de busca avançada
    createAdvancedFilters() {
        return `
            <div class="advanced-filters">
                <div class="filter-group">
                    <label for="filter-escola">Escola</label>
                    <select id="filter-escola" name="escola">
                        <option value="">Todas as escolas</option>
                        ${CONFIG.DEFAULTS.ESCOLAS.map(escola => 
                            `<option value="${escola.nome}">${escola.nome}</option>`
                        ).join('')}
                    </select>
                </div>
                
                <div class="filter-group">
                    <label for="filter-evento">Evento</label>
                    <select id="filter-evento" name="evento">
                        <option value="">Todos os eventos</option>
                    </select>
                </div>
                
                <div class="filter-group">
                    <label for="filter-tipo">Tipo</label>
                    <select id="filter-tipo" name="tipo">
                        <option value="">Todos os tipos</option>
                        <option value="image/">Fotos</option>
                        <option value="video/">Vídeos</option>
                    </select>
                </div>
                
                <div class="filter-group">
                    <label for="filter-serie">Série</label>
                    <select id="filter-serie" name="serie">
                        <option value="">Todas as séries</option>
                        ${CONFIG.DEFAULTS.SERIES.map(serie => 
                            `<option value="${serie.value}">${serie.label}</option>`
                        ).join('')}
                    </select>
                </div>
                
                <div class="filter-group">
                    <label for="filter-componente">Componente</label>
                    <select id="filter-componente" name="componente">
                        <option value="">Todos os componentes</option>
                        ${CONFIG.DEFAULTS.COMPONENTES.map(comp => 
                            `<option value="${comp.value}">${comp.label}</option>`
                        ).join('')}
                    </select>
                </div>
                
                <div class="filter-group">
                    <label for="filter-data-inicio">Data Início</label>
                    <input type="date" id="filter-data-inicio" name="dataInicio">
                </div>
                
                <div class="filter-group">
                    <label for="filter-data-fim">Data Fim</label>
                    <input type="date" id="filter-data-fim" name="dataFim">
                </div>
                
                <div class="filter-actions">
                    <button type="button" class="btn btn-primary" onclick="Components.applyFilters()">
                        Aplicar Filtros
                    </button>
                    <button type="button" class="btn btn-secondary" onclick="Components.clearFilters()">
                        Limpar
                    </button>
                </div>
            </div>
        `;
    },
    
    // Paginação
    createPagination(currentPage, totalPages, totalItems) {
        if (totalPages <= 1) return '';
        
        let pagination = `
            <div class="pagination">
                <span class="pagination-info">
                    Mostrando ${Math.min(currentPage * CONFIG.APP.ITEMS_PER_PAGE, totalItems)} de ${totalItems} itens
                </span>
                <div class="pagination-controls">
        `;
        
        // Botão anterior
        if (currentPage > 1) {
            pagination += `
                <button class="btn-pagination" onclick="Components.goToPage(${currentPage - 1})">
                    <i class="fas fa-chevron-left"></i>
                </button>
            `;
        }
        
        // Páginas
        const startPage = Math.max(1, currentPage - 2);
        const endPage = Math.min(totalPages, currentPage + 2);
        
        if (startPage > 1) {
            pagination += `<button class="btn-pagination" onclick="Components.goToPage(1)">1</button>`;
            if (startPage > 2) {
                pagination += `<span class="pagination-ellipsis">...</span>`;
            }
        }
        
        for (let i = startPage; i <= endPage; i++) {
            pagination += `
                <button class="btn-pagination ${i === currentPage ? 'active' : ''}" 
                        onclick="Components.goToPage(${i})">
                    ${i}
                </button>
            `;
        }
        
        if (endPage < totalPages) {
            if (endPage < totalPages - 1) {
                pagination += `<span class="pagination-ellipsis">...</span>`;
            }
            pagination += `<button class="btn-pagination" onclick="Components.goToPage(${totalPages})">${totalPages}</button>`;
        }
        
        // Botão próximo
        if (currentPage < totalPages) {
            pagination += `
                <button class="btn-pagination" onclick="Components.goToPage(${currentPage + 1})">
                    <i class="fas fa-chevron-right"></i>
                </button>
            `;
        }
        
        pagination += `
                </div>
            </div>
        `;
        
        return pagination;
    },
    
    // Métodos de ação
    async viewFile(fileId) {
        try {
            const files = window.storageManager.getStoredFiles();
            const file = files.find(f => f.id === fileId);
            
            if (!file) {
                NotificationManager.error('Arquivo não encontrado');
                return;
            }
            
            // Criar modal de visualização
            const isVideo = file.type.startsWith('video/');
            const modalContent = `
                <div class="file-viewer">
                    ${isVideo ? 
                        `<video controls style="max-width: 100%; max-height: 70vh;">
                            <source src="${file.url}" type="${file.type}">
                            Seu navegador não suporta vídeos.
                        </video>` :
                        `<img src="${file.url}" alt="${file.name}" style="max-width: 100%; max-height: 70vh; object-fit: contain;">`
                    }
                    <div class="file-details">
                        <h4>${file.name}</h4>
                        <div class="detail-grid">
                            <div><strong>Escola:</strong> ${file.metadata.escola || 'N/A'}</div>
                            <div><strong>Evento:</strong> ${file.metadata.evento || 'N/A'}</div>
                            <div><strong>Data:</strong> ${Utils.formatDate(file.metadata.dataEvento)}</div>
                            <div><strong>Tamanho:</strong> ${Utils.formatFileSize(file.size)}</div>
                            ${file.metadata.serie ? `<div><strong>Série:</strong> ${file.metadata.serie}</div>` : ''}
                            ${file.metadata.componente ? `<div><strong>Componente:</strong> ${file.metadata.componente}</div>` : ''}
                            ${file.metadata.descricao ? `<div><strong>Descrição:</strong> ${file.metadata.descricao}</div>` : ''}
                        </div>
                        ${file.metadata.tags && file.metadata.tags.length > 0 ? `
                            <div class="tags">
                                <strong>Tags:</strong>
                                ${file.metadata.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;
            
            showModal(file.name, modalContent, { maxWidth: '90vw', maxHeight: '90vh' });
            
        } catch (error) {
            console.error('Erro ao visualizar arquivo:', error);
            NotificationManager.error('Erro ao abrir arquivo');
        }
    },
    
    async downloadFile(fileId) {
        try {
            const files = window.storageManager.getStoredFiles();
            const file = files.find(f => f.id === fileId);
            
            if (!file) {
                NotificationManager.error('Arquivo não encontrado');
                return;
            }
            
            // Abrir em nova aba para download
            const downloadUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;
            window.open(downloadUrl, '_blank');
            
            NotificationManager.success('Download iniciado');
            
        } catch (error) {
            console.error('Erro no download:', error);
            NotificationManager.error('Erro ao baixar arquivo');
        }
    },
    
    async copyLink(url) {
        try {
            const success = await Utils.copyToClipboard(url);
            if (success) {
                NotificationManager.success('Link copiado!');
            } else {
                NotificationManager.error('Erro ao copiar link');
            }
        } catch (error) {
            console.error('Erro ao copiar link:', error);
            NotificationManager.error('Erro ao copiar link');
        }
    },
    
    async editFile(fileId) {
        // Implementar edição de metadados
        NotificationManager.info('Funcionalidade de edição em desenvolvimento');
    },
    
    async deleteFile(fileId) {
        const confirmed = confirm('Tem certeza que deseja excluir este arquivo?');
        
        if (confirmed) {
            try {
                LoadingManager.show('Excluindo arquivo...');
                
                const userId = window.authManager.getCurrentUser().id;
                await window.storageManager.deleteFile(fileId, userId);
                
                // Remover da interface
                const fileCard = document.querySelector(`[data-file-id="${fileId}"]`);
                if (fileCard) {
                    fileCard.remove();
                }
                
                NotificationManager.success('Arquivo excluído com sucesso');
                
                // Atualizar estatísticas
                if (window.app) {
                    window.app.loadDashboardStats();
                }
                
            } catch (error) {
                console.error('Erro ao excluir arquivo:', error);
                NotificationManager.error(error.message || 'Erro ao excluir arquivo');
            } finally {
                LoadingManager.hide();
            }
        }
    },
    
    // Métodos auxiliares
    getEventFileCount(eventId) {
        const files = window.storageManager?.getStoredFiles() || [];
        return files.filter(file => file.metadata.evento === eventId).length;
    },
    
    getSchoolFileCount(schoolName) {
        const files = window.storageManager?.getStoredFiles() || [];
        return files.filter(file => file.metadata.escola === schoolName).length;
    },
    
    getSchoolEventCount(schoolName) {
        const events = Utils.storage.get(CONFIG.STORAGE_KEYS.CACHE + '_events', []);
        return events.filter(event => event.escola === schoolName).length;
    },
    
    // Navegação
    viewEvent(eventId) {
        window.app.showPage('acervo');
        // Aplicar filtro por evento
        setTimeout(() => {
            const eventFilter = document.getElementById('filter-evento');
            if (eventFilter) {
                eventFilter.value = eventId;
                this.applyFilters();
            }
        }, 100);
    },
    
    viewSchool(schoolName) {
        window.app.showPage('acervo');
        // Aplicar filtro por escola
        setTimeout(() => {
            const schoolFilter = document.getElementById('filter-escola');
            if (schoolFilter) {
                schoolFilter.value = schoolName;
                this.applyFilters();
            }
        }, 100);
    },
    
    // Filtros
    applyFilters() {
        if (window.acervoManager) {
            window.acervoManager.applyFilters();
        }
    },
    
    clearFilters() {
        if (window.acervoManager) {
            window.acervoManager.clearFilters();
        }
    },
    
    goToPage(page) {
        if (window.acervoManager) {
            window.acervoManager.goToPage(page);
        }
    }
};

// Exportar componentes para uso global
window.Components = Components;