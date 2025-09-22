// Configurações do sistema
const CONFIG = {
    // Google API Configuration
    GOOGLE: {
        CLIENT_ID: '1234567890-abcdefghijklmnopqrstuvwxyz123456.apps.googleusercontent.com',
        API_KEY: 'AIzaSyDemoKeyForDevelopment-Replace-With-Real-Key',
        DISCOVERY_DOC: 'https://www.googleapis.com/discovery/v1/apis/drive/v3/rest',
        SCOPES: 'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/drive.metadata.readonly'
    },
    
    // Drive Configuration
    DRIVE: {
        ROOT_FOLDER_NAME: 'Acervo_SEDUC_Arandá',
        FOLDER_STRUCTURE: {
            PHOTOS: 'Fotos',
            VIDEOS: 'Videos',
            THUMBNAILS: 'Thumbnails',
            EXPORTS: 'Exports',
            CONSENT: 'Termos_Consentimento'
        }
    },
    
    // File Upload Limits
    LIMITS: {
        MAX_PHOTO_SIZE: 20 * 1024 * 1024, // 20MB
        MAX_VIDEO_SIZE: 2 * 1024 * 1024 * 1024, // 2GB
        ALLOWED_PHOTO_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/heic'],
        ALLOWED_VIDEO_TYPES: ['video/mp4', 'video/mov', 'video/avi'],
        MAX_FILES_PER_UPLOAD: 50
    },
    
    // Application Settings
    APP: {
        NAME: 'Acervo Fotográfico SEDUC Ararendá-CE',
        VERSION: '1.0.0',
        DOMAIN_RESTRICTION: '@arandá.ce.gov.br', // Domínio institucional permitido
        SESSION_TIMEOUT: 8 * 60 * 60 * 1000, // 8 horas em milliseconds
        THUMBNAIL_SIZE: 300,
        ITEMS_PER_PAGE: 24
    },
    
    // Local Storage Keys
    STORAGE_KEYS: {
        USER_DATA: 'seduc_user_data',
        AUTH_TOKEN: 'seduc_auth_token',
        SETTINGS: 'seduc_settings',
        CACHE: 'seduc_cache',
        UPLOADS: 'seduc_uploads_temp'
    },
    
    // Default Data
    DEFAULTS: {
        ESCOLAS: [
            { id: 'escola-1', nome: 'E.E.M. José de Alencar', inep: '23001234', bairro: 'Centro' },
            { id: 'escola-2', nome: 'E.E.F. Maria Montessori', inep: '23001235', bairro: 'São José' },
            { id: 'escola-3', nome: 'E.E.I.F. Pequeno Príncipe', inep: '23001236', bairro: 'Nova Esperança' },
            { id: 'escola-4', nome: 'E.E.F. Paulo Freire', inep: '23001237', bairro: 'Vila Rica' }
        ],
        
        COMPONENTES: [
            { value: 'LP', label: 'Língua Portuguesa' },
            { value: 'Matematica', label: 'Matemática' },
            { value: 'Ciencias', label: 'Ciências' },
            { value: 'Historia', label: 'História' },
            { value: 'Geografia', label: 'Geografia' },
            { value: 'Ingles', label: 'Inglês' },
            { value: 'Arte', label: 'Arte' },
            { value: 'Ed_Fisica', label: 'Educação Física' },
            { value: 'Filosofia', label: 'Filosofia' },
            { value: 'Sociologia', label: 'Sociologia' }
        ],
        
        SERIES: [
            { value: '2', label: '2º ano' },
            { value: '3', label: '3º ano' },
            { value: '4', label: '4º ano' },
            { value: '5', label: '5º ano' },
            { value: '6', label: '6º ano' },
            { value: '7', label: '7º ano' },
            { value: '8', label: '8º ano' },
            { value: '9', label: '9º ano' },
            { value: 'EJA', label: 'EJA' },
            { value: 'formacao', label: 'Formação Continuada' }
        ],
        
        TIPOS_ATIVIDADE: [
            { value: 'formacao', label: 'Formação' },
            { value: 'aula', label: 'Aula' },
            { value: 'culminancia', label: 'Culminância' },
            { value: 'olimpiadas', label: 'Olimpíadas' },
            { value: 'avaliacao', label: 'Avaliação' },
            { value: 'reuniao', label: 'Reunião' },
            { value: 'evento-especial', label: 'Evento Especial' }
        ],
        
        PROGRAMAS: [
            { value: 'PROEA', label: 'PROEA' },
            { value: 'Avalie-CE', label: 'Avalie-CE' },
            { value: 'SPAECE', label: 'SPAECE' },
            { value: 'CNCA', label: 'CNCA' },
            { value: 'PAIC', label: 'PAIC' },
            { value: 'MAIS-PAIC', label: 'MAIS PAIC' }
        ]
    },
    
    // UI Messages
    MESSAGES: {
        UPLOAD: {
            SUCCESS: 'Arquivos enviados com sucesso!',
            ERROR: 'Erro ao enviar arquivos. Tente novamente.',
            FILE_TOO_LARGE: 'Arquivo muito grande. Tamanho máximo: {size}',
            INVALID_TYPE: 'Tipo de arquivo não permitido.',
            NO_FILES: 'Selecione pelo menos um arquivo.',
            PROCESSING: 'Processando arquivos...',
            UPLOADING: 'Enviando para o Drive...'
        },
        
        AUTH: {
            LOGIN_SUCCESS: 'Login realizado com sucesso!',
            LOGIN_ERROR: 'Erro no login. Verifique suas credenciais.',
            DOMAIN_ERROR: 'E-mail deve ser do domínio institucional.',
            SESSION_EXPIRED: 'Sessão expirada. Faça login novamente.',
            LOGOUT_SUCCESS: 'Logout realizado com sucesso.'
        },
        
        GENERAL: {
            LOADING: 'Carregando...',
            ERROR: 'Ocorreu um erro inesperado.',
            SUCCESS: 'Operação realizada com sucesso!',
            CONFIRM_DELETE: 'Tem certeza que deseja excluir?',
            NO_RESULTS: 'Nenhum resultado encontrado.'
        }
    }
};

// Função para verificar se está em desenvolvimento
CONFIG.isDevelopment = () => {
    return window.location.hostname === 'localhost' || 
           window.location.hostname === '127.0.0.1' ||
           window.location.hostname.includes('.github.io') === false;
};

// Export for modules (if using modules)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}