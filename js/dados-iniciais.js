/**
 * Dados Iniciais do Sistema - SEDUC Ararendá/CE
 * Este arquivo contém os dados padrão que serão carregados no sistema
 */

// Escolas da rede municipal
const ESCOLAS_INICIAIS = [
    {
        id: 'eef-antonio-gomes',
        nome: 'EEF Antônio Gomes de Oliveira',
        codigo: 'AGO001',
        endereco: 'Rua Principal, 123 - Centro',
        telefone: '(85) 3333-0001',
        diretor: 'Maria Silva Santos',
        modalidades: ['Educação Infantil', 'Ensino Fundamental I'],
        ativa: true
    },
    {
        id: 'eef-maria-jose',
        nome: 'EEF Maria José da Silva',
        codigo: 'MJS002',
        endereco: 'Av. Educação, 456 - São João',
        telefone: '(85) 3333-0002',
        diretor: 'João Carlos Oliveira',
        modalidades: ['Ensino Fundamental II'],
        ativa: true
    },
    {
        id: 'eei-pequenos-genios',
        nome: 'EEI Pequenos Gênios',
        codigo: 'PG003',
        endereco: 'Rua das Crianças, 789 - Nova Ararendá',
        telefone: '(85) 3333-0003',
        diretor: 'Ana Paula Costa',
        modalidades: ['Educação Infantil'],
        ativa: true
    },
    {
        id: 'eef-jose-de-alencar',
        nome: 'EEF José de Alencar',
        codigo: 'JA004',
        endereco: 'Praça Central, s/n - Centro',
        telefone: '(85) 3333-0004',
        diretor: 'Carlos Eduardo Lima',
        modalidades: ['Ensino Fundamental I', 'Ensino Fundamental II'],
        ativa: true
    },
    {
        id: 'eef-nossa-senhora',
        nome: 'EEF Nossa Senhora Aparecida',
        codigo: 'NSA005',
        endereco: 'Rua da Igreja, 321 - Bom Jesus',
        telefone: '(85) 3333-0005',
        diretor: 'Francisca das Chagas',
        modalidades: ['Ensino Fundamental I'],
        ativa: true
    }
];

// Programas e projetos educacionais
const PROGRAMAS_INICIAIS = [
    {
        id: 'mais-alfabetizacao',
        nome: 'Programa Mais Alfabetização',
        descricao: 'Programa de apoio à alfabetização',
        coordenador: 'Secretaria de Educação',
        ativo: true
    },
    {
        id: 'novo-mais-educacao',
        nome: 'Programa Novo Mais Educação',
        descricao: 'Educação integral e integrada',
        coordenador: 'Secretaria de Educação',
        ativo: true
    },
    {
        id: 'pnae',
        nome: 'PNAE - Programa Nacional de Alimentação Escolar',
        descricao: 'Alimentação escolar e educação alimentar',
        coordenador: 'Coordenação de Merenda',
        ativo: true
    },
    {
        id: 'transporte-escolar',
        nome: 'Transporte Escolar',
        descricao: 'Programa de transporte dos alunos',
        coordenador: 'Coordenação de Transporte',
        ativo: true
    },
    {
        id: 'formacao-continuada',
        nome: 'Formação Continuada',
        descricao: 'Formação dos profissionais da educação',
        coordenador: 'Coordenação Pedagógica',
        ativo: true
    }
];

// Componentes curriculares
const COMPONENTES_INICIAIS = [
    // Educação Infantil
    { id: 'linguagens-ei', nome: 'Linguagens', etapa: 'Educação Infantil', ativo: true },
    { id: 'matematica-ei', nome: 'Matemática', etapa: 'Educação Infantil', ativo: true },
    { id: 'ciencias-ei', nome: 'Ciências da Natureza', etapa: 'Educação Infantil', ativo: true },
    { id: 'humanas-ei', nome: 'Ciências Humanas', etapa: 'Educação Infantil', ativo: true },
    { id: 'artes-ei', nome: 'Artes', etapa: 'Educação Infantil', ativo: true },
    
    // Ensino Fundamental I
    { id: 'portugues-ef1', nome: 'Língua Portuguesa', etapa: 'Ensino Fundamental I', ativo: true },
    { id: 'matematica-ef1', nome: 'Matemática', etapa: 'Ensino Fundamental I', ativo: true },
    { id: 'ciencias-ef1', nome: 'Ciências', etapa: 'Ensino Fundamental I', ativo: true },
    { id: 'historia-ef1', nome: 'História', etapa: 'Ensino Fundamental I', ativo: true },
    { id: 'geografia-ef1', nome: 'Geografia', etapa: 'Ensino Fundamental I', ativo: true },
    { id: 'artes-ef1', nome: 'Artes', etapa: 'Ensino Fundamental I', ativo: true },
    { id: 'educacao-fisica-ef1', nome: 'Educação Física', etapa: 'Ensino Fundamental I', ativo: true },
    { id: 'ensino-religioso-ef1', nome: 'Ensino Religioso', etapa: 'Ensino Fundamental I', ativo: true },
    
    // Ensino Fundamental II
    { id: 'portugues-ef2', nome: 'Língua Portuguesa', etapa: 'Ensino Fundamental II', ativo: true },
    { id: 'matematica-ef2', nome: 'Matemática', etapa: 'Ensino Fundamental II', ativo: true },
    { id: 'ciencias-ef2', nome: 'Ciências', etapa: 'Ensino Fundamental II', ativo: true },
    { id: 'historia-ef2', nome: 'História', etapa: 'Ensino Fundamental II', ativo: true },
    { id: 'geografia-ef2', nome: 'Geografia', etapa: 'Ensino Fundamental II', ativo: true },
    { id: 'artes-ef2', nome: 'Artes', etapa: 'Ensino Fundamental II', ativo: true },
    { id: 'educacao-fisica-ef2', nome: 'Educação Física', etapa: 'Ensino Fundamental II', ativo: true },
    { id: 'ingles-ef2', nome: 'Língua Inglesa', etapa: 'Ensino Fundamental II', ativo: true },
    { id: 'ensino-religioso-ef2', nome: 'Ensino Religioso', etapa: 'Ensino Fundamental II', ativo: true }
];

// Tipos de atividades
const TIPOS_ATIVIDADE_INICIAIS = [
    { id: 'aula-regular', nome: 'Aula Regular', categoria: 'Pedagógica', ativo: true },
    { id: 'projeto-pedagogico', nome: 'Projeto Pedagógico', categoria: 'Pedagógica', ativo: true },
    { id: 'atividade-complementar', nome: 'Atividade Complementar', categoria: 'Pedagógica', ativo: true },
    { id: 'avaliacao', nome: 'Avaliação', categoria: 'Pedagógica', ativo: true },
    { id: 'feira-ciencias', nome: 'Feira de Ciências', categoria: 'Evento', ativo: true },
    { id: 'apresentacao-cultural', nome: 'Apresentação Cultural', categoria: 'Evento', ativo: true },
    { id: 'festa-junina', nome: 'Festa Junina', categoria: 'Evento', ativo: true },
    { id: 'dia-das-maes', nome: 'Dia das Mães', categoria: 'Evento', ativo: true },
    { id: 'formatura', nome: 'Formatura', categoria: 'Evento', ativo: true },
    { id: 'reuniao-pais', nome: 'Reunião de Pais', categoria: 'Administrativa', ativo: true },
    { id: 'formacao-professores', nome: 'Formação de Professores', categoria: 'Administrativa', ativo: true },
    { id: 'conselho-classe', nome: 'Conselho de Classe', categoria: 'Administrativa', ativo: true },
    { id: 'visita-tecnica', nome: 'Visita Técnica', categoria: 'Pedagógica', ativo: true },
    { id: 'olimpiada-matematica', nome: 'Olimpíada de Matemática', categoria: 'Evento', ativo: true },
    { id: 'semana-meio-ambiente', nome: 'Semana do Meio Ambiente', categoria: 'Evento', ativo: true }
];

// Séries/Anos escolares
const SERIES_INICIAIS = [
    // Educação Infantil
    { id: 'creche-i', nome: 'Creche I', etapa: 'Educação Infantil', idade: '0-1 anos', ativo: true },
    { id: 'creche-ii', nome: 'Creche II', etapa: 'Educação Infantil', idade: '1-2 anos', ativo: true },
    { id: 'creche-iii', nome: 'Creche III', etapa: 'Educação Infantil', idade: '2-3 anos', ativo: true },
    { id: 'pre-i', nome: 'Pré I', etapa: 'Educação Infantil', idade: '3-4 anos', ativo: true },
    { id: 'pre-ii', nome: 'Pré II', etapa: 'Educação Infantil', idade: '4-5 anos', ativo: true },
    
    // Ensino Fundamental I
    { id: '1-ano', nome: '1º Ano', etapa: 'Ensino Fundamental I', idade: '6-7 anos', ativo: true },
    { id: '2-ano', nome: '2º Ano', etapa: 'Ensino Fundamental I', idade: '7-8 anos', ativo: true },
    { id: '3-ano', nome: '3º Ano', etapa: 'Ensino Fundamental I', idade: '8-9 anos', ativo: true },
    { id: '4-ano', nome: '4º Ano', etapa: 'Ensino Fundamental I', idade: '9-10 anos', ativo: true },
    { id: '5-ano', nome: '5º Ano', etapa: 'Ensino Fundamental I', idade: '10-11 anos', ativo: true },
    
    // Ensino Fundamental II
    { id: '6-ano', nome: '6º Ano', etapa: 'Ensino Fundamental II', idade: '11-12 anos', ativo: true },
    { id: '7-ano', nome: '7º Ano', etapa: 'Ensino Fundamental II', idade: '12-13 anos', ativo: true },
    { id: '8-ano', nome: '8º Ano', etapa: 'Ensino Fundamental II', idade: '13-14 anos', ativo: true },
    { id: '9-ano', nome: '9º Ano', etapa: 'Ensino Fundamental II', idade: '14-15 anos', ativo: true }
];

// Tags padrão para facilitar a catalogação
const TAGS_PADRAO = [
    'alfabetização', 'leitura', 'escrita', 'matemática', 'ciências',
    'história', 'geografia', 'artes', 'música', 'dança', 'teatro',
    'educação física', 'esportes', 'jogos', 'brincadeiras',
    'meio ambiente', 'sustentabilidade', 'reciclagem',
    'inclusão', 'diversidade', 'cultura', 'tradições',
    'tecnologia', 'informática', 'robótica',
    'saúde', 'alimentação', 'higiene',
    'família', 'comunidade', 'cidadania',
    'festa', 'comemoração', 'apresentação',
    'formação', 'capacitação', 'reunião'
];

// Função para carregar dados iniciais
function carregarDadosIniciais() {
    return {
        escolas: ESCOLAS_INICIAIS,
        programas: PROGRAMAS_INICIAIS,
        componentes: COMPONENTES_INICIAIS,
        tiposAtividade: TIPOS_ATIVIDADE_INICIAIS,
        series: SERIES_INICIAIS,
        tagsPadrao: TAGS_PADRAO,
        versao: '1.0.0',
        dataCarregamento: new Date().toISOString()
    };
}

// Função para salvar dados iniciais no localStorage
function salvarDadosIniciais() {
    const dados = carregarDadosIniciais();
    
    try {
        localStorage.setItem('seduc_escolas', JSON.stringify(dados.escolas));
        localStorage.setItem('seduc_programas', JSON.stringify(dados.programas));
        localStorage.setItem('seduc_componentes', JSON.stringify(dados.componentes));
        localStorage.setItem('seduc_tipos_atividade', JSON.stringify(dados.tiposAtividade));
        localStorage.setItem('seduc_series', JSON.stringify(dados.series));
        localStorage.setItem('seduc_tags_padrao', JSON.stringify(dados.tagsPadrao));
        localStorage.setItem('seduc_dados_versao', dados.versao);
        
        console.log('Dados iniciais carregados com sucesso!');
        return true;
    } catch (error) {
        console.error('Erro ao carregar dados iniciais:', error);
        return false;
    }
}

// Função para verificar e atualizar dados se necessário
function verificarDados() {
    const versaoAtual = localStorage.getItem('seduc_dados_versao');
    const dadosIniciais = carregarDadosIniciais();
    
    if (!versaoAtual || versaoAtual !== dadosIniciais.versao) {
        console.log('Atualizando dados iniciais...');
        return salvarDadosIniciais();
    }
    
    return true;
}

// Exportar para uso global
if (typeof window !== 'undefined') {
    window.dadosIniciais = {
        carregar: carregarDadosIniciais,
        salvar: salvarDadosIniciais,
        verificar: verificarDados
    };
}

// Para uso em Node.js (se necessário)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        ESCOLAS_INICIAIS,
        PROGRAMAS_INICIAIS,
        COMPONENTES_INICIAIS,
        TIPOS_ATIVIDADE_INICIAIS,
        SERIES_INICIAIS,
        TAGS_PADRAO,
        carregarDadosIniciais,
        salvarDadosIniciais,
        verificarDados
    };
}