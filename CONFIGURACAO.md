# 🔧 Configuração do Sistema - SEDUC Ararendá/CE

## ⚠️ IMPORTANTE - Configuração Obrigatória

Antes de usar o sistema, você **DEVE** configurar as credenciais da API do Google. Siga os passos abaixo:

## 📋 Passo a Passo da Configuração

### 1. Acesse o Google Cloud Console
1. Vá para [Google Cloud Console](https://console.cloud.google.com/)
2. Faça login com uma conta Google administradora
3. Crie um novo projeto ou selecione um existente

### 2. Ativar APIs Necessárias
No painel do projeto:
1. Vá em "APIs e Serviços" > "Biblioteca"
2. Procure e ative:
   - **Google Drive API**
   - **Google+ API** (para autenticação)

### 3. Configurar Tela de Consentimento OAuth
1. Vá em "APIs e Serviços" > "Tela de consentimento OAuth"
2. Escolha **"Interno"** (para organizações)
3. Preencha:
   - **Nome do app**: "Sistema Acervo SEDUC Ararendá"
   - **Email de suporte**: seu email administrativo
   - **Domínios autorizados**: `aranda.ce.gov.br`
   - **Email do desenvolvedor**: seu email

### 4. Criar Credenciais OAuth 2.0
1. Vá em "APIs e Serviços" > "Credenciais"
2. Clique em "Criar credenciais" > "ID do cliente OAuth"
3. Selecione "Aplicação Web"
4. Configure:
   - **Nome**: "SEDUC Acervo Web"
   - **Origens JavaScript autorizadas**:
     - `https://seu-usuario.github.io`
     - `http://localhost:8000` (para testes)
   - **URIs de redirecionamento autorizados**:
     - `https://seu-usuario.github.io/repositorio/`
     - `http://localhost:8000/` (para testes)

### 5. Obter API Key
1. Ainda em "Credenciais", clique em "Criar credenciais" > "Chave de API"
2. **Restrinja a chave**:
   - Tipo: "Chaves de API para websites"
   - Referenciadores de websites: 
     - `https://seu-usuario.github.io/*`
     - `http://localhost:8000/*`
   - APIs: Selecione "Google Drive API"

### 6. Editar o Arquivo de Configuração
Abra o arquivo `assets/js/config.js` e substitua:

```javascript
const config = {
    // ⚠️ SUBSTITUIR pelas suas credenciais
    GOOGLE_CLIENT_ID: 'SEU_CLIENT_ID.apps.googleusercontent.com',
    GOOGLE_API_KEY: 'SUA_API_KEY',
    
    // ✅ Manter o restante das configurações
    DRIVE_FOLDER_NAME: 'Acervo-SEDUC-Aranda',
    // ... resto do arquivo
};
```

## 🚀 Deploy e Teste

### GitHub Pages
1. Faça upload de todos os arquivos para um repositório GitHub
2. Vá em Settings > Pages
3. Configure a fonte como "Deploy from branch" > "main"
4. Aguarde alguns minutos para o deploy
5. Acesse: `https://seu-usuario.github.io/repositorio/`

### Teste Local
Para testar localmente:
```bash
# Usando Python
python -m http.server 8000

# Usando Node.js
npx serve .

# Usando PHP
php -S localhost:8000
```

## 🔐 Configurações de Segurança Importantes

### Domínio Autorizado
- Configure apenas o domínio `@aranda.ce.gov.br` como autorizado
- Isso garantirá que apenas servidores municipais tenham acesso

### Restrições da API Key
- **SEMPRE** restrinja a API Key aos domínios específicos
- **NUNCA** deixe a chave sem restrições

### Ambiente de Produção
- Use **HTTPS** sempre (GitHub Pages já fornece)
- Configure CSP (Content Security Policy) se possível
- Monitore o uso da API no Google Cloud Console

## 🛠️ Solução de Problemas

### Erro: "API key not valid"
- Verifique se a API Key está correta no `config.js`
- Confirme se o domínio está nas restrições da API Key
- Aguarde alguns minutos após criar/modificar a chave

### Erro: "Invalid client"
- Verifique se o Client ID está correto
- Confirme se o domínio está nas "Origens autorizadas"
- Verifique se a tela de consentimento está configurada

### Erro: "Access denied"
- Confirme se o email do usuário termina com `@aranda.ce.gov.br`
- Verifique se o usuário está usando uma conta Google válida
- Confirme se a configuração OAuth está correta

### Problemas com Google Drive
- Verifique se a Google Drive API está ativada
- Teste com uma conta que tenha Google Drive ativo
- Verifique permissões de compartilhamento

## 📱 Primeira Execução

Quando o sistema for acessado pela primeira vez:

1. **Login**: Entre com conta `@aranda.ce.gov.br`
2. **Autorização**: Aceite as permissões solicitadas
3. **Inicialização**: O sistema criará automaticamente:
   - Pasta "Acervo-SEDUC-Aranda" no Google Drive
   - Estrutura de subpastas por ano
   - Dados iniciais (escolas, programas, etc.)

## 💾 Backup e Manutenção

### Backup Automático
- Arquivos: Armazenados automaticamente no Google Drive
- Configurações: Salvas no navegador (localStorage)

### Backup Manual
- Exporte dados via "Configurações" > "Exportar Dados"
- Faça backup do código via Git
- Documente mudanças nas configurações

## 📞 Suporte

Se encontrar problemas:
1. Consulte o console do navegador (F12)
2. Verifique se todas as APIs estão ativadas
3. Confirme as configurações de domínio
4. Entre em contato com o suporte técnico

---

## ✅ Checklist de Configuração

- [ ] Projeto criado no Google Cloud Console
- [ ] APIs ativadas (Drive + Google+)
- [ ] Tela de consentimento configurada
- [ ] Credenciais OAuth criadas
- [ ] API Key criada e restrita
- [ ] Arquivo `config.js` editado com suas credenciais
- [ ] Deploy no GitHub Pages realizado
- [ ] Teste de login funcionando
- [ ] Primeira pasta criada no Drive
- [ ] Sistema inicializado com dados padrão

**⚠️ Só prossiga se todos os itens estiverem marcados!**

---
**Sistema desenvolvido para SEDUC Ararendá/CE - 2024**