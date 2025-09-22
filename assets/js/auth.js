// Sistema de Autenticação
class AuthManager {
    constructor() {
        this.currentUser = null;
        this.isAuthenticated = false;
        this.googleAuth = null;
        this.sessionTimeout = null;
        
        this.init();
    }
    
    init() {
        // Verificar se já existe sessão ativa
        this.checkExistingSession();
        
        // Inicializar Google API
        this.initGoogleAPI();
        
        // Configurar event listeners
        this.setupEventListeners();
        
        // Configurar timeout da sessão
        this.setupSessionTimeout();
    }
    
    async initGoogleAPI() {
        try {
            if (typeof gapi !== 'undefined') {
                await new Promise((resolve) => gapi.load('auth2', resolve));
                
                this.googleAuth = gapi.auth2.init({
                    client_id: CONFIG.GOOGLE.CLIENT_ID,
                    scope: CONFIG.GOOGLE.SCOPES
                });
                
                console.log('Google API inicializado');
            }
        } catch (error) {
            console.error('Erro ao inicializar Google API:', error);
        }
    }
    
    setupEventListeners() {
        // Login com Google
        const googleLoginBtn = document.getElementById('google-login-btn');
        if (googleLoginBtn) {
            googleLoginBtn.addEventListener('click', () => this.loginWithGoogle());
        }
        
        // Login com formulário
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleFormLogin(e));
        }
        
        // Logout
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }
        
        // User menu toggle
        const userInfo = document.getElementById('user-info');
        const userDropdown = document.getElementById('user-dropdown');
        if (userInfo && userDropdown) {
            userInfo.addEventListener('click', () => {
                userInfo.classList.toggle('active');
                userDropdown.classList.toggle('show');
            });
            
            // Fechar dropdown ao clicar fora
            document.addEventListener('click', (e) => {
                if (!userInfo.contains(e.target) && !userDropdown.contains(e.target)) {
                    userInfo.classList.remove('active');
                    userDropdown.classList.remove('show');
                }
            });
        }
    }
    
    checkExistingSession() {
        const userData = localStorage.getItem(CONFIG.STORAGE_KEYS.USER_DATA);
        const authToken = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
        
        if (userData && authToken) {
            try {
                this.currentUser = JSON.parse(userData);
                
                // Verificar se o token não expirou
                const tokenData = JSON.parse(atob(authToken.split('.')[1]));
                const currentTime = Date.now() / 1000;
                
                if (tokenData.exp > currentTime) {
                    this.isAuthenticated = true;
                    this.showMainApp();
                    this.updateUserDisplay();
                } else {
                    this.clearSession();
                }
            } catch (error) {
                console.error('Erro ao verificar sessão:', error);
                this.clearSession();
            }
        }
    }
    
    async loginWithGoogle() {
        try {
            if (!this.googleAuth) {
                throw new Error('Google Auth não inicializado');
            }
            
            const authInstance = this.googleAuth.signIn();
            const googleUser = await authInstance;
            
            const profile = googleUser.getBasicProfile();
            const email = profile.getEmail();
            
            // Verificar domínio institucional
            if (CONFIG.isDevelopment() || this.isValidInstitutionalEmail(email)) {
                const userData = {
                    id: profile.getId(),
                    name: profile.getName(),
                    email: email,
                    picture: profile.getImageUrl(),
                    papel: 'servidor_tecnico',
                    loginMethod: 'google',
                    loginTime: new Date().toISOString()
                };
                
                await this.completeLogin(userData, googleUser.getAuthResponse().id_token);
            } else {
                throw new Error('E-mail deve ser do domínio institucional');
            }
            
        } catch (error) {
            console.error('Erro no login Google:', error);
            this.showError(CONFIG.MESSAGES.AUTH.LOGIN_ERROR);
        }
    }
    
    async handleFormLogin(event) {
        event.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        
        try {
            // Validar domínio institucional
            if (!CONFIG.isDevelopment() && !this.isValidInstitutionalEmail(email)) {
                throw new Error('E-mail deve ser do domínio institucional');
            }
            
            // Simular autenticação (em produção, usar API real)
            const userData = await this.authenticateUser(email, password);
            
            if (userData) {
                const token = this.generateSessionToken(userData);
                await this.completeLogin(userData, token);
            } else {
                throw new Error('Credenciais inválidas');
            }
            
        } catch (error) {
            console.error('Erro no login:', error);
            this.showError(error.message || CONFIG.MESSAGES.AUTH.LOGIN_ERROR);
        }
    }
    
    async authenticateUser(email, password) {
        // Simular chamada à API de autenticação
        // Em produção, fazer requisição real ao backend
        
        return new Promise((resolve) => {
            setTimeout(() => {
                // Lista de usuários demo (remover em produção)
                const demoUsers = [
                    {
                        id: 'user1',
                        name: 'João Silva',
                        email: 'joao@arandá.ce.gov.br',
                        password: '123456',
                        papel: 'servidor_tecnico'
                    },
                    {
                        id: 'user2', 
                        name: 'Maria Santos',
                        email: 'maria@arandá.ce.gov.br',
                        password: '123456',
                        papel: 'servidor_tecnico'
                    }
                ];
                
                const user = demoUsers.find(u => u.email === email && u.password === password);
                
                if (user) {
                    const { password, ...userData } = user;
                    resolve({
                        ...userData,
                        loginMethod: 'form',
                        loginTime: new Date().toISOString()
                    });
                } else {
                    resolve(null);
                }
            }, 1000);
        });
    }
    
    async completeLogin(userData, token) {
        this.currentUser = userData;
        this.isAuthenticated = true;
        
        // Salvar dados da sessão
        localStorage.setItem(CONFIG.STORAGE_KEYS.USER_DATA, JSON.stringify(userData));
        localStorage.setItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN, token);
        
        // Mostrar aplicação principal
        this.showMainApp();
        this.updateUserDisplay();
        
        // Inicializar outros módulos
        if (window.storageManager) {
            await window.storageManager.init();
        }
        
        // Carregar dados iniciais
        this.loadInitialData();
        
        this.showSuccess(CONFIG.MESSAGES.AUTH.LOGIN_SUCCESS);
    }
    
    logout() {
        // Logout do Google se necessário
        if (this.googleAuth && this.currentUser?.loginMethod === 'google') {
            this.googleAuth.signOut();
        }
        
        this.clearSession();
        this.showLoginScreen();
        
        this.showSuccess(CONFIG.MESSAGES.AUTH.LOGOUT_SUCCESS);
    }
    
    clearSession() {
        this.currentUser = null;
        this.isAuthenticated = false;
        
        // Limpar storage
        localStorage.removeItem(CONFIG.STORAGE_KEYS.USER_DATA);
        localStorage.removeItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
        localStorage.removeItem(CONFIG.STORAGE_KEYS.CACHE);
        
        // Limpar timeout
        if (this.sessionTimeout) {
            clearTimeout(this.sessionTimeout);
        }
    }
    
    setupSessionTimeout() {
        if (this.sessionTimeout) {
            clearTimeout(this.sessionTimeout);
        }
        
        this.sessionTimeout = setTimeout(() => {
            this.showError(CONFIG.MESSAGES.AUTH.SESSION_EXPIRED);
            this.logout();
        }, CONFIG.APP.SESSION_TIMEOUT);
    }
    
    isValidInstitutionalEmail(email) {
        return email.endsWith(CONFIG.APP.DOMAIN_RESTRICTION) || 
               email.endsWith('@gmail.com') || // Para testes
               CONFIG.isDevelopment();
    }
    
    generateSessionToken(userData) {
        // Simular JWT token (em produção, vem do backend)
        const header = { alg: 'HS256', typ: 'JWT' };
        const payload = {
            sub: userData.id,
            email: userData.email,
            papel: userData.papel,
            iat: Math.floor(Date.now() / 1000),
            exp: Math.floor(Date.now() / 1000) + (8 * 60 * 60) // 8 horas
        };
        
        const encodedHeader = btoa(JSON.stringify(header));
        const encodedPayload = btoa(JSON.stringify(payload));
        
        return `${encodedHeader}.${encodedPayload}.fake-signature`;
    }
    
    showLoginScreen() {
        document.getElementById('loading-overlay').style.display = 'none';
        document.getElementById('login-screen').style.display = 'flex';
        document.getElementById('main-app').style.display = 'none';
    }
    
    showMainApp() {
        document.getElementById('loading-overlay').style.display = 'none';
        document.getElementById('login-screen').style.display = 'none';
        document.getElementById('main-app').style.display = 'flex';
    }
    
    updateUserDisplay() {
        const userNameEl = document.getElementById('user-name');
        if (userNameEl && this.currentUser) {
            userNameEl.textContent = this.currentUser.name;
        }
        
        // Atualizar foto do perfil se disponível
        if (this.currentUser?.picture) {
            const userIcon = document.querySelector('.user-info i:first-child');
            if (userIcon) {
                userIcon.outerHTML = `<img src="${this.currentUser.picture}" alt="Perfil" style="width: 24px; height: 24px; border-radius: 50%;">`;
            }
        }
    }
    
    async loadInitialData() {
        try {
            // Carregar estatísticas iniciais
            if (window.app) {
                await window.app.loadDashboardStats();
            }
        } catch (error) {
            console.error('Erro ao carregar dados iniciais:', error);
        }
    }
    
    showError(message) {
        // Implementar sistema de notificações
        console.error(message);
        alert(message); // Substituir por toast/notification em produção
    }
    
    showSuccess(message) {
        // Implementar sistema de notificações
        console.log(message);
        // Substituir por toast/notification em produção
    }
    
    getCurrentUser() {
        return this.currentUser;
    }
    
    isUserAuthenticated() {
        return this.isAuthenticated;
    }
    
    getAuthToken() {
        return localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
    }
}

// Inicializar quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    window.authManager = new AuthManager();
});