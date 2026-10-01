/* ==========================================================================
   Conteúdo da seção "Sobre Nós"
   --------------------------------------------------------------------------
   Os textos institucionais ficam separados do componente de propósito: são
   conteúdo editorial, revisado por pessoas que não precisam mexer em JSX.
   Para alterar um texto, basta editar este arquivo.

   Campos de cada cartão:
     cor       -> fundo do cartão na seção
     modalCor  -> tom mais escuro, usado no cabeçalho do modal e nos destaques
     icone     -> ícone do Font Awesome
     titulo    -> título curto exibido no cartão
     desc      -> chamada de uma linha
     items     -> tópicos em lista dentro do cartão
     modal     -> conteúdo completo aberto pelo botão "Leia sobre"
   ========================================================================== */

export const CARTOES_SOBRE_NOS = [
  {
    id: 1,
    cor: '#5a9e47',
    modalCor: '#3a7a2e',
    icone: 'fa-recycle',
    titulo: 'Nossa Missão',
    desc: 'Promover a sustentabilidade e a preservação ambiental através da coleta responsável e destinação correta de resíduos eletrônicos.',
    items: ['Reduzir o impacto ambiental dos eletrônicos.', 'Incentivar a economia circular e a reciclagem.'],
    modal: {
      intro: 'Nossa missão vai além da coleta: somos agentes de transformação ambiental e social, comprometidos com um futuro mais limpo e sustentável para todos.',
      paragraphs: [
        'A Eco Tech nasceu da necessidade urgente de dar uma destinação correta aos resíduos eletrônicos que crescem a cada ano no Brasil. Acreditamos que tecnologia e meio ambiente podem coexistir de forma harmoniosa, desde que haja responsabilidade no ciclo de vida dos produtos.',
        'Trabalhamos em parceria com empresas, escolas, condomínios e prefeituras para garantir que cada equipamento coletado seja tratado com o máximo de segurança ambiental. Nossos processos seguem a Política Nacional de Resíduos Sólidos (Lei 12.305/2010), garantindo rastreabilidade e conformidade legal.',
        'Além da coleta, investimos em educação ambiental: realizamos palestras, campanhas e workshops para conscientizar a população sobre os impactos do lixo eletrônico e a importância do descarte correto.',
      ],
      destaques: [
        { icone: '🌱', texto: 'Coleta 100% ambientalmente responsável' },
        { icone: '📋', texto: 'Certificado de descarte emitido a cada coleta' },
        { icone: '🤝', texto: 'Parcerias com mais de 50 empresas locais' },
        { icone: '♻️', texto: 'Materiais reaproveitados na cadeia produtiva' },
      ],
      link: 'https://greeneletron.org.br/blog/como-o-descarte-incorreto-de-eletronicos-impacta-a-saude-e-o-meio-ambiente/',
      linkLabel: 'Saiba mais sobre descarte responsável',
    },
  },
  {
    id: 2,
    cor: '#4a7fb5',
    modalCor: '#2c5f8a',
    icone: 'fa-bullseye',
    titulo: 'Nosso Objetivo',
    desc: 'Tornar o descarte de lixo eletrônico acessível, seguro e eficiente para empresas e cidadãos em toda a nossa região.',
    items: ['Facilitar a logística de coleta segura.', 'Conscientizar a comunidade sobre o descarte verde.'],
    modal: {
      intro: 'Queremos ser a solução mais acessível e confiável para o descarte de eletrônicos, eliminando barreiras e tornando o processo simples para qualquer pessoa ou empresa.',
      paragraphs: [
        'Nossa plataforma digital foi desenvolvida para que o agendamento de coleta seja rápido e sem burocracia. Em poucos cliques, você informa o tipo de equipamento, o endereço e a data preferida — e nós cuidamos de todo o resto.',
        'Atendemos desde grandes corporações com centenas de equipamentos até cidadãos com um único celular para descartar. Acreditamos que o acesso ao descarte correto deve ser democrático, independente do volume ou do porte do cliente.',
        'Nosso objetivo de longo prazo é expandir nossa rede de coleta para cobrir toda a região, com pontos físicos de entrega, parcerias com comércios locais e uma frota dedicada de coleta domiciliar agendada.',
      ],
      destaques: [
        { icone: '📱', texto: 'Agendamento online em menos de 3 minutos' },
        { icone: '🚚', texto: 'Coleta domiciliar e empresarial' },
        { icone: '🏢', texto: 'Soluções para empresas de todos os portes' },
        { icone: '🗺️', texto: 'Mapa de pontos de coleta em expansão' },
      ],
      link: 'https://www.cnnbrasil.com.br/tecnologia/lixo-eletronico-chegou-a-nivel-recorde-entenda-o-problema/',
      linkLabel: 'Entenda o problema do lixo eletrônico',
    },
  },
  {
    id: 3,
    cor: '#d4823a',
    modalCor: '#a85e20',
    icone: 'fa-rocket',
    titulo: 'Por Que Nos Escolher',
    desc: 'Lista de pontos fortes da empresa em bullet points:',
    items: ['Coleta prática e agendada.', 'Segurança e destruição total de dados.', 'Certificação de descarte ecológico.'],
    modal: {
      intro: 'Escolher a Eco Tech é garantir que seus resíduos eletrônicos serão tratados com total responsabilidade ambiental, segurança de dados e transparência em cada etapa do processo.',
      paragraphs: [
        'Diferentemente de empresas comuns de coleta, somos especializados exclusivamente em resíduos eletrônicos. Nossa equipe é treinada para identificar, classificar e encaminhar cada tipo de equipamento para o parceiro de reciclagem mais adequado.',
        'A segurança de dados é uma de nossas principais prioridades. Todos os dispositivos de armazenamento (HDs, SSDs, pendrives, celulares) passam por destruição certificada dos dados antes de qualquer processamento, garantindo total conformidade com a LGPD.',
        'Emitimos um Certificado de Destinação Final para cada coleta realizada, documento que comprova o descarte correto e pode ser usado pelas empresas em relatórios de sustentabilidade, auditorias e certificações ambientais.',
      ],
      destaques: [
        { icone: '🔒', texto: 'Destruição certificada de dados (LGPD)' },
        { icone: '📜', texto: 'Certificado de destinação final' },
        { icone: '⭐', texto: 'Equipe especializada em e-lixo' },
        { icone: '🌿', texto: 'Zero envio para aterros ou lixões' },
      ],
      link: 'https://www.iberdrola.com/sustentabilidade/poluicao-do-solo-causas-consequencias-solucoes',
      linkLabel: 'Entenda os riscos do descarte inadequado',
    },
  },
];
