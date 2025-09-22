# Sistema de Acervo Fotográfico - SEDUC Ararendá/CE

Um sistema web completo para gerenciamento do acervo fotográfico e audiovisual da Secretaria de Educação de Ararendá, Ceará.

## 📋 Características Principais

- **Acesso Restrito**: Login obrigatório com autenticação Google OAuth
- **Upload Seguro**: Upload de fotos e vídeos com validação e compressão automática
- **Metadados Ricos**: Sistema completo de catalogação (escola, evento, data, série, turma, etc.)
- **Busca Avançada**: Filtros múltiplos e busca por texto
- **Organização Inteligente**: Estrutura hierárquica por ano/escola/evento
- **Downloads em Lote**: Geração de arquivos ZIP por critérios
- **Compliance LGPD**: Conformidade com a Lei Geral de Proteção de Dados
- **Interface Responsiva**: Funciona em desktop, tablet e mobile

## 🏗️ Arquitetura do Sistema

### Frontend
- **HTML5/CSS3/JavaScript** (vanilla, sem frameworks)
- **Google Fonts** (Inter) para tipografia moderna
- **Font Awesome** para iconografia
- **Design Responsivo** com CSS Grid e Flexbox

### Backend/Storage
- **Google Drive API** para armazenamento de arquivos
- **Google OAuth 2.0** para autenticação
- **LocalStorage** para cache e metadados locais
- **GitHub Pages** para hospedagem estática

### Estrutura de Arquivos
```
smegalery/
├── index.html              # Página principal
├── css/
│   └── styles.css         # Estilos principais
├── js/
│   ├── config.js          # Configurações
│   ├── auth.js            # Autenticação
│   ├── storage.js         # Integração Google Drive
│   ├── upload.js          # Sistema de upload
│   ├── acervo.js          # Gerenciamento do acervo
│   ├── eventos.js         # Gerenciamento de eventos
│   ├── utils.js           # Utilitários
│   ├── components.js      # Componentes UI
│   └── app.js             # Controller principal
└── README.md              # Esta documentação
```

## 🚀 Configuração e Instalação

### Pré-requisitos
1. Conta Google com acesso ao Google Cloud Console
2. Repositório GitHub para hospedagem
3. Domínio institucional (@aranda.ce.gov.br)

### Passo 1: Configurar Google Cloud Console
1. Acesse [Google Cloud Console](https://console.cloud.google.com/)
2. Crie um novo projeto ou selecione existente
3. Ative as APIs:
   - Google Drive API
   - Google+ API (para autenticação)
4. Configure a tela de consentimento OAuth:
   - Tipo: Interno (para uso organizacional)
   - Nome: Sistema Acervo SEDUC Ararendá
   - Domínios autorizados: aranda.ce.gov.br
5. Crie credenciais OAuth 2.0:
   - Tipo: Aplicação Web
   - Origens autorizadas: https://seu-usuario.github.io
   - URIs de redirecionamento: https://seu-usuario.github.io/smegalery/

### Passo 2: Configurar o Sistema
1. Abra o arquivo `js/config.js`
2. Substitua as credenciais:
```javascript
const config = {
    // Substituir pelas suas credenciais
    GOOGLE_CLIENT_ID: 'seu-client-id-aqui.apps.googleusercontent.com',
    GOOGLE_API_KEY: 'sua-api-key-aqui',
    
    // Manter outras configurações
    DRIVE_FOLDER_NAME: 'Acervo-SEDUC-Aranda',
    // ...
};
```

### Passo 3: Deploy no GitHub Pages
1. Faça upload dos arquivos para um repositório GitHub
2. Vá em Settings > Pages
3. Selecione a branch main/master
4. O site estará disponível em: `https://seu-usuario.github.io/repositorio/`

### Passo 4: Configurar Estrutura do Drive
O sistema criará automaticamente a estrutura de pastas:
```
Acervo-SEDUC-Aranda/
├── 2024/
│   ├── Escola-A/
│   │   ├── Evento-1/
│   │   └── Evento-2/
│   └── Escola-B/
├── 2025/
└── metadata/
    └── files-index.json
```

## 📱 Como Usar

### Para Administradores
1. **Primeiro Acesso**: 
   - Faça login com conta @aranda.ce.gov.br
   - O sistema criará automaticamente as estruturas necessárias

2. **Gerenciar Escolas/Eventos**:
   - Use a seção "Eventos" para criar novos eventos
   - Configure metadados padrão em "Configurações"

### Para Usuários
1. **Login**: Entre com sua conta institucional
2. **Upload**:
   - Clique em "Enviar Arquivos"
   - Arraste arquivos ou clique para selecionar
   - Preencha os metadados obrigatórios
   - Confirme o envio
3. **Explorar**:
   - Use "Acervo" para navegar por todos os arquivos
   - Aplique filtros para busca específica
   - Baixe arquivos individuais ou em lote

## 🔧 Recursos Técnicos

### Validações
- **Tipos**: JPG, PNG, GIF, MP4, AVI, MOV
- **Tamanho**: Máximo 50MB por arquivo
- **Total**: Máximo 500MB por sessão

### Metadados Obrigatórios
- Escola
- Evento/Atividade
- Data de criação
- Tipo de atividade
- Descrição

### Metadados Opcionais
- Série/Ano
- Turma
- Componente curricular
- Programa/Projeto
- Tags personalizadas
- Observações

### Recursos de Privacidade (LGPD)
- Controle de acesso por domínio
- Logs de atividade
- Direito ao esquecimento (remoção de arquivos)
- Exportação de dados pessoais
- Política de retenção configurável

## 🔐 Segurança

### Autenticação
- OAuth 2.0 com Google
- Validação de domínio institucional
- Sessões com timeout automático

### Autorização
- Usuários só editam próprios uploads
- Visualização liberada para todos (interno)
- Administradores com acesso total

### Dados
- Criptografia em trânsito (HTTPS)
- Backup automático no Google Drive
- Logs de auditoria

## 📊 Relatórios Disponíveis

- Arquivos por escola
- Atividade por usuário
- Uso de armazenamento
- Top eventos mais fotografados
- Estatísticas mensais/anuais

## 🛠️ Manutenção

### Backup
- Arquivos: Automático no Google Drive
- Metadados: Exportação manual em CSV/JSON
- Configurações: Backup do localStorage

### Monitoring
- Logs no Console do navegador
- Relatórios de erro automáticos
- Estatísticas de uso

### Updates
- Sistema versionado via Git
- Updates não requerem downtime
- Configurações preservadas

## 📞 Suporte Técnico

- **Email**: suporte@seduc.aranda.ce.gov.br
- **Telefone**: (85) 0000-0000
- **Documentação**: Este README.md
- **Issues**: GitHub Issues do projeto

## 📄 Licença e Compliance

### LGPD
Este sistema está em conformidade com a Lei Geral de Proteção de Dados (LGPD - Lei 13.709/2018):
- Base legal: Exercício de direitos da administração pública
- Finalidade específica: Registro e documentação educacional
- Transparência: Políticas claras de uso
- Direitos garantidos: Acesso, correção, exclusão

### Termos de Uso
- Uso exclusivo para fins educacionais
- Proibido compartilhamento externo sem autorização
- Respeito aos direitos de imagem
- Responsabilidade dos usuários pelo conteúdo enviado

## 🚀 Roadmap

### Versão 1.1
- [ ] Integração com sistema acadêmico
- [ ] Reconhecimento facial para marcação automática
- [ ] Watermark automático
- [ ] App móvel nativo

### Versão 1.2
- [ ] Integração com redes sociais (com aprovação)
- [ ] Geração automática de relatórios
- [ ] Dashboard analytics avançado
- [ ] API REST para integrações

---

**Sistema desenvolvido para SEDUC Ararendá/CE**  
**Versão 1.0 - Dezembro 2024**