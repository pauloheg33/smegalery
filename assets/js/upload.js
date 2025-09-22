// Sistema de Upload de Arquivos
class UploadManager {
    constructor() {
        this.selectedFiles = [];
        this.currentStep = 1;
        this.uploadInProgress = false;
        
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // Upload area drag and drop
        const uploadArea = document.getElementById('upload-area');
        const fileInput = document.getElementById('file-input');
        
        if (uploadArea && fileInput) {
            // Drag and drop events
            uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
            uploadArea.addEventListener('dragleave', (e) => this.handleDragLeave(e));
            uploadArea.addEventListener('drop', (e) => this.handleDrop(e));
            
            // Click to select files
            uploadArea.addEventListener('click', () => fileInput.click());
            fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        }
        
        // Wizard navigation
        const nextStepBtn = document.getElementById('next-step');
        const prevStepBtn = document.getElementById('prev-step');
        const clearFilesBtn = document.getElementById('clear-files');
        
        if (nextStepBtn) nextStepBtn.addEventListener('click', () => this.nextStep());
        if (prevStepBtn) prevStepBtn.addEventListener('click', () => this.prevStep());
        if (clearFilesBtn) clearFilesBtn.addEventListener('click', () => this.clearFiles());
        
        // Form submission
        const metadataForm = document.getElementById('metadata-form');
        if (metadataForm) {
            metadataForm.addEventListener('submit', (e) => this.handleSubmit(e));
        }
        
        // LGPD checkbox
        const temPessoasCheckbox = document.getElementById('tem-pessoas');
        if (temPessoasCheckbox) {
            temPessoasCheckbox.addEventListener('change', (e) => this.toggleConsentimentoGroup(e));
        }
        
        // New event button
        const newEventBtn = document.getElementById('new-event-btn');
        if (newEventBtn) {
            newEventBtn.addEventListener('click', () => this.showNewEventModal());
        }
    }
    
    handleDragOver(e) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('upload-area').classList.add('dragover');
    }
    
    handleDragLeave(e) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('upload-area').classList.remove('dragover');
    }
    
    handleDrop(e) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('upload-area').classList.remove('dragover');
        
        const files = Array.from(e.dataTransfer.files);
        this.processFiles(files);
    }
    
    handleFileSelect(e) {
        const files = Array.from(e.target.files);
        this.processFiles(files);
    }
    
    processFiles(files) {
        if (this.uploadInProgress) {
            this.showError('Upload em andamento. Aguarde a conclusão.');
            return;
        }
        
        // Validar número máximo de arquivos
        if (files.length > CONFIG.LIMITS.MAX_FILES_PER_UPLOAD) {
            this.showError(`Máximo ${CONFIG.LIMITS.MAX_FILES_PER_UPLOAD} arquivos por upload.`);
            return;
        }
        
        // Validar e processar cada arquivo
        const validFiles = [];
        const errors = [];
        
        files.forEach(file => {
            const validation = this.validateFile(file);
            if (validation.valid) {
                validFiles.push({
                    file: file,
                    id: this.generateFileId(),
                    preview: null,
                    exifData: null
                });
            } else {
                errors.push(`${file.name}: ${validation.error}`);
            }
        });
        
        if (errors.length > 0) {
            this.showError(errors.join('\n'));
        }
        
        if (validFiles.length > 0) {
            this.selectedFiles = validFiles;
            this.generatePreviews();
            this.extractExifData();
            this.showFileList();
        }
    }
    
    validateFile(file) {
        const isPhoto = file.type.startsWith('image/');
        const isVideo = file.type.startsWith('video/');
        
        if (!isPhoto && !isVideo) {
            return { valid: false, error: 'Tipo de arquivo não suportado' };
        }
        
        if (isPhoto) {
            if (!CONFIG.LIMITS.ALLOWED_PHOTO_TYPES.includes(file.type)) {
                return { valid: false, error: 'Formato de imagem não suportado' };
            }
            if (file.size > CONFIG.LIMITS.MAX_PHOTO_SIZE) {
                return { valid: false, error: `Tamanho máximo para fotos: ${this.formatFileSize(CONFIG.LIMITS.MAX_PHOTO_SIZE)}` };
            }
        }
        
        if (isVideo) {
            if (!CONFIG.LIMITS.ALLOWED_VIDEO_TYPES.includes(file.type)) {
                return { valid: false, error: 'Formato de vídeo não suportado' };
            }
            if (file.size > CONFIG.LIMITS.MAX_VIDEO_SIZE) {
                return { valid: false, error: `Tamanho máximo para vídeos: ${this.formatFileSize(CONFIG.LIMITS.MAX_VIDEO_SIZE)}` };
            }
        }
        
        return { valid: true };
    }
    
    async generatePreviews() {
        for (let i = 0; i < this.selectedFiles.length; i++) {
            const fileObj = this.selectedFiles[i];
            
            if (fileObj.file.type.startsWith('image/')) {
                try {
                    fileObj.preview = await this.createImagePreview(fileObj.file);
                } catch (error) {
                    console.warn('Erro ao gerar preview:', error);
                }
            }
        }
        
        this.updateFileListDisplay();
    }
    
    createImagePreview(file) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(file);
        });
    }
    
    async extractExifData() {
        // Simular extração de dados EXIF
        // Em produção, usar biblioteca como exif-js ou piexifjs
        for (let fileObj of this.selectedFiles) {
            if (fileObj.file.type.startsWith('image/')) {
                fileObj.exifData = {
                    dateTime: new Date(), // Normalmente extraído do EXIF
                    location: null, // GPS se disponível
                    camera: null,
                    dimensions: null
                };
            }
        }
    }
    
    generateFileId() {
        return 'file_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
    
    showFileList() {
        const fileList = document.getElementById('file-list');
        const nextStepBtn = document.getElementById('next-step');
        
        if (fileList && this.selectedFiles.length > 0) {
            fileList.style.display = 'block';
            nextStepBtn.disabled = false;
            this.updateFileListDisplay();
        }
    }
    
    updateFileListDisplay() {
        const selectedFilesContainer = document.getElementById('selected-files');
        if (!selectedFilesContainer) return;
        
        selectedFilesContainer.innerHTML = '';
        
        this.selectedFiles.forEach(fileObj => {
            const fileItem = document.createElement('div');
            fileItem.className = 'file-item';
            fileItem.innerHTML = `
                <div class="file-info-left">
                    <div class="file-thumb">
                        ${fileObj.preview ? 
                            `<img src="${fileObj.preview}" alt="Preview">` : 
                            `<i class="fas fa-${fileObj.file.type.startsWith('video/') ? 'video' : 'file'}"></i>`
                        }
                    </div>
                    <div class="file-details">
                        <h4>${fileObj.file.name}</h4>
                        <p>${this.formatFileSize(fileObj.file.size)} | ${fileObj.file.type}</p>
                    </div>
                </div>
                <div class="file-actions">
                    <button type="button" class="btn-small remove" onclick="uploadManager.removeFile('${fileObj.id}')">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
            selectedFilesContainer.appendChild(fileItem);
        });
    }
    
    removeFile(fileId) {
        this.selectedFiles = this.selectedFiles.filter(f => f.id !== fileId);
        
        if (this.selectedFiles.length === 0) {
            document.getElementById('file-list').style.display = 'none';
            document.getElementById('next-step').disabled = true;
        } else {
            this.updateFileListDisplay();
        }
    }
    
    clearFiles() {
        this.selectedFiles = [];
        document.getElementById('file-list').style.display = 'none';
        document.getElementById('next-step').disabled = true;
        document.getElementById('file-input').value = '';
    }
    
    nextStep() {
        if (this.currentStep === 1) {
            if (this.selectedFiles.length === 0) {
                this.showError('Selecione pelo menos um arquivo');
                return;
            }
            
            this.currentStep = 2;
            this.showStep(2);
            this.loadFormOptions();
        }
    }
    
    prevStep() {
        if (this.currentStep === 2) {
            this.currentStep = 1;
            this.showStep(1);
        }
    }
    
    showStep(step) {
        // Update step indicators
        document.querySelectorAll('.step').forEach((stepEl, index) => {
            if (index + 1 === step) {
                stepEl.classList.add('active');
            } else {
                stepEl.classList.remove('active');
            }
        });
        
        // Show/hide step content
        document.querySelectorAll('.wizard-content').forEach(content => {
            content.style.display = 'none';
        });
        
        document.getElementById(`upload-step-${step}`).style.display = 'block';
    }
    
    loadFormOptions() {
        // Carregar escolas
        const escolaSelect = document.getElementById('escola');
        if (escolaSelect) {
            escolaSelect.innerHTML = '<option value="">Selecione uma escola</option>';
            CONFIG.DEFAULTS.ESCOLAS.forEach(escola => {
                const option = document.createElement('option');
                option.value = escola.nome;
                option.textContent = escola.nome;
                escolaSelect.appendChild(option);
            });
        }
        
        // Carregar eventos (seria carregado de uma API em produção)
        this.loadEventOptions();
        
        // Preencher data padrão (hoje)
        const dataEventoInput = document.getElementById('data-evento');
        if (dataEventoInput && !dataEventoInput.value) {
            dataEventoInput.value = new Date().toISOString().split('T')[0];
        }
    }
    
    loadEventOptions() {
        const eventoSelect = document.getElementById('evento');
        if (eventoSelect) {
            eventoSelect.innerHTML = '<option value="">Selecione um evento</option>';
            
            // Eventos demo (em produção, carregaria de uma API)
            const eventos = [
                'Aula de Campo - Ciências',
                'Feira de Matemática',
                'Festa Junina',
                'Formação PAIC',
                'Olimpíada de Português',
                'Reunião de Pais',
                'SPAECE - Simulado'
            ];
            
            eventos.forEach(evento => {
                const option = document.createElement('option');
                option.value = evento;
                option.textContent = evento;
                eventoSelect.appendChild(option);
            });
        }
    }
    
    toggleConsentimentoGroup(e) {
        const consentimentoGroup = document.getElementById('consentimento-group');
        if (consentimentoGroup) {
            consentimentoGroup.style.display = e.target.checked ? 'block' : 'none';
        }
    }
    
    showNewEventModal() {
        const modalContent = `
            <form id="new-event-form">
                <div class="form-group">
                    <label for="new-event-name">Nome do Evento *</label>
                    <input type="text" id="new-event-name" required>
                </div>
                <div class="form-group">
                    <label for="new-event-date-start">Data de Início</label>
                    <input type="date" id="new-event-date-start">
                </div>
                <div class="form-group">
                    <label for="new-event-date-end">Data de Fim</label>
                    <input type="date" id="new-event-date-end">
                </div>
                <div class="form-group">
                    <label for="new-event-location">Local</label>
                    <input type="text" id="new-event-location" placeholder="Local do evento">
                </div>
                <div class="form-group">
                    <label for="new-event-description">Descrição</label>
                    <textarea id="new-event-description" placeholder="Breve descrição do evento"></textarea>
                </div>
                <div class="step-actions">
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
                    <button type="submit" class="btn btn-primary">Criar Evento</button>
                </div>
            </form>
        `;
        
        showModal('Novo Evento', modalContent);
        
        const newEventForm = document.getElementById('new-event-form');
        if (newEventForm) {
            newEventForm.addEventListener('submit', (e) => this.createNewEvent(e));
        }
    }
    
    createNewEvent(e) {
        e.preventDefault();
        
        const eventData = {
            name: document.getElementById('new-event-name').value,
            dateStart: document.getElementById('new-event-date-start').value,
            dateEnd: document.getElementById('new-event-date-end').value,
            location: document.getElementById('new-event-location').value,
            description: document.getElementById('new-event-description').value,
            id: 'event_' + Date.now(),
            createdBy: window.authManager.getCurrentUser().id,
            createdAt: new Date().toISOString()
        };
        
        // Salvar evento (em produção, enviaria para API)
        this.saveEvent(eventData);
        
        // Atualizar select de eventos
        const eventoSelect = document.getElementById('evento');
        const newOption = document.createElement('option');
        newOption.value = eventData.name;
        newOption.textContent = eventData.name;
        newOption.selected = true;
        eventoSelect.appendChild(newOption);
        
        closeModal();
        this.showSuccess('Evento criado com sucesso!');
    }
    
    saveEvent(eventData) {
        try {
            const storedEvents = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.CACHE + '_events') || '[]');
            storedEvents.push(eventData);
            localStorage.setItem(CONFIG.STORAGE_KEYS.CACHE + '_events', JSON.stringify(storedEvents));
        } catch (error) {
            console.error('Erro ao salvar evento:', error);
        }
    }
    
    async handleSubmit(e) {
        e.preventDefault();
        
        if (this.uploadInProgress) {
            return;
        }
        
        try {
            this.uploadInProgress = true;
            
            // Coletar metadados do formulário
            const metadata = this.collectMetadata();
            
            // Validar campos obrigatórios
            const validation = this.validateMetadata(metadata);
            if (!validation.valid) {
                throw new Error(validation.error);
            }
            
            // Iniciar upload
            this.showUploadProgress();
            await this.uploadFiles(metadata);
            
        } catch (error) {
            console.error('Erro no upload:', error);
            this.showError(error.message || 'Erro no upload dos arquivos');
        } finally {
            this.uploadInProgress = false;
        }
    }
    
    collectMetadata() {
        const formData = new FormData(document.getElementById('metadata-form'));
        const metadata = {};
        
        for (let [key, value] of formData.entries()) {
            metadata[key] = value;
        }
        
        // Processar tags
        if (metadata.tags) {
            metadata.tags = metadata.tags.split(',').map(tag => tag.trim()).filter(tag => tag);
        }
        
        // Processar checkbox
        metadata.temPessoas = document.getElementById('tem-pessoas').checked;
        
        return metadata;
    }
    
    validateMetadata(metadata) {
        if (!metadata.escola) {
            return { valid: false, error: 'Escola é obrigatória' };
        }
        
        if (!metadata.evento) {
            return { valid: false, error: 'Evento é obrigatório' };
        }
        
        if (!metadata['data-evento']) {
            return { valid: false, error: 'Data do evento é obrigatória' };
        }
        
        return { valid: true };
    }
    
    showUploadProgress() {
        // Esconder formulário e mostrar progresso
        document.getElementById('upload-step-2').style.display = 'none';
        document.getElementById('upload-progress').style.display = 'block';
        
        // Resetar barra de progresso
        document.getElementById('progress-fill').style.width = '0%';
        document.getElementById('progress-text').textContent = '0% - Iniciando upload...';
        document.getElementById('file-progress').innerHTML = '';
    }
    
    async uploadFiles(metadata) {
        const totalFiles = this.selectedFiles.length;
        let completedFiles = 0;
        const failedFiles = [];
        const successFiles = [];
        
        for (let i = 0; i < totalFiles; i++) {
            const fileObj = this.selectedFiles[i];
            
            try {
                // Atualizar progresso do arquivo atual
                this.updateFileProgress(fileObj.file.name, 'uploading');
                
                // Upload do arquivo
                const result = await window.storageManager.uploadFile(
                    fileObj.file,
                    metadata,
                    (progress) => this.updateOverallProgress(completedFiles, totalFiles, progress)
                );
                
                if (result.duplicate) {
                    this.updateFileProgress(fileObj.file.name, 'duplicate');
                } else {
                    this.updateFileProgress(fileObj.file.name, 'success');
                }
                
                successFiles.push(result);
                
            } catch (error) {
                console.error(`Erro no upload de ${fileObj.file.name}:`, error);
                this.updateFileProgress(fileObj.file.name, 'error', error.message);
                failedFiles.push({ file: fileObj.file, error: error.message });
            }
            
            completedFiles++;
            this.updateOverallProgress(completedFiles, totalFiles, 100);
        }
        
        // Finalizar upload
        this.completeUpload(successFiles, failedFiles);
    }
    
    updateOverallProgress(completed, total, fileProgress = 100) {
        const overallProgress = Math.round(((completed - 1) / total * 100) + (fileProgress / total));
        
        document.getElementById('progress-fill').style.width = `${overallProgress}%`;
        document.getElementById('progress-text').textContent = 
            `${overallProgress}% - ${completed}/${total} arquivos processados`;
    }
    
    updateFileProgress(fileName, status, error = null) {
        const fileProgressContainer = document.getElementById('file-progress');
        
        let statusText = '';
        let statusClass = '';
        
        switch (status) {
            case 'uploading':
                statusText = 'Enviando...';
                statusClass = '';
                break;
            case 'success':
                statusText = 'Enviado com sucesso';
                statusClass = 'success';
                break;
            case 'duplicate':
                statusText = 'Arquivo duplicado (não enviado)';
                statusClass = 'success';
                break;
            case 'error':
                statusText = `Erro: ${error}`;
                statusClass = 'error';
                break;
        }
        
        const progressItem = document.createElement('div');
        progressItem.className = `file-progress-item ${statusClass}`;
        progressItem.innerHTML = `
            <span>${fileName}</span>
            <span>${statusText}</span>
        `;
        
        fileProgressContainer.appendChild(progressItem);
    }
    
    completeUpload(successFiles, failedFiles) {
        const totalSuccess = successFiles.length;
        const totalFailed = failedFiles.length;
        
        let message = `Upload concluído! ${totalSuccess} arquivo(s) enviado(s)`;
        
        if (totalFailed > 0) {
            message += `, ${totalFailed} arquivo(s) falharam`;
        }
        
        document.getElementById('progress-text').textContent = message;
        
        // Mostrar botão para voltar ao início
        const uploadProgressContainer = document.getElementById('upload-progress');
        const backButton = document.createElement('button');
        backButton.className = 'btn btn-primary';
        backButton.textContent = 'Voltar ao Início';
        backButton.style.marginTop = '2rem';
        backButton.addEventListener('click', () => {
            this.resetUpload();
            window.app.showPage('inicio');
        });
        
        uploadProgressContainer.appendChild(backButton);
        
        // Atualizar estatísticas da dashboard
        if (window.app && totalSuccess > 0) {
            window.app.loadDashboardStats();
        }
        
        if (totalSuccess > 0) {
            this.showSuccess(`${totalSuccess} arquivo(s) enviado(s) com sucesso!`);
        }
        
        if (totalFailed > 0) {
            this.showError(`${totalFailed} arquivo(s) falharam no upload`);
        }
    }
    
    resetUpload() {
        this.selectedFiles = [];
        this.currentStep = 1;
        this.uploadInProgress = false;
        
        // Resetar interface
        document.getElementById('upload-step-1').style.display = 'block';
        document.getElementById('upload-step-2').style.display = 'none';
        document.getElementById('upload-progress').style.display = 'none';
        document.getElementById('file-list').style.display = 'none';
        
        // Resetar formulário
        document.getElementById('metadata-form').reset();
        document.getElementById('file-input').value = '';
        document.getElementById('next-step').disabled = true;
        
        // Resetar steps
        this.showStep(1);
    }
    
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    showError(message) {
        console.error(message);
        // Em produção, usar sistema de notificações
        alert(message);
    }
    
    showSuccess(message) {
        console.log(message);
        // Em produção, usar sistema de notificações
        alert(message);
    }
}

// Inicializar quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    window.uploadManager = new UploadManager();
});