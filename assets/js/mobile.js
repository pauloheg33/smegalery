/**
 * Sistema de Gestos Touch e Otimizações Mobile
 * Sistema de Acervo Fotográfico - SEDUC Ararendá/CE
 */

class MobileEnhancer {
    constructor() {
        this.touchStartX = 0;
        this.touchStartY = 0;
        this.touchEndX = 0;
        this.touchEndY = 0;
        this.isScrolling = false;
        this.lastTap = 0;
        this.modalStack = [];
        this.init();
    }

    init() {
        this.detectMobile();
        this.setupTouchGestures();
        this.setupMobileOptimizations();
        this.setupPullToRefresh();
        this.setupFastClick();
    }

    /**
     * Detecta se é dispositivo móvel
     */
    detectMobile() {
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        const isTouch = 'ontouchstart' in window;
        
        if (isMobile || isTouch) {
            document.body.classList.add('mobile-device');
            this.isMobile = true;
            
            // Configurações específicas para mobile
            this.setupMobileCSS();
        }
    }

    /**
     * Configurações CSS específicas para mobile
     */
    setupMobileCSS() {
        const style = document.createElement('style');
        style.textContent = `
            /* Otimizações Mobile */
            .mobile-device {
                -webkit-overflow-scrolling: touch;
                -webkit-tap-highlight-color: transparent;
                -webkit-touch-callout: none;
            }
            
            .mobile-device .file-card {
                transition: transform 0.2s ease;
            }
            
            .mobile-device .file-card:active {
                transform: scale(0.98);
            }
            
            .mobile-device .btn {
                min-height: 44px; /* Área mínima de toque iOS */
                min-width: 44px;
            }
            
            .mobile-device .modal-content {
                margin: 10px;
                max-width: calc(100vw - 20px);
                max-height: calc(100vh - 20px);
            }
            
            .mobile-device .acervo-grid {
                gap: 8px;
                padding: 8px;
            }
            
            .mobile-device .sidebar {
                transform: translateX(-100%);
                transition: transform 0.3s ease;
            }
            
            .mobile-device .sidebar.open {
                transform: translateX(0);
            }
            
            .mobile-device .sidebar-backdrop {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.5);
                z-index: 999;
                opacity: 0;
                visibility: hidden;
                transition: all 0.3s ease;
            }
            
            .mobile-device .sidebar-backdrop.active {
                opacity: 1;
                visibility: visible;
            }
            
            /* Pull to refresh */
            .pull-to-refresh {
                position: relative;
                overflow: hidden;
            }
            
            .pull-indicator {
                position: absolute;
                top: -50px;
                left: 50%;
                transform: translateX(-50%);
                width: 40px;
                height: 40px;
                background: var(--primary-color);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                transition: top 0.3s ease;
            }
            
            .pull-indicator.active {
                top: 20px;
            }
            
            /* Swipe indicators */
            .swipe-indicator {
                position: fixed;
                top: 50%;
                transform: translateY(-50%);
                width: 60px;
                height: 60px;
                background: rgba(255, 255, 255, 0.9);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 24px;
                opacity: 0;
                transition: opacity 0.3s ease;
                pointer-events: none;
                z-index: 1000;
            }
            
            .swipe-indicator.left {
                left: 20px;
            }
            
            .swipe-indicator.right {
                right: 20px;
            }
            
            .swipe-indicator.active {
                opacity: 1;
            }
            
            /* Toast notifications para mobile */
            @media (max-width: 768px) {
                .notifications-container {
                    bottom: 20px;
                    top: auto;
                    left: 20px;
                    right: 20px;
                }
                
                .notification {
                    margin-bottom: 10px;
                    border-radius: 12px;
                    padding: 16px;
                    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
                }
                
                .upload-progress {
                    position: fixed;
                    bottom: 20px;
                    left: 20px;
                    right: 20px;
                    z-index: 1001;
                }
            }
        `;
        document.head.appendChild(style);
    }

    /**
     * Configurar gestos touch
     */
    setupTouchGestures() {
        // Swipe em cards para ações rápidas
        document.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: true });
        document.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
        document.addEventListener('touchend', this.handleTouchEnd.bind(this), { passive: true });

        // Duplo toque para zoom/modal
        document.addEventListener('touchend', this.handleDoubleTap.bind(this), { passive: true });

        // Gestos no modal de imagem
        this.setupModalGestures();
    }

    handleTouchStart(e) {
        this.touchStartX = e.changedTouches[0].screenX;
        this.touchStartY = e.changedTouches[0].screenY;
        this.isScrolling = false;
    }

    handleTouchMove(e) {
        if (!this.touchStartX || !this.touchStartY) return;

        const touchCurrentX = e.changedTouches[0].screenX;
        const touchCurrentY = e.changedTouches[0].screenY;

        const diffX = this.touchStartX - touchCurrentX;
        const diffY = this.touchStartY - touchCurrentY;

        // Determinar se é scroll vertical
        if (Math.abs(diffY) > Math.abs(diffX)) {
            this.isScrolling = true;
        }

        // Swipe horizontal em cards
        if (!this.isScrolling && Math.abs(diffX) > 50) {
            const card = e.target.closest('.file-card');
            if (card) {
                this.handleCardSwipe(card, diffX > 0 ? 'left' : 'right');
            }
        }

        // Swipe para abrir/fechar sidebar
        if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 100) {
            if (this.touchStartX < 50 && diffX < 0) {
                // Swipe da borda esquerda para abrir sidebar
                this.openSidebar();
            } else if (diffX > 0 && document.querySelector('.sidebar.open')) {
                // Swipe para fechar sidebar
                this.closeSidebar();
            }
        }
    }

    handleTouchEnd(e) {
        this.touchEndX = e.changedTouches[0].screenX;
        this.touchEndY = e.changedTouches[0].screenY;
        
        // Reset swipe indicators
        document.querySelectorAll('.swipe-indicator').forEach(indicator => {
            indicator.classList.remove('active');
        });
    }

    /**
     * Duplo toque para abrir modal
     */
    handleDoubleTap(e) {
        const now = new Date().getTime();
        const timeSince = now - this.lastTap;

        if (timeSince < 300 && timeSince > 0) {
            const card = e.target.closest('.file-card');
            if (card) {
                e.preventDefault();
                this.openFileModal(card);
            }
        }

        this.lastTap = now;
    }

    /**
     * Swipe em cards
     */
    handleCardSwipe(card, direction) {
        const fileId = card.dataset.fileId;
        
        if (direction === 'left') {
            // Swipe left: adicionar aos favoritos ou download
            this.showSwipeIndicator('right', 'fas fa-download');
            if (fileId) {
                this.downloadFile(fileId);
            }
        } else {
            // Swipe right: adicionar à seleção
            this.showSwipeIndicator('left', 'fas fa-check');
            if (fileId) {
                this.toggleFileSelection(fileId);
            }
        }
    }

    /**
     * Mostrar indicador de swipe
     */
    showSwipeIndicator(side, icon) {
        let indicator = document.querySelector(`.swipe-indicator.${side}`);
        
        if (!indicator) {
            indicator = document.createElement('div');
            indicator.className = `swipe-indicator ${side}`;
            document.body.appendChild(indicator);
        }

        indicator.innerHTML = `<i class="${icon}"></i>`;
        indicator.classList.add('active');

        setTimeout(() => {
            indicator.classList.remove('active');
        }, 1500);
    }

    /**
     * Pull to refresh
     */
    setupPullToRefresh() {
        const mainContent = document.querySelector('.main-content');
        if (!mainContent) return;

        let startY = 0;
        let currentY = 0;
        let isPulling = false;

        // Adicionar indicador
        const indicator = document.createElement('div');
        indicator.className = 'pull-indicator';
        indicator.innerHTML = '<i class="fas fa-sync-alt"></i>';
        mainContent.appendChild(indicator);

        mainContent.addEventListener('touchstart', (e) => {
            if (mainContent.scrollTop === 0) {
                startY = e.touches[0].pageY;
                isPulling = true;
            }
        }, { passive: true });

        mainContent.addEventListener('touchmove', (e) => {
            if (!isPulling) return;

            currentY = e.touches[0].pageY;
            const pullDistance = currentY - startY;

            if (pullDistance > 0 && pullDistance < 100) {
                e.preventDefault();
                indicator.style.top = `${-50 + pullDistance}px`;
                
                if (pullDistance > 70) {
                    indicator.classList.add('active');
                    indicator.innerHTML = '<i class="fas fa-sync-alt fa-spin"></i>';
                }
            }
        }, { passive: false });

        mainContent.addEventListener('touchend', (e) => {
            if (!isPulling) return;

            const pullDistance = currentY - startY;

            if (pullDistance > 70) {
                // Trigger refresh
                this.refreshCurrentPage();
            }

            // Reset
            indicator.style.top = '-50px';
            indicator.classList.remove('active');
            indicator.innerHTML = '<i class="fas fa-sync-alt"></i>';
            isPulling = false;
        });
    }

    /**
     * Fast click (remover delay de 300ms)
     */
    setupFastClick() {
        if (!this.isMobile) return;

        document.addEventListener('touchend', (e) => {
            const element = e.target;
            
            if (element.tagName === 'BUTTON' || 
                element.classList.contains('btn') || 
                element.closest('.btn')) {
                
                const now = Date.now();
                if (now - (element.lastClick || 0) < 300) return;
                
                element.lastClick = now;
                
                // Trigger click imediatamente
                setTimeout(() => {
                    element.click();
                }, 0);
            }
        });
    }

    /**
     * Gestos no modal de visualização
     */
    setupModalGestures() {
        document.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            if (modal && modal.querySelector('.file-preview')) {
                this.setupModalSwipe(modal);
            }
        });
    }

    setupModalSwipe(modal) {
        const preview = modal.querySelector('.file-preview');
        if (!preview) return;

        let startX = 0;
        let currentFile = modal.dataset.currentFile;

        preview.addEventListener('touchstart', (e) => {
            startX = e.touches[0].pageX;
        }, { passive: true });

        preview.addEventListener('touchend', (e) => {
            const endX = e.changedTouches[0].pageX;
            const diffX = startX - endX;

            if (Math.abs(diffX) > 100) {
                if (diffX > 0) {
                    // Swipe left: próximo arquivo
                    this.navigateModal('next');
                } else {
                    // Swipe right: arquivo anterior
                    this.navigateModal('prev');
                }
            }
        });
    }

    /**
     * Navegação no modal
     */
    navigateModal(direction) {
        // Implementar navegação entre arquivos no modal
        if (window.app && window.app.currentFiles) {
            const currentIndex = window.app.currentFileIndex || 0;
            let newIndex;

            if (direction === 'next') {
                newIndex = (currentIndex + 1) % window.app.currentFiles.length;
            } else {
                newIndex = currentIndex - 1;
                if (newIndex < 0) newIndex = window.app.currentFiles.length - 1;
            }

            window.app.currentFileIndex = newIndex;
            const newFile = window.app.currentFiles[newIndex];
            this.updateModalContent(newFile);
        }
    }

    /**
     * Otimizações gerais para mobile
     */
    setupMobileOptimizations() {
        // Reduzir animações se preferência do sistema
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            document.body.classList.add('reduce-motion');
        }

        // Otimização de scroll
        if (CSS.supports('scroll-behavior', 'smooth')) {
            document.documentElement.style.scrollBehavior = 'smooth';
        }

        // Lazy loading para imagens em mobile
        if ('IntersectionObserver' in window) {
            this.setupLazyLoading();
        }

        // Service worker para cache em mobile
        if ('serviceWorker' in navigator) {
            this.setupServiceWorker();
        }

        // Otimização de viewport
        this.optimizeViewport();
    }

    /**
     * Lazy loading de imagens
     */
    setupLazyLoading() {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                        img.removeAttribute('data-src');
                        observer.unobserve(img);
                    }
                }
            });
        }, {
            rootMargin: '50px 0px',
            threshold: 0.1
        });

        // Observar todas as imagens com data-src
        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }

    /**
     * Service Worker básico
     */
    async setupServiceWorker() {
        try {
            const registration = await navigator.serviceWorker.register('/sw.js');
            console.log('Service Worker registrado:', registration);
        } catch (error) {
            console.log('Service Worker não disponível:', error);
        }
    }

    /**
     * Otimizar viewport para mobile
     */
    optimizeViewport() {
        // Prevenir zoom em inputs
        const inputs = document.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('focus', () => {
                const viewport = document.querySelector('meta[name="viewport"]');
                if (viewport) {
                    viewport.content = 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0';
                }
            });

            input.addEventListener('blur', () => {
                const viewport = document.querySelector('meta[name="viewport"]');
                if (viewport) {
                    viewport.content = 'width=device-width, initial-scale=1';
                }
            });
        });
    }

    /**
     * Métodos de utilidade
     */
    openSidebar() {
        const sidebar = document.querySelector('.sidebar');
        const backdrop = document.querySelector('.sidebar-backdrop') || this.createBackdrop();
        
        if (sidebar) {
            sidebar.classList.add('open');
            backdrop.classList.add('active');
        }
    }

    closeSidebar() {
        const sidebar = document.querySelector('.sidebar');
        const backdrop = document.querySelector('.sidebar-backdrop');
        
        if (sidebar) {
            sidebar.classList.remove('open');
            if (backdrop) backdrop.classList.remove('active');
        }
    }

    createBackdrop() {
        const backdrop = document.createElement('div');
        backdrop.className = 'sidebar-backdrop';
        backdrop.addEventListener('click', () => this.closeSidebar());
        document.body.appendChild(backdrop);
        return backdrop;
    }

    refreshCurrentPage() {
        if (window.app && window.app.currentPage) {
            notificationManager.info('Atualizando página...');
            
            setTimeout(() => {
                window.app.loadPage(window.app.currentPage);
                notificationManager.success('Página atualizada!');
            }, 1000);
        }
    }

    // Integração com outros sistemas
    toggleFileSelection(fileId) {
        if (window.acervoManager) {
            window.acervoManager.toggleFileSelection(fileId);
        }
    }

    downloadFile(fileId) {
        if (window.storageManager) {
            window.storageManager.downloadFile(fileId);
        }
    }

    openFileModal(card) {
        const fileId = card.dataset.fileId;
        if (fileId && window.app) {
            window.app.openFilePreview(fileId);
        }
    }

    updateModalContent(file) {
        // Implementar atualização do conteúdo do modal
        if (window.app) {
            window.app.updateFilePreview(file);
        }
    }
}

// Inicialização automática
document.addEventListener('DOMContentLoaded', () => {
    window.mobileEnhancer = new MobileEnhancer();
});