import type { PortfolioProject } from '@/types/portfolio'

/**
 * Vitrine do portfólio — curadoria manual.
 *
 * - A ORDEM deste array é a ordem de exibição (e o padrão da home sem destaques escolhidos).
 * - `title` é o nome exibido; `repoName` é o nome real no GitHub (usado para buscar estrelas,
 *   data e linguagens dos repositórios públicos).
 * - Repositórios privados não aparecem na API pública do GitHub: tudo vem daqui.
 * - `draft: true` = texto provisório, pendente de revisão do autor.
 * - `academic: true` = exemplo de solução baseado em projeto acadêmico (contexto padronizado).
 * - `confidential: true` = projeto de cliente: nome genérico, sem links públicos e sem o nome
 *   real do cliente em nenhum texto (os endereços dos sistemas publicados o revelariam).
 */
export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    slug: 'gestao-vendas-monitoramento',
    repoName: 'privado-gestao-monitoramento',
    title: 'Gestão de Vendas e Serviços - Empresa de Monitoramento',
    context: 'Projeto real para cliente',
    visibility: 'private',
    confidential: true,
    summary:
      'Gestão de clientes, orçamentos, serviços e finanças para uma empresa de segurança eletrônica, com orçamento montado por voz com IA.',
    description:
      'Aplicação instalável (PWA) que cobre o ciclo comercial de uma empresa de monitoramento e CFTV: do cadastro do cliente ao orçamento aceito por link, da ordem de serviço ao pagamento e ao recibo enviado pelo WhatsApp. Relatórios por prestador mostram funil de vendas, custos, margens e lucro. A demonstração pública roda isolada, com dados fictícios e sem conexão com o banco de produção.',
    features: [
      'Painel com funil de vendas e agenda do dia, filtráveis por prestador',
      'Orçamentos com itens do catálogo, desconto e mão de obra em percentual ou valor fixo',
      'Envio do orçamento em PDF, WhatsApp ou e-mail, com link de aceite que aprova automaticamente',
      'Orçamento montado por voz com IA, que identifica o cliente e os itens do catálogo',
      'Fases do orçamento (rascunho, enviado, aprovado, convertido) e reabertura de vencidos',
      'Conversão em ordem de serviço com agendamento e acompanhamento da execução',
      'Pagamentos em dinheiro, PIX, cartão (até 12x) ou boleto, com barra de progresso',
      'Recibo em PDF enviado direto para o WhatsApp do cliente',
      'Catálogo com reajuste de preços em lote e balanço de custos e margens',
      'Controle de despesas e relatórios de receita, conversão e lucro por prestador',
      'Perfis de administrador e prestador, com exclusão protegida por senha',
      'Instalável na tela inicial (PWA) e demonstração pública com dados fictícios',
    ],
    stack: [
      'React',
      'TypeScript',
      'Vite',
      'Tailwind CSS',
      'shadcn/ui',
      'TanStack Query',
      'jsPDF',
      'PWA',
    ],
  },
  {
    slug: 'empresa-de-higienizacao',
    repoName: 'privado-higienizacao',
    title: 'Empresa de Higienização',
    context: 'Projeto real para cliente',
    visibility: 'private',
    confidential: true,
    summary:
      'Landing page, catálogo de orçamentos com envio para o WhatsApp e painel administrativo para uma empresa de higienização.',
    description:
      'Aplicação mobile-first feita para uma empresa de higienização e impermeabilização de estofados. O site do cliente une uma landing page de conversão a um catálogo interativo de serviços; o painel administrativo organiza funil de vendas, orçamentos, agenda, preços, estoque e caixa, com dados no Supabase atualizados em tempo real.',
    features: [
      'Catálogo com carrinho persistente e cobrança por unidade, par ou m² fracionado',
      'Pedido estruturado enviado direto para o WhatsApp da empresa',
      'Comparador de fotos antes/depois com arraste',
      'Orçamento enviado ao cliente por link de aceite: aceitar, renegociar ou recusar',
      'Agenda de serviços com lançamento automático no fluxo de caixa ao concluir',
      'Pesquisa de satisfação pós-serviço e publicação de depoimentos autorizados',
      'Gestão de preços (individual e reajuste em massa), estoque e insumos',
      'Supabase com regras de acesso (RLS) e tempo real; modo local para demonstração',
    ],
    stack: ['React', 'TypeScript', 'Vite', 'Supabase', 'CSS Modules'],
  },
  {
    slug: 'elo-seguro',
    repoName: 'privado-elo-seguro',
    title: 'Elo Seguro',
    context: 'Projeto real para cliente',
    visibility: 'private',
    confidential: true,
    summary:
      'Rede de proteção com QR Code e pulseira para evitar o desaparecimento de crianças, idosos com Alzheimer, pessoas com deficiência e pets.',
    description:
      'Plataforma que conecta a família a quem encontra uma pessoa vulnerável perdida. A família cadastra quem ela cuida e recebe um QR Code para pulseira, crachá, mochila ou coleira; quem encontra escaneia com a câmera do celular, vê apenas como ajudar e avisa a família com um toque, com a localização se permitir. A família acompanha o alerta no painel até resolver. Uma pulseira com sensor e botão de pânico dispara o alerta no próprio local, e todo o fluxo segue a LGPD desde o desenho.',
    features: [
      'QR Code com código aleatório e regenerável para pulseira, crachá, mochila ou coleira',
      'Página pública do QR Code sem cadastro nem aplicativo: mostra só o nome de tratamento e as instruções de cuidado',
      'Aviso à família com um toque, com localização enviada apenas com consentimento',
      'Painel da família com cadastro de dependentes, dados privados separados do perfil público e foto opcional',
      'Alertas em tempo real com linha do tempo, mapa e status (novo, visto e resolvido)',
      'Contato de apoio certo para cada caso: 190 e 192 para pessoas, 156 da Prefeitura para pets',
      'Pulseira com ESP32, sensor de distância, botão de pânico e display, que decide o alerta no próprio dispositivo',
      'LGPD por design: nenhum dado de quem encontra é coletado e excluir um cadastro apaga todo o histórico',
      'Versão de terminal em Python para operar sem navegador',
    ],
    stack: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Python', 'FastAPI', 'ESP32'],
  },
  {
    slug: 'adega-bordo',
    repoName: 'Landing-Page---Tema-Livre-CHP-Front-End-Design-',
    title: 'Adega Bordô',
    context: 'Exemplo de solução · baseado em projeto acadêmico',
    academic: true,
    visibility: 'public',
    liveUrl: 'https://sampaiodelvane.github.io/Landing-Page---Tema-Livre-CHP-Front-End-Design-/',
    summary:
      'Landing page de vendas de vinhos com catálogo de rótulos, carrinho completo e finalização do pedido.',
    description:
      'Landing page de uma adega com identidade visual própria: apresenta a marca, organiza os rótulos num catálogo com safra e preço e leva o cliente do carrinho ao resumo do pedido. O projeto também registra as pesquisas e as decisões de design e de identidade visual até a versão final.',
    features: [
      'Catálogo de rótulos com safra e preço; notas de avaliação só quando há fonte confiável',
      'Carrinho com adicionar, remover e alterar quantidades, subtotais e total',
      'Carrinho salvo no navegador (localStorage)',
      'Finalização com resumo do pedido e número gerado',
      'Layout responsivo com identidade visual própria',
    ],
    stack: ['HTML', 'CSS', 'JavaScript'],
  },
  {
    slug: 'novo-tv-time',
    repoName: 'CHP4-WebDevelopment',
    title: 'Novo TV Time',
    context: 'Exemplo de solução · baseado em projeto acadêmico',
    academic: true,
    visibility: 'public',
    summary:
      'Recriação do TV Time em React: acompanhe séries, temporadas e episódios com dados da API do TMDB.',
    description:
      'Trabalho acadêmico de Web Development que recria o app TV Time. O projeto seguiu Spec Driven Development: requisitos e arquitetura foram especificados e revisados antes do código. Os dados das séries vêm da API do TMDB e o progresso do usuário fica salvo no navegador.',
    features: [
      'Busca de séries na API do TMDB, em português',
      'Visão geral da série e navegação por temporadas e episódios',
      'Minha Lista com episódios assistidos e barra de progresso',
      'Página de estatísticas do que foi assistido',
      'Estados de carregamento, lista vazia, erro e página 404',
      'Progresso salvo no navegador (Web Storage API)',
    ],
    stack: ['React', 'JavaScript', 'Vite', 'TMDB API'],
  },
  {
    slug: 'escala-postos-combustivel',
    repoName: 'privado-escala-postos',
    title: 'Escala de Postos de Combustível',
    context: 'Sistema corporativo para cliente',
    visibility: 'private',
    confidential: true,
    summary:
      'Sistema para montar, validar, fechar e exportar as escalas de trabalho de uma rede de postos de combustível, com regras trabalhistas automáticas.',
    description:
      'Sistema corporativo de gestão de escalas operacionais de uma rede de postos de combustível. Gerentes montam a grade mensal de cada posto, o sistema valida as regras trabalhistas em tempo real e a administração fecha o período e exporta a escala para a folha de pagamento. O acesso é restrito a e-mails corporativos, com permissões por perfil.',
    features: [
      'Grade mensal de escala por posto e competência, com período configurável',
      'Validações trabalhistas automáticas: interjornada, folga semanal, domingo no período e dias consecutivos',
      'Justificativas obrigatórias para exceções antes da impressão',
      'Checklist de completude por posto e por colaborador',
      'Fechamento de período pelo administrador, bloqueando a edição dos gerentes',
      'Importação de postos e colaboradores por planilha XLSX',
      'Exportação em TXT no layout Senior 00800 (Troca de Horário)',
      'Impressão otimizada, com separação por turno',
      'Perfis de acesso (super admin, admin e gerente) com segurança no banco (RLS), restrito ao domínio corporativo do cliente',
    ],
    stack: ['React', 'TypeScript', 'TanStack Start', 'Tailwind CSS', 'shadcn/ui', 'PostgreSQL'],
  },
  {
    slug: 'terravis',
    repoName: 'TerraVis',
    title: 'TerraVis',
    context: 'Exemplo de solução · baseado em projeto acadêmico',
    academic: true,
    visibility: 'public',
    liveUrl: 'https://sampaiodelvane.github.io/TerraVis/',
    summary:
      'Plataforma de inteligência orbital que leva dados de satélite a pequenos e médios produtores rurais.',
    description:
      'Projeto desenvolvido em grupo: a página apresenta a TerraVis, plataforma que transforma dados espaciais abertos em decisões para o campo — monitoramento de lavouras, queimadas, enchentes e da melhor janela de plantio — e inclui a modelagem matemática dos indicadores.',
    features: [
      'Módulo NDVI: imagens do Sentinel-2 para detectar anomalias na vegetação',
      'Módulo Queimadas: focos de calor do NASA FIRMS próximos às propriedades',
      'Módulo Enchentes: radar Sentinel-1 SAR, que enxerga através de nuvens e chuva',
      'Módulo Plantio: 30 anos de histórico climático do Copernicus C3S',
      'Modelagem matemática do ciclo NDVI (polinomial) e do risco de queimada (exponencial)',
      'Gráficos dos modelos gerados com Python',
    ],
    stack: ['HTML', 'CSS', 'Python'],
  },
  {
    slug: 'rede-social-academica',
    repoName: 'privado-rede-social-academica',
    title: 'Rede Social Acadêmica',
    context: 'Exemplo de solução · baseado em projeto acadêmico',
    academic: true,
    visibility: 'private',
    summary:
      'Rede social exclusiva para os alunos de uma faculdade, com grupos de estudo e lista de tarefas para os trabalhos em equipe.',
    description:
      'Rede social restrita aos alunos de uma faculdade para organizar a vida acadêmica em grupo: os alunos criam grupos de estudo fechados e colaborativos e acompanham as tarefas de cada trabalho numa lista compartilhada. Usa contas e logins reais, com acesso limitado ao e-mail institucional.',
    features: [
      'Acesso restrito ao e-mail institucional dos alunos, com contas e login reais',
      'Criação de grupos de estudo fechados',
      'Grupos colaborativos entre os membros',
      'Lista de tarefas (to-do) dos trabalhos dentro de cada grupo',
    ],
    stack: ['TypeScript'],
  },
]

export function findProjectBySlug(slug: string): PortfolioProject | undefined {
  const normalized = slug.toLowerCase()
  return PORTFOLIO_PROJECTS.find((project) => project.slug === normalized)
}
