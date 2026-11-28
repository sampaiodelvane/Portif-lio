import type {
  ClientAsset,
  DeadlineId,
  FeatureGroup,
  ProjectKind,
  QuoteFeature,
} from '@/types/quote'

/**
 * Opções da página de orçamento (sem preços).
 *
 * Cada escolha sabe: quanto tempo leva (`weeks`), o que pedir ao cliente (`assets`), quais
 * projetos do portfólio já resolvem algo parecido (`references`, slugs de projects.ts) e a
 * diretriz técnica que entra no prompt de criação montado no painel (`directive`).
 */

export const CLIENT_ASSETS: Record<string, ClientAsset> = {
  logo: {
    id: 'logo',
    label: 'Logotipo',
    detail: 'Arquivo em SVG ou PNG com fundo transparente.',
  },
  cores: {
    id: 'cores',
    label: 'Cores dominantes da marca',
    detail: 'Códigos das cores (ex.: #A4472A) ou um material impresso como referência.',
  },
  textos: {
    id: 'textos',
    label: 'Textos sobre a empresa',
    detail: 'Quem é, o que faz, diferenciais e história. Pode ser em tópicos.',
  },
  contatos: {
    id: 'contatos',
    label: 'Contatos e redes sociais',
    detail: 'Telefone, e-mail, endereço, horário de atendimento e links das redes.',
  },
  fotos: {
    id: 'fotos',
    label: 'Fotos da empresa e do trabalho',
    detail: 'Equipe, fachada e serviços realizados, em boa resolução.',
  },
  referencias: {
    id: 'referencias',
    label: 'Sites de referência',
    detail: 'Dois ou três sites de que você gosta, e o que gosta em cada um.',
  },
  dominio: {
    id: 'dominio',
    label: 'Domínio',
    detail: 'Endereço desejado (ex.: suaempresa.com.br) ou acesso ao registro atual.',
  },
  produtos: {
    id: 'produtos',
    label: 'Lista de produtos ou serviços',
    detail: 'Planilha com nome, descrição, categoria, variações e preço de cada item.',
  },
  'fotos-produtos': {
    id: 'fotos-produtos',
    label: 'Fotos dos produtos',
    detail: 'Uma foto por item, com fundo neutro e o mesmo enquadramento.',
  },
  pagamento: {
    id: 'pagamento',
    label: 'Conta de pagamento',
    detail: 'Conta no Mercado Pago, PagSeguro ou Stripe em nome da empresa.',
  },
  frete: {
    id: 'frete',
    label: 'Dados de envio',
    detail: 'CEP de origem, peso e medidas médias dos pacotes e transportadoras usadas.',
  },
  whatsapp: {
    id: 'whatsapp',
    label: 'WhatsApp comercial',
    detail: 'Número que vai receber os pedidos e as conversas.',
  },
  'base-ia': {
    id: 'base-ia',
    label: 'Base de conhecimento para a IA',
    detail: 'Perguntas frequentes, políticas, horários e o que a IA pode ou não responder.',
  },
  'tom-voz': {
    id: 'tom-voz',
    label: 'Tom de voz do atendimento',
    detail: 'Formal ou descontraído, nome do atendente virtual e assuntos proibidos.',
  },
  agenda: {
    id: 'agenda',
    label: 'Regras de agendamento',
    detail: 'Serviços, duração de cada um, horários, folgas e antecedência mínima.',
  },
  usuarios: {
    id: 'usuarios',
    label: 'Perfis de acesso',
    detail: 'Quem vai usar (ex.: administrador, vendedor, cliente) e o que cada um pode fazer.',
  },
  processo: {
    id: 'processo',
    label: 'Como o trabalho funciona hoje',
    detail: 'Etapas, aprovações, planilhas e papéis usados no dia a dia.',
  },
  planilhas: {
    id: 'planilhas',
    label: 'Dados atuais',
    detail: 'Planilhas ou exportações de clientes, produtos ou histórico para importar.',
  },
  indicadores: {
    id: 'indicadores',
    label: 'Indicadores desejados',
    detail: 'Quais números e relatórios você quer acompanhar.',
  },
  traducoes: {
    id: 'traducoes',
    label: 'Idiomas e traduções',
    detail: 'Idiomas desejados e textos traduzidos, ou aprovação para traduzir.',
  },
  'icone-app': {
    id: 'icone-app',
    label: 'Ícone do aplicativo',
    detail: 'Versão quadrada do logotipo, com 512 × 512 px.',
  },
  avaliacoes: {
    id: 'avaliacoes',
    label: 'Avaliações que você já recebeu',
    detail: 'Avaliações do Google, redes sociais ou WhatsApp, com autorização de quem avaliou.',
  },
  dispositivo: {
    id: 'dispositivo',
    label: 'Requisitos do dispositivo',
    detail: 'Onde será usado, o que deve detectar, autonomia de bateria e quem recebe o alerta.',
  },
  'dados-legais': {
    id: 'dados-legais',
    label: 'Dados para a política de privacidade',
    detail: 'Razão social, CNPJ e e-mail do responsável pelos dados (LGPD).',
  },
}

/** Pedidos de todo projeto, qualquer que seja o tipo. */
export const BASE_ASSETS = ['logo', 'cores', 'textos', 'contatos'] as const

export const PROJECT_KINDS: ProjectKind[] = [
  {
    id: 'landing',
    label: 'Landing page',
    description: 'Uma página única para apresentar a empresa ou uma campanha e gerar contatos.',
    weeks: 1.5,
    assets: ['fotos', 'referencias', 'dominio'],
    references: ['adega-bordo', 'empresa-de-higienizacao'],
    directive:
      'Página única focada em conversão: proposta de valor no topo, benefícios, prova social e chamada para ação repetida.',
  },
  {
    id: 'site',
    label: 'Site institucional',
    description: 'Várias páginas: início, sobre, serviços e contato.',
    weeks: 2.5,
    assets: ['fotos', 'referencias', 'dominio'],
    references: ['empresa-de-higienizacao', 'terravis'],
    directive:
      'Site institucional com páginas Início, Sobre, Serviços e Contato, navegação clara e conteúdo fácil de atualizar.',
  },
  {
    id: 'loja',
    label: 'Loja virtual',
    description: 'Catálogo de produtos, carrinho e fechamento do pedido.',
    weeks: 4,
    assets: ['produtos', 'fotos-produtos', 'dominio', 'dados-legais'],
    references: ['adega-bordo', 'empresa-de-higienizacao'],
    directive:
      'Loja virtual com catálogo, página de produto, carrinho e fechamento do pedido, pensada primeiro para o celular.',
  },
  {
    id: 'sistema',
    label: 'Sistema web',
    description: 'Ferramenta interna com login, cadastros e painel de gestão.',
    weeks: 5,
    assets: ['usuarios', 'processo', 'planilhas', 'dados-legais'],
    references: ['gestao-vendas-monitoramento', 'escala-postos-combustivel'],
    directive:
      'Sistema web com login, perfis de acesso e banco de dados com regras de segurança no próprio banco (RLS).',
  },
  {
    id: 'app',
    label: 'Aplicativo',
    description: 'Instalável no celular (PWA), com login e uso no dia a dia.',
    weeks: 5,
    assets: ['icone-app', 'usuarios', 'processo', 'dados-legais'],
    references: ['rede-social-academica', 'gestao-vendas-monitoramento', 'novo-tv-time'],
    directive:
      'Aplicativo instalável no celular (PWA), mobile-first, com login e o essencial funcionando mesmo com internet instável.',
  },
]

export const FEATURE_GROUPS: FeatureGroup[] = [
  {
    id: 'vendas',
    label: 'Vendas e pedidos',
    features: [
      {
        id: 'catalogo',
        label: 'Catálogo de produtos ou serviços',
        description: 'Lista com categorias, busca e filtros.',
        weeks: 1,
        stage: 1,
        assets: ['produtos', 'fotos-produtos'],
        references: ['empresa-de-higienizacao', 'adega-bordo'],
        directive: 'Catálogo com categorias, busca e filtros, alimentado por uma lista editável.',
      },
      {
        id: 'carrinho',
        label: 'Carrinho persistente',
        description: 'O carrinho continua salvo mesmo se o cliente fechar o site.',
        weeks: 1,
        stage: 1,
        assets: ['produtos'],
        references: ['adega-bordo', 'empresa-de-higienizacao'],
        directive:
          'Carrinho com adicionar, remover e alterar quantidades, subtotal e total, salvo no navegador (persistente).',
      },
      {
        id: 'pedido-whatsapp',
        label: 'Pedido enviado pelo WhatsApp',
        description: 'O pedido chega pronto e organizado no WhatsApp da empresa.',
        weeks: 0.5,
        stage: 1,
        assets: ['whatsapp'],
        references: ['empresa-de-higienizacao'],
        directive:
          'Fechamento que monta o pedido estruturado e abre a conversa no WhatsApp da empresa.',
      },
      {
        id: 'pagamento',
        label: 'Pagamento online (Pix e cartão)',
        description: 'Cobrança no próprio site, com confirmação automática.',
        weeks: 1.5,
        stage: 1,
        assets: ['pagamento', 'dados-legais'],
        references: ['gestao-vendas-monitoramento'],
        directive:
          'Pagamento por Pix e cartão via gateway, com confirmação automática por webhook e nenhum dado de cartão no nosso servidor.',
      },
      {
        id: 'avaliacoes-reais',
        label: 'Avaliações reais de clientes',
        description:
          'Para página de vendas ou landing page: guarda e exibe avaliações de quem comprou de verdade.',
        weeks: 1,
        stage: 1,
        assets: ['avaliacoes'],
        references: ['empresa-de-higienizacao', 'adega-bordo'],
        directive:
          'Avaliações reais com nota e comentário, pedidas por link só a clientes com compra ou serviço concluído, aprovadas no painel antes de publicar e exibidas com data; nunca avaliações inventadas.',
      },
      {
        id: 'frete',
        label: 'Cálculo de frete',
        description: 'Frete calculado pelo CEP do cliente.',
        weeks: 1,
        stage: 2,
        assets: ['frete'],
        references: [],
        directive: 'Cálculo de frete por CEP integrado aos Correios ou a uma transportadora.',
      },
      {
        id: 'orcamento-link',
        label: 'Orçamento com aceite por link',
        description: 'O cliente recebe o orçamento e aprova com um clique.',
        weeks: 1.5,
        stage: 2,
        assets: ['produtos'],
        references: ['gestao-vendas-monitoramento', 'empresa-de-higienizacao'],
        directive:
          'Orçamento enviado por link, PDF ou WhatsApp, com aceite, renegociação ou recusa registrados.',
      },
    ],
  },
  {
    id: 'atendimento',
    label: 'Atendimento e IA',
    features: [
      {
        id: 'ia-voz',
        label: 'Atendente com IA por voz',
        description: 'O cliente fala e a IA entende, responde ou monta o pedido.',
        weeks: 2,
        stage: 2,
        assets: ['base-ia', 'tom-voz'],
        references: ['gestao-vendas-monitoramento'],
        directive:
          'Interface por voz com IA (fala → texto → ação), partindo do orçamento por voz que identifica cliente e itens do catálogo.',
      },
      {
        id: 'chat-ia',
        label: 'Chat com IA',
        description: 'Assistente por texto que tira dúvidas a qualquer hora.',
        weeks: 1.5,
        stage: 2,
        assets: ['base-ia', 'tom-voz'],
        references: [],
        directive:
          'Chat com IA que responde só com base no conhecimento do cliente e passa para um humano quando não souber.',
      },
      {
        id: 'whatsapp',
        label: 'Botão de WhatsApp',
        description: 'Atalho fixo para conversar com a empresa.',
        weeks: 0.25,
        stage: 1,
        assets: ['whatsapp'],
        references: ['empresa-de-higienizacao'],
        directive: 'Botão fixo de WhatsApp com mensagem inicial pré-preenchida.',
      },
      {
        id: 'agendamento',
        label: 'Agendamento online',
        description: 'O cliente escolhe serviço, dia e horário disponíveis.',
        weeks: 1.5,
        stage: 1,
        assets: ['agenda'],
        references: ['empresa-de-higienizacao', 'gestao-vendas-monitoramento'],
        directive:
          'Agenda com horários livres calculados pelas regras do cliente e confirmação por e-mail ou WhatsApp.',
      },
      {
        id: 'formulario',
        label: 'Formulário de contato',
        description: 'Mensagens chegam por e-mail e ficam registradas.',
        weeks: 0.5,
        stage: 1,
        assets: [],
        references: [],
        directive:
          'Formulário com validação acessível, anti-spam e envio por e-mail com cópia no painel (mesmo padrão do contato deste portfólio).',
      },
      {
        id: 'depoimentos',
        label: 'Pesquisa de satisfação',
        description: 'Pesquisa de satisfação e depoimentos publicados com autorização.',
        weeks: 1,
        stage: 2,
        assets: [],
        references: ['empresa-de-higienizacao'],
        directive: 'Pesquisa de satisfação pós-serviço e publicação só de depoimentos autorizados.',
      },
    ],
  },
  {
    id: 'gestao',
    label: 'Gestão',
    features: [
      {
        id: 'login',
        label: 'Login de usuários',
        description: 'Acesso com e-mail e senha e perfis diferentes.',
        weeks: 1,
        stage: 1,
        assets: ['usuarios', 'dados-legais'],
        references: ['rede-social-academica', 'escala-postos-combustivel'],
        directive:
          'Autenticação com e-mail e senha, perfis de acesso e regras de segurança no banco (RLS).',
      },
      {
        id: 'painel',
        label: 'Painel administrativo',
        description: 'Área restrita para gerenciar conteúdo, pedidos e clientes.',
        weeks: 2,
        stage: 1,
        assets: ['processo'],
        references: ['empresa-de-higienizacao', 'gestao-vendas-monitoramento'],
        directive: 'Painel administrativo protegido para gerenciar conteúdo, pedidos e clientes.',
      },
      {
        id: 'estoque',
        label: 'Controle de estoque',
        description: 'Entradas, saídas e alerta de produto acabando.',
        weeks: 1.5,
        stage: 2,
        assets: ['planilhas'],
        references: ['empresa-de-higienizacao'],
        directive: 'Controle de estoque com entradas, saídas e alerta de estoque mínimo.',
      },
      {
        id: 'financeiro',
        label: 'Financeiro e caixa',
        description: 'Receitas, despesas e fluxo de caixa.',
        weeks: 1.5,
        stage: 2,
        assets: ['planilhas'],
        references: ['gestao-vendas-monitoramento', 'empresa-de-higienizacao'],
        directive: 'Lançamento de receitas e despesas e fluxo de caixa por período.',
      },
      {
        id: 'relatorios',
        label: 'Relatórios e gráficos',
        description: 'Números do negócio em gráficos fáceis de ler.',
        weeks: 1.5,
        stage: 2,
        assets: ['indicadores'],
        references: ['gestao-vendas-monitoramento'],
        directive: 'Relatórios com gráficos dos indicadores pedidos, filtráveis por período.',
      },
      {
        id: 'importacao',
        label: 'Importação de planilhas',
        description: 'Traz clientes, produtos ou equipe de planilhas Excel.',
        weeks: 1,
        stage: 2,
        assets: ['planilhas'],
        references: ['escala-postos-combustivel'],
        directive: 'Importação de planilhas XLSX com validação e relatório das linhas recusadas.',
      },
      {
        id: 'pdf',
        label: 'Documentos em PDF',
        description: 'Orçamentos, recibos ou relatórios gerados em PDF.',
        weeks: 1,
        stage: 2,
        assets: [],
        references: ['gestao-vendas-monitoramento', 'escala-postos-combustivel'],
        directive: 'Geração de PDF (orçamento, recibo ou relatório) com a identidade da marca.',
      },
    ],
  },
  {
    id: 'seguranca',
    label: 'Segurança, alertas e dispositivos',
    features: [
      {
        id: 'qr-code',
        label: 'QR Code de identificação',
        description: 'Etiqueta, crachá ou pulseira com QR Code que abre uma página pública segura.',
        weeks: 1,
        stage: 1,
        assets: [],
        references: ['elo-seguro'],
        directive:
          'QR Code com código aleatório e regenerável (nunca IDs ou dados pessoais) que abre uma página pública só com o que o dono autorizar.',
      },
      {
        id: 'alertas',
        label: 'Alertas em tempo real',
        description: 'Avisos que chegam na hora, com linha do tempo e status até resolver.',
        weeks: 1.5,
        stage: 1,
        assets: ['usuarios'],
        references: ['elo-seguro', 'gestao-vendas-monitoramento'],
        directive:
          'Alertas com status (novo, visto, resolvido) sem retrocesso, linha do tempo e contador de não lidos atualizado sozinho.',
      },
      {
        id: 'localizacao',
        label: 'Localização no mapa',
        description: 'Envio da localização com permissão e visualização no mapa.',
        weeks: 1,
        stage: 2,
        assets: [],
        references: ['elo-seguro'],
        directive:
          'Localização só com consentimento explícito do navegador e link para abrir no mapa; funciona também sem coordenadas.',
      },
      {
        id: 'privacidade',
        label: 'Privacidade por design (LGPD)',
        description:
          'Dados privados separados do que é público, consentimento e exclusão completa.',
        weeks: 1,
        stage: 1,
        assets: ['dados-legais'],
        references: ['elo-seguro'],
        directive:
          'Perfil público separado dos dados privados, nenhum dado coletado de visitantes anônimos, acesso a dado de terceiros responde 404 e exclusão apaga o histórico.',
      },
      {
        id: 'dispositivo-iot',
        label: 'Dispositivo com sensor (IoT)',
        description: 'Pulseira, coleira ou sensor com botão de alerta ligado ao sistema.',
        weeks: 3,
        stage: 2,
        assets: ['dispositivo'],
        references: ['elo-seguro'],
        directive:
          'Protótipo com ESP32, sensor e botão de alerta que decide no próprio dispositivo e se integra à API do sistema.',
      },
    ],
  },
  {
    id: 'presenca',
    label: 'Presença e alcance',
    features: [
      {
        id: 'identidade',
        label: 'Criação de logotipo e identidade visual',
        description: 'Para quem ainda não tem marca definida.',
        weeks: 1,
        stage: 1,
        assets: ['referencias'],
        references: [],
        directive:
          'Criar logotipo, paleta (um tom escuro, um claro e um acento) e tipografia antes das telas.',
      },
      {
        id: 'seo',
        label: 'SEO e Google Meu Negócio',
        description: 'Para a empresa ser encontrada no Google.',
        weeks: 0.5,
        stage: 1,
        assets: ['textos', 'contatos'],
        references: [],
        directive:
          'SEO técnico (títulos, descrições, dados estruturados, sitemap) e cadastro no Google Meu Negócio.',
      },
      {
        id: 'pwa',
        label: 'Instalável no celular (PWA)',
        description: 'Ícone na tela inicial, sem passar pelas lojas de aplicativos.',
        weeks: 1,
        stage: 1,
        assets: ['icone-app'],
        references: ['gestao-vendas-monitoramento', 'rede-social-academica'],
        directive: 'PWA com manifesto, ícones e página de instalação guiada.',
      },
      {
        id: 'blog',
        label: 'Blog ou notícias',
        description: 'Publicações para atrair visitas e mostrar autoridade.',
        weeks: 1,
        stage: 2,
        assets: ['textos'],
        references: [],
        directive: 'Blog com categorias, páginas otimizadas para busca e edição pelo painel.',
      },
      {
        id: 'idiomas',
        label: 'Site em mais de um idioma',
        description: 'Conteúdo em português e em outros idiomas.',
        weeks: 1,
        stage: 2,
        assets: ['traducoes'],
        references: [],
        directive: 'Internacionalização com troca de idioma e URLs próprias por idioma.',
      },
      {
        id: 'notificacoes',
        label: 'Notificações',
        description: 'Avisos por e-mail ou no celular.',
        weeks: 1,
        stage: 2,
        assets: [],
        references: [],
        directive: 'Notificações por e-mail e push para os eventos importantes do sistema.',
      },
      {
        id: 'analytics',
        label: 'Monitoramento de acessos',
        description: 'Quantas pessoas visitam e quais páginas mais acessam.',
        weeks: 0.25,
        stage: 1,
        assets: [],
        references: [],
        directive:
          'Analytics sem cookies e medição de desempenho real, sem contar áreas restritas (mesmo padrão deste portfólio).',
      },
    ],
  },
]

export const DEADLINES: { id: DeadlineId; label: string }[] = [
  { id: 'flexivel', label: 'Sem data definida' },
  { id: 'normal', label: 'Nos próximos 2 a 3 meses' },
  { id: 'urgente', label: 'O quanto antes' },
]

export const ALL_FEATURES: QuoteFeature[] = FEATURE_GROUPS.flatMap((group) => group.features)

export function findKind(id: string): ProjectKind | undefined {
  return PROJECT_KINDS.find((kind) => kind.id === id)
}

export function findFeature(id: string): QuoteFeature | undefined {
  return ALL_FEATURES.find((feature) => feature.id === id)
}
