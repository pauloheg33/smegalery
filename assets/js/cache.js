/**
 * Sistema de Cache Avançado com IndexedDB
 * Sistema de Acervo Fotográfico - SEDUC Ararendá/CE
 */

class CacheManager {
    constructor() {
        this.dbName = 'seducAcervoCache';
        this.version = 1;
        this.db = null;
        this.cacheConfig = {
            thumbnails: { maxSize: 50 * 1024 * 1024 }, // 50MB para thumbnails
            metadata: { maxSize: 10 * 1024 * 1024 },    // 10MB para metadados
            files: { maxSize: 200 * 1024 * 1024 }       // 200MB para arquivos pequenos
        };
    }

    /**
     * Inicializa o IndexedDB
     */
    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);

            request.onerror = () => {
                console.error('Erro ao abrir IndexedDB:', request.error);
                reject(request.error);
            };

            request.onsuccess = (event) => {
                this.db = event.target.result;
                console.log('Cache IndexedDB inicializado');
                resolve();
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // Store para thumbnails de imagens
                if (!db.objectStoreNames.contains('thumbnails')) {
                    const thumbnailStore = db.createObjectStore('thumbnails', { keyPath: 'id' });
                    thumbnailStore.createIndex('lastAccessed', 'lastAccessed', { unique: false });
                }

                // Store para metadados de arquivos
                if (!db.objectStoreNames.contains('metadata')) {
                    const metadataStore = db.createObjectStore('metadata', { keyPath: 'id' });
                    metadataStore.createIndex('lastUpdated', 'lastUpdated', { unique: false });
                }

                // Store para arquivos pequenos em cache
                if (!db.objectStoreNames.contains('files')) {
                    const filesStore = db.createObjectStore('files', { keyPath: 'id' });
                    filesStore.createIndex('size', 'size', { unique: false });
                }

                // Store para configurações e preferências
                if (!db.objectStoreNames.contains('settings')) {
                    db.createObjectStore('settings', { keyPath: 'key' });
                }
            };
        });
    }

    /**
     * Armazena thumbnail no cache
     */
    async cacheThumbnail(fileId, thumbnailBlob) {
        if (!this.db) return false;

        try {
            const transaction = this.db.transaction(['thumbnails'], 'readwrite');
            const store = transaction.objectStore('thumbnails');

            const cacheItem = {
                id: fileId,
                data: thumbnailBlob,
                size: thumbnailBlob.size,
                lastAccessed: Date.now(),
                type: 'thumbnail'
            };

            await new Promise((resolve, reject) => {
                const request = store.put(cacheItem);
                request.onsuccess = () => resolve();
                request.onerror = () => reject(request.error);
            });

            // Limpar cache se necessário
            await this.cleanupThumbnails();
            return true;

        } catch (error) {
            console.error('Erro ao cachear thumbnail:', error);
            return false;
        }
    }

    /**
     * Recupera thumbnail do cache
     */
    async getThumbnail(fileId) {
        if (!this.db) return null;

        try {
            const transaction = this.db.transaction(['thumbnails'], 'readwrite');
            const store = transaction.objectStore('thumbnails');

            return new Promise((resolve, reject) => {
                const request = store.get(fileId);
                request.onsuccess = () => {
                    if (request.result) {
                        // Atualizar último acesso
                        request.result.lastAccessed = Date.now();
                        store.put(request.result);
                        resolve(request.result.data);
                    } else {
                        resolve(null);
                    }
                };
                request.onerror = () => reject(request.error);
            });

        } catch (error) {
            console.error('Erro ao recuperar thumbnail:', error);
            return null;
        }
    }

    /**
     * Armazena metadados de arquivo
     */
    async cacheMetadata(fileId, metadata) {
        if (!this.db) return false;

        try {
            const transaction = this.db.transaction(['metadata'], 'readwrite');
            const store = transaction.objectStore('metadata');

            const cacheItem = {
                id: fileId,
                data: metadata,
                lastUpdated: Date.now()
            };

            await new Promise((resolve, reject) => {
                const request = store.put(cacheItem);
                request.onsuccess = () => resolve();
                request.onerror = () => reject(request.error);
            });

            return true;

        } catch (error) {
            console.error('Erro ao cachear metadados:', error);
            return false;
        }
    }

    /**
     * Recupera metadados do cache
     */
    async getMetadata(fileId) {
        if (!this.db) return null;

        try {
            const transaction = this.db.transaction(['metadata'], 'readonly');
            const store = transaction.objectStore('metadata');

            return new Promise((resolve, reject) => {
                const request = store.get(fileId);
                request.onsuccess = () => {
                    resolve(request.result ? request.result.data : null);
                };
                request.onerror = () => reject(request.error);
            });

        } catch (error) {
            console.error('Erro ao recuperar metadados:', error);
            return null;
        }
    }

    /**
     * Sistema de preload inteligente
     */
    async preloadThumbnails(fileIds) {
        const batch = fileIds.slice(0, 10); // Preload apenas 10 por vez
        const promises = batch.map(async (fileId) => {
            const cached = await this.getThumbnail(fileId);
            if (!cached && window.storageManager) {
                try {
                    const thumbnail = await storageManager.generateThumbnail(fileId);
                    if (thumbnail) {
                        await this.cacheThumbnail(fileId, thumbnail);
                    }
                } catch (error) {
                    console.warn('Erro no preload de thumbnail:', fileId, error);
                }
            }
        });

        await Promise.allSettled(promises);
    }

    /**
     * Limpa cache de thumbnails antigos
     */
    async cleanupThumbnails() {
        if (!this.db) return;

        try {
            const transaction = this.db.transaction(['thumbnails'], 'readwrite');
            const store = transaction.objectStore('thumbnails');
            const index = store.index('lastAccessed');

            // Calcular tamanho total do cache
            let totalSize = 0;
            const items = [];

            await new Promise((resolve, reject) => {
                const request = index.openCursor();
                request.onsuccess = (event) => {
                    const cursor = event.target.result;
                    if (cursor) {
                        totalSize += cursor.value.size;
                        items.push(cursor.value);
                        cursor.continue();
                    } else {
                        resolve();
                    }
                };
                request.onerror = () => reject(request.error);
            });

            // Se ultrapassou o limite, remover itens mais antigos
            if (totalSize > this.cacheConfig.thumbnails.maxSize) {
                items.sort((a, b) => a.lastAccessed - b.lastAccessed);
                
                let removedSize = 0;
                const targetRemoval = totalSize - (this.cacheConfig.thumbnails.maxSize * 0.8);

                for (const item of items) {
                    if (removedSize >= targetRemoval) break;
                    
                    await new Promise((resolve, reject) => {
                        const deleteRequest = store.delete(item.id);
                        deleteRequest.onsuccess = () => {
                            removedSize += item.size;
                            resolve();
                        };
                        deleteRequest.onerror = () => reject(deleteRequest.error);
                    });
                }

                console.log(`Cache limpo: removido ${formatFileSize(removedSize)}`);
            }

        } catch (error) {
            console.error('Erro na limpeza do cache:', error);
        }
    }

    /**
     * Armazena configurações do usuário
     */
    async saveSetting(key, value) {
        if (!this.db) return false;

        try {
            const transaction = this.db.transaction(['settings'], 'readwrite');
            const store = transaction.objectStore('settings');

            const setting = {
                key: key,
                value: value,
                timestamp: Date.now()
            };

            await new Promise((resolve, reject) => {
                const request = store.put(setting);
                request.onsuccess = () => resolve();
                request.onerror = () => reject(request.error);
            });

            return true;

        } catch (error) {
            console.error('Erro ao salvar configuração:', error);
            return false;
        }
    }

    /**
     * Recupera configuração do usuário
     */
    async getSetting(key, defaultValue = null) {
        if (!this.db) return defaultValue;

        try {
            const transaction = this.db.transaction(['settings'], 'readonly');
            const store = transaction.objectStore('settings');

            return new Promise((resolve, reject) => {
                const request = store.get(key);
                request.onsuccess = () => {
                    resolve(request.result ? request.result.value : defaultValue);
                };
                request.onerror = () => reject(request.error);
            });

        } catch (error) {
            console.error('Erro ao recuperar configuração:', error);
            return defaultValue;
        }
    }

    /**
     * Estatísticas do cache
     */
    async getCacheStats() {
        if (!this.db) return null;

        const stats = {
            thumbnails: { count: 0, size: 0 },
            metadata: { count: 0, size: 0 },
            files: { count: 0, size: 0 }
        };

        try {
            // Thumbnails
            const thumbnailTransaction = this.db.transaction(['thumbnails'], 'readonly');
            const thumbnailStore = thumbnailTransaction.objectStore('thumbnails');

            await new Promise((resolve) => {
                const request = thumbnailStore.openCursor();
                request.onsuccess = (event) => {
                    const cursor = event.target.result;
                    if (cursor) {
                        stats.thumbnails.count++;
                        stats.thumbnails.size += cursor.value.size;
                        cursor.continue();
                    } else {
                        resolve();
                    }
                };
                request.onerror = () => resolve();
            });

            // Metadados
            const metadataTransaction = this.db.transaction(['metadata'], 'readonly');
            const metadataStore = metadataTransaction.objectStore('metadata');

            await new Promise((resolve) => {
                const request = metadataStore.count();
                request.onsuccess = () => {
                    stats.metadata.count = request.result;
                    resolve();
                };
                request.onerror = () => resolve();
            });

            return stats;

        } catch (error) {
            console.error('Erro ao obter estatísticas do cache:', error);
            return null;
        }
    }

    /**
     * Limpa todo o cache
     */
    async clearAllCache() {
        if (!this.db) return false;

        try {
            const stores = ['thumbnails', 'metadata', 'files'];
            const transaction = this.db.transaction(stores, 'readwrite');

            const promises = stores.map(storeName => {
                return new Promise((resolve, reject) => {
                    const store = transaction.objectStore(storeName);
                    const request = store.clear();
                    request.onsuccess = () => resolve();
                    request.onerror = () => reject(request.error);
                });
            });

            await Promise.all(promises);
            console.log('Todo o cache foi limpo');
            return true;

        } catch (error) {
            console.error('Erro ao limpar cache:', error);
            return false;
        }
    }

    /**
     * Inicialização de background para otimização
     */
    startBackgroundOptimization() {
        // Limpeza automática a cada 30 minutos
        setInterval(() => {
            this.cleanupThumbnails();
        }, 30 * 60 * 1000);

        // Preload baseado em padrões de uso
        this.setupIntelligentPreload();
    }

    /**
     * Preload inteligente baseado em padrões
     */
    setupIntelligentPreload() {
        let lastScrollPosition = 0;
        let scrollDirection = 'down';

        window.addEventListener('scroll', debounce(() => {
            const currentPosition = window.pageYOffset;
            scrollDirection = currentPosition > lastScrollPosition ? 'down' : 'up';
            lastScrollPosition = currentPosition;

            // Preload thumbnails próximos baseado na direção do scroll
            if (scrollDirection === 'down') {
                this.preloadNearbyThumbnails();
            }
        }, 200));
    }

    /**
     * Preload de thumbnails próximos na viewport
     */
    async preloadNearbyThumbnails() {
        const visibleCards = document.querySelectorAll('.file-card:not([data-preloaded])');
        const viewport = {
            top: window.pageYOffset,
            bottom: window.pageYOffset + window.innerHeight
        };

        for (const card of visibleCards) {
            const rect = card.getBoundingClientRect();
            const elementTop = rect.top + window.pageYOffset;
            const elementBottom = elementTop + rect.height;

            // Preload se estiver próximo da viewport (200px de margem)
            if (elementTop < viewport.bottom + 200 && elementBottom > viewport.top - 200) {
                const fileId = card.dataset.fileId;
                if (fileId) {
                    card.setAttribute('data-preloaded', 'true');
                    this.preloadThumbnails([fileId]);
                }
            }
        }
    }
}

// Função debounce para otimização de eventos
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Inicialização global
window.cacheManager = new CacheManager();

// Auto-inicialização quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', async () => {
    try {
        await window.cacheManager.init();
        window.cacheManager.startBackgroundOptimization();
    } catch (error) {
        console.warn('Cache IndexedDB não disponível:', error);
        // Fallback para localStorage se IndexedDB falhar
    }
});