# 🚀 Guia de Deploy - Sistema SEDUC Ararendá

## 📋 Pré-requisitos

### Contas Necessárias
- [ ] **GitHub Account** (gratuito)
- [ ] **Google Cloud Console** (gratuito até 100 usuários/15GB)
- [ ] **Email institucional** @aranda.ce.gov.br (para admin)

### Conhecimentos Básicos
- [ ] Navegação no GitHub
- [ ] Edição básica de arquivos de texto
- [ ] Acesso ao Google Cloud Console

---

## ⚡ Quick Start (15 minutos)

### Passo 1: Fork do Repositório
```bash
1. Acesse: https://github.com/original-repo/smegalery
2. Clique em "Fork" (canto superior direito)
3. Confirme "Create fork"
```

### Passo 2: Configurar Google Cloud Console
```bash
1. Acesse: https://console.cloud.google.com/
2. Criar novo projeto: "SEDUC-Acervo-Aranda"
3. Ativar APIs necessárias:
   - Google Drive API
   - Google+ API (OAuth)
```

### Passo 3: Configurar OAuth
```bash
1. APIs e Serviços > Credenciais
2. "Configurar tela de consentimento OAuth"
3. Tipo: Interno
4. Nome do app: "SEDUC Acervo Ararendá"
5. Email do usuário: seu-email@aranda.ce.gov.br
6. Domínio autorizado: aranda.ce.gov.br
```

### Passo 4: Criar Credenciais
```bash
1. Credenciais > + Criar credenciais > ID do cliente OAuth 2.0
2. Tipo: Aplicação da Web
3. Nome: "SEDUC Acervo Web"
4. Origens autorizadas:
   - http://localhost:8000 (para testes)
   - https://SEU-USUARIO.github.io (produção)
5. Copiar Client ID
```

```bash
1. Credenciais > + Criar credenciais > Chave de API
2. Nome: "SEDUC Drive API Key"
3. Restringir chave > Sites (HTTP)
4. Adicionar URL: https://SEU-USUARIO.github.io/*
5. Copiar API Key
```

### Passo 5: Configurar GitHub Pages
```bash
1. Seu repositório > Settings
2. Pages > Source: Deploy from a branch
3. Branch: main / (root)
4. Save
```

### Passo 6: Configurar Secrets
```bash
1. Settings > Secrets and variables > Actions
2. New repository secret:
   - Nome: GOOGLE_CLIENT_ID
   - Valor: [Seu Client ID]
3. New repository secret:
   - Nome: GOOGLE_API_KEY
   - Valor: [Sua API Key]
```

### Passo 7: Editar Configuração
```bash
1. No GitHub, abrir: assets/js/config.js
2. Editar valores:
```

```javascript
const config = {
    GOOGLE_CLIENT_ID: 'SEU_CLIENT_ID.apps.googleusercontent.com',
    GOOGLE_API_KEY: 'SUA_API_KEY',
    ALLOWED_DOMAIN: 'aranda.ce.gov.br',
    ADMIN_EMAILS: [
        'secretario@aranda.ce.gov.br',
        'coordenador@aranda.ce.gov.br'
    ],
    DEBUG: false
};
```

### Passo 8: Teste Final
```bash
1. Aguardar 5-10 minutos (propagação)
2. Acessar: https://SEU-USUARIO.github.io/smegalery/
3. Testar login com email @aranda.ce.gov.br
4. Fazer upload de uma foto teste
```

---

## 🏗️ Deploy Detalhado

### 1. Preparação do Ambiente

#### Fork e Clone Local (Opcional)
```bash
# Se preferir desenvolvimento local
git clone https://github.com/SEU-USUARIO/smegalery.git
cd smegalery

# Servidor local para testes
npx serve . -p 8000
# Ou: python -m http.server 8000
```

#### Estrutura de Pastas
```
smegalery/
├── index.html                 # Página principal
├── manifest.json             # PWA manifest
├── sw.js                     # Service Worker
├── assets/
│   ├── css/
│   │   └── style.css         # Estilos principais
│   ├── js/
│   │   ├── config.js         # ⚠️ EDITAR ESTE ARQUIVO
│   │   ├── app.js           # Aplicação principal
│   │   ├── auth.js          # Autenticação
│   │   ├── storage.js       # Google Drive
│   │   ├── cache.js         # Cache IndexedDB
│   │   ├── mobile.js        # Mobile/PWA
│   │   └── notifications.js # Notificações
│   └── img/
│       └── icons/           # Ícones PWA
└── docs/
    ├── README.md
    └── DOCUMENTACAO_TECNICA.md
```

### 2. Configuração Google Cloud (Detalhada)

#### Criar Projeto
```bash
1. https://console.cloud.google.com/
2. Selecionar organização (se aplicável)
3. Novo Projeto:
   - Nome: "SEDUC Acervo Ararendá"
   - ID: seduc-acervo-aranda
   - Localização: Sem organização (ou sua)
```

#### Ativar APIs
```bash
1. Menu > APIs e serviços > Biblioteca
2. Pesquisar e ativar:
   - "Google Drive API"
   - "Google+ API" (para OAuth profile)
   - "Gmail API" (opcional, para notificações)
```

#### Configurar OAuth Consent Screen
```bash
1. APIs e serviços > Tela de consentimento OAuth
2. Tipo de usuário: Interno ✅
   (Apenas usuários da organização Google Workspace)
   
   OU: Externo (se não tiver G Suite)
   
3. Informações do aplicativo:
   - Nome: "SEDUC Acervo Fotográfico"
   - Email de suporte: secretario@aranda.ce.gov.br
   - Logotipo: (opcional) Upload do brasão da cidade
   
4. Domínios autorizados:
   - aranda.ce.gov.br
   
5. Escopos:
   - email
   - profile
   - https://www.googleapis.com/auth/drive.file
```

#### Criar Credenciais OAuth
```bash
1. Credenciais > + Criar credenciais > ID do cliente OAuth 2.0
2. Configurações:
   - Tipo: Aplicação da web
   - Nome: "SEDUC Web App"
   
3. Origens JavaScript autorizadas:
   - https://SEU-USUARIO.github.io
   - http://localhost:8000 (para testes)
   
4. URIs de redirecionamento autorizados:
   - https://SEU-USUARIO.github.io/smegalery/
   - http://localhost:8000/ (para testes)
   
5. COPIAR Client ID para usar depois
```

#### Criar API Key
```bash
1. Credenciais > + Criar credenciais > Chave de API
2. Nome: "SEDUC Drive API"
3. Restringir chave:
   - Restrições de API: Google Drive API
   - Restrições de sites: https://SEU-USUARIO.github.io/*
4. COPIAR API Key para usar depois
```

### 3. Configuração GitHub Pages

#### Ativar Pages
```bash
1. Repositório > Settings > Pages
2. Source: Deploy from a branch
3. Branch: main
4. Folder: / (root)
5. Save
```

#### Configurar Secrets
```bash
1. Settings > Secrets and variables > Actions
2. New repository secret (repetir para cada):

GOOGLE_CLIENT_ID:
valor: 1234567890-abc123.apps.googleusercontent.com

GOOGLE_API_KEY:
valor: AIzaSyC123abc456def789ghi012jkl345mno678

VAPID_PUBLIC_KEY: (opcional para push notifications)
valor: BCa123...

GITHUB_TOKEN: (geralmente já existe automaticamente)
```

### 4. Personalização

#### Editar config.js
```bash
1. Repositório > assets/js/config.js
2. Clicar em ✏️ (editar)
3. Modificar valores:
```

```javascript
const config = {
    // === CREDENCIAIS GOOGLE ===
    GOOGLE_CLIENT_ID: '1234567890-abc123.apps.googleusercontent.com',
    GOOGLE_API_KEY: 'AIzaSyC123abc456def789ghi012jkl345mno678',
    
    // === CONFIGURAÇÕES SEDUC ===
    ALLOWED_DOMAIN: 'aranda.ce.gov.br',
    ADMIN_EMAILS: [
        'secretario.educacao@aranda.ce.gov.br',
        'coordenador.pedagogico@aranda.ce.gov.br',
        'diretor.escola@aranda.ce.gov.br'
    ],
    
    // === ESCOLAS (personalize conforme sua rede) ===
    ESCOLAS_PREDEFINIDAS: [
        'Escola Municipal Dom Pedro I',
        'Escola Municipal Santos Dumont',
        'Escola Municipal José de Alencar',
        'EMEI Pequeno Príncipe',
        'EMEF Maria Montessori'
    ],
    
    // === PROGRAMAS E EVENTOS ===
    PROGRAMAS_PREDEFINIDOS: [
        'Mais Alfabetização',
        'Tempo de Aprender',
        'Escola Conectada',
        'Merenda Escolar',
        'Festa Junina',
        'Feira de Ciências',
        'Formatura',
        'Dia das Crianças',
        'Semana da Pátria'
    ],
    
    // === CONFIGURAÇÕES TÉCNICAS ===
    MAX_FILE_SIZE: 50 * 1024 * 1024,    // 50MB por arquivo
    ALLOWED_TYPES: [
        'image/jpeg', 'image/jpg', 'image/png', 
        'image/gif', 'image/webp',
        'video/mp4', 'video/mov', 'video/avi'
    ],
    
    DEBUG: false,  // true apenas para testes
    LOG_LEVEL: 'info'
};
```

#### Personalizar Visual
```bash
1. assets/css/style.css - Cores, fontes, layout
2. assets/img/ - Logotipos e ícones
3. manifest.json - Nome e descrição do app
```

### 5. Configuração Avançada PWA

#### Service Worker
O arquivo `sw.js` já está configurado, mas você pode personalizar:

```javascript
// sw.js - Personalização
const CACHE_NAME = 'seduc-acervo-v1.0.0';
const urlsToCache = [
    '/',
    '/assets/css/style.css',
    '/assets/js/app.js',
    // Adicionar recursos específicos
];
```

#### Manifest PWA
```javascript
// manifest.json
{
    "name": "SEDUC Acervo Ararendá",
    "short_name": "SEDUC Acervo",
    "description": "Sistema de Acervo Fotográfico da Secretaria de Educação",
    "start_url": "/",
    "display": "standalone",
    "background_color": "#ffffff",
    "theme_color": "#3182ce",
    "icons": [
        {
            "src": "assets/img/icons/icon-192x192.png",
            "sizes": "192x192",
            "type": "image/png"
        }
    ]
}
```

---

## ✅ Validação e Testes

### Checklist de Deploy
- [ ] ✅ GitHub Pages ativado e funcionando
- [ ] ✅ Google Cloud APIs ativadas
- [ ] ✅ OAuth configurado corretamente  
- [ ] ✅ API Key criada com restrições
- [ ] ✅ config.js atualizado com credenciais
- [ ] ✅ Domínio autorizado configurado
- [ ] ✅ Emails de admin definidos
- [ ] ✅ Sistema acessível via HTTPS

### Testes Funcionais
```bash
1. Acesso à aplicação:
   ✅ https://SEU-USUARIO.github.io/smegalery/
   
2. Login institucional:
   ✅ Email @aranda.ce.gov.br aceito
   ✅ Outros domínios rejeitados
   
3. Upload de arquivos:
   ✅ Imagem JPG/PNG funciona
   ✅ Vídeo MP4 funciona  
   ✅ Arquivo muito grande rejeitado
   ✅ Tipo não suportado rejeitado
   
4. Busca e filtros:
   ✅ Busca por escola funciona
   ✅ Filtro por data funciona
   ✅ Busca por programa funciona
   
5. Responsividade:
   ✅ Mobile funciona bem
   ✅ Tablet funciona bem
   ✅ Desktop funciona bem
   
6. PWA:
   ✅ Pode ser instalado no celular
   ✅ Funciona offline (recursos já carregados)
   ✅ Cache local funciona
```

### Teste de Performance
```bash
1. Lighthouse (Chrome DevTools):
   - Performance: > 90
   - Accessibility: > 95
   - Best Practices: > 95
   - SEO: > 90
   - PWA: > 95

2. Teste de velocidade:
   - Primeiro carregamento: < 3s
   - Navegação subsequente: < 1s
   - Upload arquivo 10MB: < 30s
```

---

## 🛠️ Manutenção

### Updates Regulares
```bash
# A cada 3-6 meses
1. Verificar quotas Google Cloud Console
2. Renovar API Keys (se necessário)
3. Atualizar lista de escolas/programas
4. Revisar emails de administradores
5. Backup das configurações
```

### Monitoramento
```bash
# Métricas importantes
1. Google Cloud Console > Quotas
   - Requests por dia: monitorar uso
   - Storage: acompanhar crescimento
   
2. GitHub Repository > Traffic
   - Visitantes únicos
   - Visualizações de página
   
3. Google Drive > Cotas
   - Espaço usado vs disponível
```

### Backup
```bash
# Configurações (manual)
1. Copiar config.js para local seguro
2. Exportar lista de usuários cadastrados
3. Documentar credenciais em local seguro

# Arquivos (automático via Google Drive)
- Todos os uploads ficam seguros no Google Drive
- Google faz backup automático
- Recomendado: organizar pastas periodicamente
```

---

## 🆘 Suporte e Troubleshooting

### Problemas Comuns

#### "Erro de autenticação"
```bash
Verificar:
1. Client ID correto no config.js
2. Domínio autorizado no Google Cloud
3. Tela de consentimento configurada
4. Cache do navegador (Ctrl+F5)
```

#### "API key não válida"
```bash
Verificar:
1. API Key correta no config.js
2. APIs ativadas no Google Cloud
3. Restrições da API Key (domínio)
4. Aguardar 5-10min para propagação
```

#### "Não consigo fazer upload"
```bash
Verificar:
1. Tamanho do arquivo (< 50MB)
2. Tipo de arquivo permitido
3. Conexão com internet estável
4. Permissões do Google Drive
```

### Contatos para Suporte

**Suporte Técnico:**
- 📧 ti@aranda.ce.gov.br
- 📱 (85) XXXX-XXXX

**Suporte Pedagógico:**
- 📧 secretario.educacao@aranda.ce.gov.br  
- 📱 (85) XXXX-XXXX

**Issues no GitHub:**
- 🐛 Para bugs: https://github.com/SEU-USUARIO/smegalery/issues
- 💡 Para sugestões: https://github.com/SEU-USUARIO/smegalery/discussions

---

## 📈 Próximos Passos

### Funcionalidades Futuras
- [ ] Integração com WhatsApp Business
- [ ] Relatórios automáticos em PDF
- [ ] QR Code para acesso rápido
- [ ] Integração com sistema de gestão escolar
- [ ] App nativo Android/iOS

### Customizações Possíveis
- [ ] Logo personalizado da Prefeitura
- [ ] Cores da identidade visual municipal
- [ ] Campos adicionais (coordenador, turma, etc)
- [ ] Integração com redes sociais
- [ ] Sistema de aprovação de conteúdo

---

**🎯 Meta: Sistema em produção em 15 minutos!**

**Última atualização: Dezembro 2024**  
**Versão: 1.0.0**  
**Compatibilidade: Todos os navegadores modernos**