// Sistema de Armazenamento e Integração com Google Drive
class StorageManager {
    constructor() {
        this.driveAPI = null;
        this.rootFolderId = null;
        this.folderStructure = {};
        this.isInitialized = false;
    }
    
    async init() {
        try {
            await this.initGoogleDrive();
            await this.setupFolderStructure();
            this.isInitialized = true;
            console.log('StorageManager inicializado');
        } catch (error) {
            console.error('Erro ao inicializar StorageManager:', error);
        }
    }
    
    async initGoogleDrive() {
        return new Promise((resolve, reject) => {
            if (typeof gapi === 'undefined') {
                reject(new Error('Google API não carregada'));
                return;
            }
            
            gapi.load('client', async () => {
                try {
                    await gapi.client.init({
                        apiKey: CONFIG.GOOGLE.API_KEY,
                        clientId: CONFIG.GOOGLE.CLIENT_ID,
                        discoveryDocs: [CONFIG.GOOGLE.DISCOVERY_DOC],
                        scope: CONFIG.GOOGLE.SCOPES
                    });
                    
                    this.driveAPI = gapi.client.drive;
                    console.log('Google Drive API inicializada');
                    resolve();
                } catch (error) {
                    reject(error);
                }
            });
        });
    }
    
    async setupFolderStructure() {
        try {
            // Verificar se pasta raiz existe
            this.rootFolderId = await this.findOrCreateFolder(CONFIG.DRIVE.ROOT_FOLDER_NAME);
            
            // Criar estrutura de pastas
            const currentYear = new Date().getFullYear();
            this.folderStructure = {
                root: this.rootFolderId,
                photos: await this.findOrCreateFolder(CONFIG.DRIVE.FOLDER_STRUCTURE.PHOTOS, this.rootFolderId),
                videos: await this.findOrCreateFolder(CONFIG.DRIVE.FOLDER_STRUCTURE.VIDEOS, this.rootFolderId),
                thumbnails: await this.findOrCreateFolder(CONFIG.DRIVE.FOLDER_STRUCTURE.THUMBNAILS, this.rootFolderId),
                exports: await this.findOrCreateFolder(CONFIG.DRIVE.FOLDER_STRUCTURE.EXPORTS, this.rootFolderId),
                consent: await this.findOrCreateFolder(CONFIG.DRIVE.FOLDER_STRUCTURE.CONSENT, this.rootFolderId),
                yearFolder: await this.findOrCreateFolder(currentYear.toString(), this.rootFolderId)
            };
            
            console.log('Estrutura de pastas configurada:', this.folderStructure);
        } catch (error) {
            console.error('Erro ao configurar estrutura de pastas:', error);
            throw error;
        }
    }
    
    async findOrCreateFolder(name, parentId = null) {
        try {
            // Procurar pasta existente
            let query = `name='${name}' and mimeType='application/vnd.google-apps.folder' and trashed=false`;
            if (parentId) {
                query += ` and '${parentId}' in parents`;
            }
            
            const searchResponse = await this.driveAPI.files.list({
                q: query,
                spaces: 'drive'
            });
            
            if (searchResponse.result.files.length > 0) {
                return searchResponse.result.files[0].id;
            }
            
            // Criar pasta se não existir
            const folderMetadata = {
                name: name,
                mimeType: 'application/vnd.google-apps.folder'
            };
            
            if (parentId) {
                folderMetadata.parents = [parentId];
            }
            
            const createResponse = await this.driveAPI.files.create({
                resource: folderMetadata,
                fields: 'id'
            });
            
            return createResponse.result.id;
        } catch (error) {
            console.error(`Erro ao criar/encontrar pasta ${name}:`, error);
            throw error;
        }
    }
    
    async uploadFile(file, metadata, progressCallback = null) {
        if (!this.isInitialized) {
            throw new Error('StorageManager não inicializado');
        }
        
        try {
            // Determinar pasta de destino
            const isVideo = file.type.startsWith('video/');
            const targetFolder = isVideo ? this.folderStructure.videos : this.folderStructure.photos;
            
            // Criar pasta específica por escola/evento/ano
            const eventFolder = await this.getEventFolder(metadata);
            
            // Gerar nome único do arquivo
            const fileName = this.generateFileName(file, metadata);
            
            // Verificar duplicação por checksum
            const checksum = await this.calculateFileChecksum(file);
            const existingFile = await this.findFileByChecksum(checksum);
            
            if (existingFile) {
                console.log('Arquivo já existe:', existingFile.name);
                return {
                    id: existingFile.id,
                    name: existingFile.name,
                    url: `https://drive.google.com/file/d/${existingFile.id}/view`,
                    checksum: checksum,
                    duplicate: true
                };
            }
            
            // Upload do arquivo
            const uploadResponse = await this.uploadToGoogleDrive(
                file, 
                fileName, 
                eventFolder, 
                progressCallback
            );
            
            // Gerar thumbnail se for imagem
            let thumbnailUrl = null;
            if (!isVideo) {
                thumbnailUrl = await this.generateThumbnail(file, uploadResponse.result.id);
            }
            
            // Salvar metadados no localStorage
            await this.saveFileMetadata({
                id: uploadResponse.result.id,
                name: fileName,
                originalName: file.name,
                type: file.type,
                size: file.size,
                url: `https://drive.google.com/file/d/${uploadResponse.result.id}/view`,
                thumbnailUrl: thumbnailUrl,
                checksum: checksum,
                metadata: metadata,
                uploadedBy: window.authManager.getCurrentUser().id,
                uploadedAt: new Date().toISOString()
            });
            
            return {
                id: uploadResponse.result.id,
                name: fileName,
                url: `https://drive.google.com/file/d/${uploadResponse.result.id}/view`,
                thumbnailUrl: thumbnailUrl,
                checksum: checksum,
                duplicate: false
            };
            
        } catch (error) {
            console.error('Erro no upload:', error);
            throw error;
        }
    }
    
    async uploadToGoogleDrive(file, fileName, parentFolderId, progressCallback) {
        return new Promise((resolve, reject) => {
            const boundary = '-------314159265358979323846';
            const delimiter = "\r\n--" + boundary + "\r\n";
            const close_delim = "\r\n--" + boundary + "--";
            
            const reader = new FileReader();
            reader.onload = async (e) => {
                const fileData = e.target.result;
                const metadata = {
                    'name': fileName,
                    'parents': [parentFolderId]
                };
                
                const multipartRequestBody =
                    delimiter +
                    'Content-Type: application/json\r\n\r\n' +
                    JSON.stringify(metadata) +
                    delimiter +
                    'Content-Type: ' + file.type + '\r\n\r\n' +
                    fileData +
                    close_delim;
                
                try {
                    const request = gapi.client.request({
                        'path': 'https://www.googleapis.com/upload/drive/v3/files',
                        'method': 'POST',
                        'params': {
                            'uploadType': 'multipart',
                            'fields': 'id,name,size,webViewLink'
                        },
                        'headers': {
                            'Content-Type': 'multipart/related; boundary="' + boundary + '"'
                        },
                        'body': multipartRequestBody
                    });
                    
                    request.execute(resolve);
                    
                    if (progressCallback) {
                        progressCallback(100);
                    }
                    
                } catch (error) {
                    reject(error);
                }
            };
            
            reader.onerror = () => reject(reader.error);
            reader.readAsArrayBuffer(file);
        });
    }
    
    async getEventFolder(metadata) {
        try {
            const year = new Date(metadata.dataEvento).getFullYear();
            const escola = metadata.escola;
            const evento = metadata.evento;
            
            // Criar hierarquia: Ano/Escola/Evento
            let yearFolder = await this.findOrCreateFolder(year.toString(), this.rootFolderId);
            let escolaFolder = await this.findOrCreateFolder(escola, yearFolder);
            let eventoFolder = await this.findOrCreateFolder(evento, escolaFolder);
            
            return eventoFolder;
        } catch (error) {
            console.error('Erro ao criar pasta do evento:', error);
            return this.folderStructure.photos; // Fallback
        }
    }
    
    generateFileName(file, metadata) {
        const now = new Date();
        const timestamp = now.toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const extension = file.name.split('.').pop();
        
        // Formato: EVENTO_ESCOLA_AAAAMMDD_HHMMSS_SEQUENCIA.ext
        const baseName = `${metadata.evento}_${metadata.escola}_${timestamp}`;
        return `${baseName}.${extension}`;
    }
    
    async calculateFileChecksum(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = async (e) => {
                try {
                    const arrayBuffer = e.target.result;
                    const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
                    const hashArray = Array.from(new Uint8Array(hashBuffer));
                    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
                    resolve(hashHex);
                } catch (error) {
                    reject(error);
                }
            };
            reader.onerror = () => reject(reader.error);
            reader.readAsArrayBuffer(file);
        });
    }
    
    async findFileByChecksum(checksum) {
        const storedFiles = this.getStoredFiles();
        return storedFiles.find(file => file.checksum === checksum);
    }
    
    async generateThumbnail(file, fileId) {
        if (!file.type.startsWith('image/')) {
            return null;
        }
        
        try {
            return new Promise((resolve) => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                const img = new Image();
                
                img.onload = async () => {
                    // Calcular dimensões do thumbnail
                    const maxSize = CONFIG.APP.THUMBNAIL_SIZE;
                    let { width, height } = img;
                    
                    if (width > height) {
                        if (width > maxSize) {
                            height = (height * maxSize) / width;
                            width = maxSize;
                        }
                    } else {
                        if (height > maxSize) {
                            width = (width * maxSize) / height;
                            height = maxSize;
                        }
                    }
                    
                    canvas.width = width;
                    canvas.height = height;
                    
                    // Desenhar imagem redimensionada
                    ctx.drawImage(img, 0, 0, width, height);
                    
                    // Converter para blob
                    canvas.toBlob(async (blob) => {
                        try {
                            const thumbFileName = `thumb_${fileId}.jpg`;
                            const uploadResponse = await this.uploadToGoogleDrive(
                                blob, 
                                thumbFileName, 
                                this.folderStructure.thumbnails
                            );
                            resolve(`https://drive.google.com/file/d/${uploadResponse.result.id}/view`);
                        } catch (error) {
                            console.error('Erro ao fazer upload do thumbnail:', error);
                            resolve(null);
                        }
                    }, 'image/jpeg', 0.8);
                };
                
                img.onerror = () => resolve(null);
                
                // Criar URL temporária para a imagem
                const reader = new FileReader();
                reader.onload = (e) => {
                    img.src = e.target.result;
                };
                reader.readAsDataURL(file);
            });
            
        } catch (error) {
            console.error('Erro ao gerar thumbnail:', error);
            return null;
        }
    }
    
    saveFileMetadata(fileData) {
        try {
            const storedFiles = this.getStoredFiles();
            storedFiles.push(fileData);
            localStorage.setItem(CONFIG.STORAGE_KEYS.CACHE + '_files', JSON.stringify(storedFiles));
        } catch (error) {
            console.error('Erro ao salvar metadados:', error);
        }
    }
    
    getStoredFiles() {
        try {
            const stored = localStorage.getItem(CONFIG.STORAGE_KEYS.CACHE + '_files');
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Erro ao recuperar arquivos armazenados:', error);
            return [];
        }
    }
    
    async searchFiles(filters = {}) {
        try {
            const storedFiles = this.getStoredFiles();
            let filteredFiles = storedFiles;
            
            // Aplicar filtros
            if (filters.escola) {
                filteredFiles = filteredFiles.filter(file => 
                    file.metadata.escola.includes(filters.escola)
                );
            }
            
            if (filters.evento) {
                filteredFiles = filteredFiles.filter(file => 
                    file.metadata.evento.includes(filters.evento)
                );
            }
            
            if (filters.tipo) {
                filteredFiles = filteredFiles.filter(file => 
                    file.type.startsWith(filters.tipo)
                );
            }
            
            if (filters.dataInicio && filters.dataFim) {
                filteredFiles = filteredFiles.filter(file => {
                    const fileDate = new Date(file.metadata.dataEvento);
                    return fileDate >= new Date(filters.dataInicio) && 
                           fileDate <= new Date(filters.dataFim);
                });
            }
            
            if (filters.search) {
                const searchTerm = filters.search.toLowerCase();
                filteredFiles = filteredFiles.filter(file => 
                    file.name.toLowerCase().includes(searchTerm) ||
                    file.metadata.descricao?.toLowerCase().includes(searchTerm) ||
                    file.metadata.tags?.some(tag => tag.toLowerCase().includes(searchTerm))
                );
            }
            
            // Ordenar por data de upload (mais recente primeiro)
            filteredFiles.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
            
            return filteredFiles;
            
        } catch (error) {
            console.error('Erro na busca de arquivos:', error);
            return [];
        }
    }
    
    async deleteFile(fileId, userId) {
        try {
            // Verificar se o usuário tem permissão
            const storedFiles = this.getStoredFiles();
            const file = storedFiles.find(f => f.id === fileId);
            
            if (!file) {
                throw new Error('Arquivo não encontrado');
            }
            
            if (file.uploadedBy !== userId) {
                throw new Error('Sem permissão para excluir este arquivo');
            }
            
            // Excluir do Google Drive
            await this.driveAPI.files.delete({
                fileId: fileId
            });
            
            // Excluir thumbnail se existir
            if (file.thumbnailUrl) {
                const thumbId = this.extractFileIdFromUrl(file.thumbnailUrl);
                if (thumbId) {
                    try {
                        await this.driveAPI.files.delete({ fileId: thumbId });
                    } catch (error) {
                        console.warn('Erro ao excluir thumbnail:', error);
                    }
                }
            }
            
            // Remover dos metadados locais
            const updatedFiles = storedFiles.filter(f => f.id !== fileId);
            localStorage.setItem(CONFIG.STORAGE_KEYS.CACHE + '_files', JSON.stringify(updatedFiles));
            
            return true;
            
        } catch (error) {
            console.error('Erro ao excluir arquivo:', error);
            throw error;
        }
    }
    
    extractFileIdFromUrl(url) {
        const match = url.match(/\/file\/d\/([a-zA-Z0-9-_]+)/);
        return match ? match[1] : null;
    }
    
    async generateZipDownload(fileIds, options = {}) {
        // Esta funcionalidade requer um backend para gerar o ZIP
        // Por enquanto, retornar lista de URLs para download individual
        try {
            const storedFiles = this.getStoredFiles();
            const selectedFiles = storedFiles.filter(file => fileIds.includes(file.id));
            
            return {
                files: selectedFiles.map(file => ({
                    name: file.name,
                    url: file.url,
                    downloadUrl: `https://drive.google.com/uc?export=download&id=${file.id}`
                })),
                metadata: options.includeMetadata ? this.generateMetadataCSV(selectedFiles) : null
            };
            
        } catch (error) {
            console.error('Erro ao gerar pacote de download:', error);
            throw error;
        }
    }
    
    generateMetadataCSV(files) {
        const headers = [
            'Nome do Arquivo', 'Tipo', 'Escola', 'Evento', 'Data do Evento',
            'Série', 'Turma', 'Componente', 'Tipo de Atividade', 'Programa',
            'Descrição', 'Tags', 'Autor', 'Data de Upload'
        ];
        
        let csv = headers.join(',') + '\n';
        
        files.forEach(file => {
            const row = [
                file.name,
                file.type,
                file.metadata.escola || '',
                file.metadata.evento || '',
                file.metadata.dataEvento || '',
                file.metadata.serie || '',
                file.metadata.turma || '',
                file.metadata.componente || '',
                file.metadata.tipoAtividade || '',
                file.metadata.programa || '',
                file.metadata.descricao || '',
                file.metadata.tags?.join('; ') || '',
                window.authManager.getCurrentUser()?.name || '',
                file.uploadedAt
            ].map(cell => `"${cell}"`);
            
            csv += row.join(',') + '\n';
        });
        
        return csv;
    }
    
    getStorageStats() {
        const storedFiles = this.getStoredFiles();
        const currentUser = window.authManager.getCurrentUser();
        
        const userFiles = storedFiles.filter(file => file.uploadedBy === currentUser.id);
        
        return {
            totalFiles: storedFiles.length,
            userFiles: userFiles.length,
            totalSize: storedFiles.reduce((sum, file) => sum + (file.size || 0), 0),
            userSize: userFiles.reduce((sum, file) => sum + (file.size || 0), 0),
            photos: storedFiles.filter(file => file.type.startsWith('image/')).length,
            videos: storedFiles.filter(file => file.type.startsWith('video/')).length
        };
    }
}

// Inicializar quando a autenticação estiver completa
document.addEventListener('DOMContentLoaded', () => {
    window.storageManager = new StorageManager();
});