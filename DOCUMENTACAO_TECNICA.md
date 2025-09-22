# 📚 Documentação Técnica - Sistema de Acervo SEDUC

## 📋 Índice
1. [Visão Geral da Arquitetura](#arquitetura)
2. [APIs e Módulos](#apis)
3. [Configuração Avançada](#configuracao)
4. [Guia do Desenvolvedor](#desenvolvimento)
5. [Manual do Administrador](#administracao)
6. [Troubleshooting](#troubleshooting)

---

## 🏗️ Arquitetura {#arquitetura}

### Visão Geral
O sistema utiliza uma arquitetura **client-side** moderna com integração a serviços externos:

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Google APIs    │    │   GitHub Pages  │
│   (HTML/CSS/JS) │◄──►│   (Drive/OAuth)  │    │   (Hosting)     │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         ▲                                                ▲
         │              ┌──────────────────┐              │
         └─────────────►│   IndexedDB      │──────────────┘
                        │   (Cache Local)  │
                        └──────────────────┘
```

### Camadas do Sistema
- **Apresentação**: HTML5, CSS3, JavaScript ES6+
- **Lógica de Negócio**: Módulos JS especializados
- **Persistência**: Google Drive API + IndexedDB (cache)
- **Autenticação**: Google OAuth 2.0
- **Hospedagem**: GitHub Pages (CDN global)

---

## 🔌 APIs e Módulos {#apis}

### Módulos Principais

#### 1. **AuthManager** (`auth.js`)
Gerencia autenticação e sessões de usuário.

```javascript
// Métodos Principais
AuthManager.login()                    // Login com Google
AuthManager.logout()                   // Logout do sistema
AuthManager.getCurrentUser()           // Usuário atual
AuthManager.isAuthenticated()          // Status de autenticação
AuthManager.checkDomain(email)         // Valida domínio institucional

// Eventos
AuthManager.on('login', callback)      // Usuário logou
AuthManager.on('logout', callback)     // Usuário saiu
AuthManager.on('error', callback)      // Erro de autenticação
```

#### 2. **StorageManager** (`storage.js`)
Interface com Google Drive API para armazenamento.

```javascript
// Upload de Arquivos
StorageManager.uploadFile(file, metadata)
StorageManager.uploadMultiple(files, metadata)
StorageManager.getUploadProgress(uploadId)

// Busca e Download
StorageManager.searchFiles(query, filters)
StorageManager.downloadFile(fileId)
StorageManager.downloadMultiple(fileIds)
StorageManager.generateZip(criteria)

// Gerenciamento de Pastas
StorageManager.createFolder(name, parentId)
StorageManager.getFolderContents(folderId)
StorageManager.organizeFolders()

// Metadados
StorageManager.updateMetadata(fileId, metadata)
StorageManager.getFileMetadata(fileId)
```

#### 3. **CacheManager** (`cache.js`)
Sistema de cache com IndexedDB para performance.

```javascript
// Cache de Thumbnails
CacheManager.cacheThumbnail(fileId, blob)
CacheManager.getThumbnail(fileId)
CacheManager.preloadThumbnails(fileIds)

// Cache de Metadados
CacheManager.cacheMetadata(fileId, metadata)
CacheManager.getMetadata(fileId)

// Gerenciamento
CacheManager.getCacheStats()
CacheManager.clearAllCache()
CacheManager.cleanupCache()
```

#### 4. **NotificationSystem** (`notifications.js`)
Sistema completo de notificações push e email.

```javascript
// Notificações Push
NotificationSystem.notifyUploadSuccess(data)
NotificationSystem.notifyUploadError(data)
NotificationSystem.notifyStorageWarning(data)

// Relatórios Automáticos
NotificationSystem.scheduleWeeklyReport()
NotificationSystem.generateWeeklyReport()

// Configuração
NotificationSystem.setupEmailService()
NotificationSystem.setupPushSubscription()
```

#### 5. **MobileEnhancer** (`mobile.js`)
Otimizações e gestos para dispositivos móveis.

```javascript
// Gestos Touch
MobileEnhancer.setupTouchGestures()
MobileEnhancer.handleCardSwipe(card, direction)
MobileEnhancer.handleDoubleTap(element)

// PWA Features
MobileEnhancer.setupPullToRefresh()
MobileEnhancer.setupFastClick()
MobileEnhancer.setupLazyLoading()

// Otimizações
MobileEnhancer.optimizeViewport()
MobileEnhancer.setupServiceWorker()
```

---

## ⚙️ Configuração Avançada {#configuracao}

### Arquivo `config.js`

```javascript
const config = {
    // === GOOGLE API (OBRIGATÓRIO) ===
    GOOGLE_CLIENT_ID: 'SEU_CLIENT_ID.apps.googleusercontent.com',
    GOOGLE_API_KEY: 'SUA_API_KEY',
    
    // === CONFIGURAÇÕES DE DOMÍNIO ===
    ALLOWED_DOMAIN: 'aranda.ce.gov.br',
    ADMIN_EMAILS: [
        'admin@aranda.ce.gov.br',
        'secretario@aranda.ce.gov.br'
    ],
    
    // === LIMITES DE ARQUIVO ===
    MAX_FILE_SIZE: 50 * 1024 * 1024,        // 50MB por arquivo
    MAX_UPLOAD_SIZE: 500 * 1024 * 1024,     // 500MB por sessão
    ALLOWED_TYPES: [
        'image/jpeg', 'image/png', 'image/gif', 'image/webp',
        'video/mp4', 'video/avi', 'video/mov', 'video/wmv'
    ],
    
    // === CACHE E PERFORMANCE ===
    CACHE_EXPIRY: 7 * 24 * 60 * 60 * 1000,  // 7 dias
    PRELOAD_DISTANCE: 200,                   // Pixels para preload
    PAGINATION_SIZE: 24,                     // Itens por página
    
    // === PWA ===
    ENABLE_PUSH_NOTIFICATIONS: true,
    VAPID_PUBLIC_KEY: 'SUA_VAPID_KEY',       // Para push notifications
    
    // === DEBUG ===
    DEBUG: location.hostname === 'localhost',
    LOG_LEVEL: 'info'
};
```

### Variáveis de Ambiente (GitHub Pages)

Configure no GitHub Settings > Secrets:

```bash
GOOGLE_CLIENT_ID=seu_client_id
GOOGLE_API_KEY=sua_api_key
VAPID_PUBLIC_KEY=sua_vapid_key
VAPID_PRIVATE_KEY=sua_vapid_private_key
```

### Service Worker Configuração

```javascript
// sw.js - Personalização
const CACHE_NAME = 'seduc-acervo-v1.0.0';        // Versão do cache
const STATIC_CACHE_SIZE = 100 * 1024 * 1024;     // Tamanho máximo cache estático
const DYNAMIC_CACHE_SIZE = 200 * 1024 * 1024;    // Tamanho máximo cache dinâmico
const CACHE_EXPIRY_DAYS = 7;                     // Dias para expirar cache
```

---

## 👩‍💻 Guia do Desenvolvedor {#desenvolvimento}

### Estrutura de Desenvolvimento

```bash
# Instalar servidor local
npm install -g http-server

# Rodar localmente
http-server . -p 8000 -c-1

# Ou com Python
python -m http.server 8000

# Ou com Node.js
npx serve . -p 8000
```

### Workflow de Desenvolvimento

1. **Configuração Local**:
   ```bash
   git clone https://github.com/seu-usuario/smegalery.git
   cd smegalery
   cp assets/js/config.js.example assets/js/config.js
   # Editar config.js com suas credenciais de teste
   ```

2. **Desenvolvimento**:
   ```bash
   # Criar nova feature
   git checkout -b feature/nova-funcionalidade
   
   # Desenvolver e testar
   http-server . -p 8000
   
   # Commit e push
   git commit -m "feat: adicionar nova funcionalidade"
   git push origin feature/nova-funcionalidade
   ```

3. **Deploy**:
   ```bash
   # Merge para main
   git checkout main
   git merge feature/nova-funcionalidade
   git push origin main
   # GitHub Pages atualiza automaticamente
   ```

### Convenções de Código

#### JavaScript
```javascript
// Usar camelCase para variáveis e funções
const userName = 'João Silva';
function getUserData() { }

// Usar PascalCase para classes
class FileManager { }

// Usar UPPER_SNAKE_CASE para constantes
const MAX_FILE_SIZE = 50000000;

// Async/await preferível a Promises
async function uploadFile(file) {
    try {
        const result = await storageManager.upload(file);
        return result;
    } catch (error) {
        console.error('Upload failed:', error);
        throw error;
    }
}
```

#### CSS
```css
/* Usar BEM methodology */
.file-card { }
.file-card__title { }
.file-card__title--highlighted { }

/* Usar custom properties para cores */
:root {
    --primary-color: #3182ce;
    --secondary-color: #718096;
}

/* Mobile-first responsive design */
.container {
    width: 100%;
}

@media (min-width: 768px) {
    .container {
        max-width: 1200px;
    }
}
```

### Testing

```javascript
// Testes unitários básicos
function testAuthManager() {
    console.assert(typeof AuthManager.login === 'function');
    console.assert(typeof AuthManager.logout === 'function');
    console.log('✓ AuthManager tests passed');
}

// Testes de integração
async function testFileUpload() {
    const testFile = new File(['test'], 'test.txt');
    const result = await StorageManager.uploadFile(testFile, {
        escola: 'Teste',
        evento: 'Teste'
    });
    console.assert(result.success === true);
    console.log('✓ File upload test passed');
}

// Executar testes
if (config.DEBUG) {
    testAuthManager();
    testFileUpload();
}
```

---

## 👨‍💼 Manual do Administrador {#administracao}

### Configuração Inicial

#### 1. Google Cloud Console

```bash
1. Criar projeto no Google Cloud Console
2. Ativar APIs:
   - Google Drive API
   - Google+ API (OAuth)
3. Configurar OAuth Consent Screen:
   - Tipo: Interno
   - Domínio: aranda.ce.gov.br
4. Criar credenciais OAuth 2.0
5. Criar API Key (restrita ao domínio)
```

#### 2. GitHub Pages Setup

```bash
1. Fork do repositório
2. Settings > Pages > Source: main branch
3. Settings > Secrets > Adicionar:
   - GOOGLE_CLIENT_ID
   - GOOGLE_API_KEY
4. Testar acesso: https://seu-usuario.github.io/repositorio/
```

### Gerenciamento de Usuários

#### Adicionar Usuário Admin
```javascript
// No console do navegador (logado como admin)
const admins = loadFromLocalStorage('admin_users', []);
admins.push('novo.admin@aranda.ce.gov.br');
saveToLocalStorage('admin_users', admins);
```

#### Remover Usuário
```javascript
// Revogar acesso (se necessário bloquear usuário específico)
const blockedUsers = loadFromLocalStorage('blocked_users', []);
blockedUsers.push('usuario@aranda.ce.gov.br');
saveToLocalStorage('blocked_users', blockedUsers);
```

### Monitoramento e Relatórios

#### Métricas Principais
- **Usuários Ativos**: Dashboard > Usuários (30 dias)
- **Armazenamento**: Google Drive Console
- **Performance**: Chrome DevTools > Lighthouse
- **Erros**: Console do navegador

#### Relatórios Automáticos
```javascript
// Configurar relatórios semanais
notificationSystem.scheduleWeeklyReport();

// Relatório manual
const reportData = await app.generateReport('monthly');
exportToCSV(reportData, 'relatorio-mensal.csv');
```

### Backup e Recuperação

#### Backup Manual
```bash
# Dados do Google Drive (automático)
# Configurações locais:
```

```javascript
// Exportar todas as configurações
const backupData = {
    config: config,
    schools: loadFromLocalStorage('seduc_escolas', []),
    programs: loadFromLocalStorage('seduc_programas', []),
    users: loadFromLocalStorage('registered_users', [])
};

downloadFile(JSON.stringify(backupData, null, 2), 'backup-seduc.json');
```

#### Restauração
```javascript
// Importar configurações de backup
const input = document.createElement('input');
input.type = 'file';
input.accept = '.json';
input.onchange = async (e) => {
    const file = e.target.files[0];
    const text = await file.text();
    const backupData = JSON.parse(text);
    
    // Restaurar dados
    Object.entries(backupData).forEach(([key, value]) => {
        saveToLocalStorage(key, value);
    });
    
    location.reload();
};
input.click();
```

### Manutenção

#### Limpeza de Cache
```bash
# Usuários finais
Configurações > Limpar Cache Local

# Administradores (via console)
await cacheManager.clearAllCache();
localStorage.clear();
location.reload();
```

#### Atualização do Sistema
```bash
# GitHub Pages atualiza automaticamente
# Para forçar atualização:
git tag v1.0.1
git push origin v1.0.1

# Limpar cache dos usuários
# Incrementar versão no config.js
```

---

## 🔧 Troubleshooting {#troubleshooting}

### Problemas Comuns

#### 1. "API key not valid"
```bash
Causa: API Key incorreta ou não configurada
Solução:
1. Verificar config.js
2. Confirmar restrições no Google Cloud Console
3. Aguardar propagação (até 5 minutos)
```

#### 2. "Invalid client"
```bash
Causa: Client ID OAuth incorreto
Solução:
1. Verificar GOOGLE_CLIENT_ID no config.js
2. Confirmar domínio nas origens autorizadas
3. Verificar tela de consentimento OAuth
```

#### 3. Files não aparecem
```bash
Causa: Problemas na Google Drive API
Solução:
1. Verificar permissões da pasta no Drive
2. Limpar cache: cacheManager.clearAllCache()
3. Verificar quotas da API no Google Cloud Console
```

#### 4. Upload falha
```bash
Causa: Múltiplas possibilidades
Debug:
1. Abrir DevTools (F12)
2. Verificar Console por erros
3. Network tab para status HTTP
4. Verificar tamanho do arquivo
```

#### 5. Performance lenta
```bash
Otimizações:
1. Limpar cache antigo
2. Reduzir itens por página
3. Verificar conexão de internet
4. Usar Chrome/Edge (melhor suporte PWA)
```

### Debug Mode

Ativar debug no `config.js`:
```javascript
const config = {
    DEBUG: true,
    LOG_LEVEL: 'debug'
};
```

Ferramentas de debug disponíveis:
```javascript
// No console do navegador
debugUtils.getStorageData();      // Ver dados localStorage
debugUtils.clearStorage();        // Limpar tudo
debugUtils.simulateError();       // Testar tratamento de erro
```

### Logs e Monitoramento

```javascript
// Habilitar logs detalhados
config.DEBUG = true;

// Ver logs em tempo real
console.log('Sistema iniciado:', new Date());
```

### Contato para Suporte

- **Email**: suporte@seduc.aranda.ce.gov.br
- **Telefone**: (85) 0000-0000
- **GitHub Issues**: Para problemas técnicos
- **Documentação**: Este arquivo README

---

**Documentação atualizada em: Dezembro 2024**  
**Versão do Sistema: 1.0.0**  
**Compatibilidade: Chrome 88+, Firefox 85+, Safari 14+, Edge 88+**