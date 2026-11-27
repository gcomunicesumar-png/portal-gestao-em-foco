export interface BlogArticle {
  id: number;
  title: string;
  tag: string;
  tagColor: string;
  author: string;
  date: string;
  image: string;
  body: string;
  usePadlet?: boolean;
}

export interface Oficina {
  id: string;
  title: string;
  icon: string;
  badgeBg: string;
  badgeText: string;
  description?: string;
  instructorName?: string;
  instructorBio?: string;
  instructors?: { name: string; bio: string }[];
  team?: string;
  videoUrl: string;
}

export interface Pilula {
  id: string;
  type: 'video' | 'audio' | 'pdf';
  typeLabel: string;
  typeBg: string;
  typeColor: string;
  category: string;
  title: string;
  description: string;
  videoUrl?: string;
  audioDriveUrl?: string;
  pdfUrl?: string;
}

export interface Evento {
  id: string;
  day: string;
  month: string;
  time: string;
  title: string;
  format: string;
}

export interface TeamMember {
  role: string;
  roleColor: string;
  name: string;
  description: string;
  image: string;
  borderClass: string;
}

export const TEAM_MEMBERS: TeamMember[] = [
  {
    role: "COORDENAÇÃO",
    roleColor: "text-brand-orange",
    name: "Profa. Coordenadora Ligia Fiedler",
    description: "Gestão Acadêmica & Coordenação Geral",
    image: "/assets/aistudio/image_7c0477d0.png",
    borderClass: "border-brand-orange"
  },
  {
    role: "PROFESSORA",
    roleColor: "text-brand-blue",
    name: "Profa. Paula Ramos",
    description: "Metodologia & Conteúdos EAD",
    image: "/assets/aistudio/image_2a3f92f6_2a3f92f6.png",
    borderClass: "border-brand-blue"
  },
  {
    role: "PROFESSOR",
    roleColor: "text-brand-blue",
    name: "Prof. Gabriel Servente",
    description: "Tecnologia & Práticas de Mercado",
    image: "/assets/aistudio/image_1c3f06c8_1c3f06c8.png",
    borderClass: "border-brand-blue"
  },
  {
    role: "PROFESSOR",
    roleColor: "text-brand-orange",
    name: "Prof. Ednilson de Oliveira",
    description: "Projetos & Extensão Universitária",
    image: "/assets/aistudio/image_35eac01e_35eac01e.png",
    borderClass: "border-brand-orange"
  }
];

export const BLOG_ARTICLES: Record<number, BlogArticle> = {
  9: {
    id: 9,
    title: "Três Tipos de Estratégias Comerciais: O Caminho para Vender Mais",
    tag: "ESTRATÉGIAS",
    tagColor: "text-blue-600",
    author: "Professor Gabriel Servente",
    date: "Artigo Novo",
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80",
    body: `<p class='mb-4 text-slate-700 leading-relaxed'>Neste artigo, quero apresentar a vocês <strong>três estratégias comerciais</strong> que podem ser aplicadas em diferentes tipos de negócios, independentemente do segmento ou porte da empresa.</p><p class='mb-4 text-slate-700 leading-relaxed'>Quando falamos em gestão comercial, é fundamental agir de forma estratégica, planejar ações e buscar alternativas que contribuam para o crescimento das vendas. Afinal, alcançar bons resultados não depende de uma única iniciativa, mas da combinação de diferentes estratégias, alinhadas aos objetivos do negócio.</p><p class='mb-6 text-slate-700 leading-relaxed font-medium bg-blue-50/70 p-4 rounded-xl border border-blue-100'>Ao conhecer e aplicar essas três estratégias, você poderá identificar novas oportunidades, fortalecer o relacionamento com os clientes e desenvolver ações mais eficientes para impulsionar as vendas e conquistar melhores resultados.</p><div class='mb-6 p-5 bg-white rounded-xl border border-slate-200 shadow-sm'><div class='flex items-center gap-3 mb-3'><span class='w-8 h-8 rounded-lg bg-blue-100 text-brand-blue font-black flex items-center justify-center font-heading text-sm'>I</span><h4 class='text-base font-extrabold text-navy-900 font-heading'>Estratégia do comercial I – Cliente de primeira venda</h4></div><p class='mb-3 text-slate-700 leading-relaxed text-xs sm:text-sm'>A estratégia do Comercial I consiste em <strong>atrair novos clientes</strong> para a organização, ou seja, pessoas que ainda não conhecem a empresa, seus produtos ou serviços. Nesse caso, estamos falando da conquista de clientes que realizarão sua primeira compra.</p><p class='mb-3 text-slate-700 leading-relaxed text-xs sm:text-sm'>Essa é uma das etapas mais desafiadoras do processo comercial, pois exige que a empresa invista em ações para tornar sua marca conhecida, despertar o interesse do público e transmitir confiança.</p><div class='my-3 p-3.5 bg-slate-50 rounded-lg border border-slate-200/80'><strong class='block text-navy-900 text-xs uppercase font-heading tracking-wide mb-1.5'><i class='fa-solid fa-bullhorn text-brand-blue mr-1.5'></i>Canais e Ferramentas para Atração:</strong><p class='text-xs text-slate-600 leading-relaxed'>Para desenvolver uma estratégia de Comercial I, podemos utilizar diferentes ferramentas e canais para atrair novos clientes, como campanhas no Facebook Ads e Google Ads, Perfil da Empresa no Google, gestão de redes sociais (feed, stories e lives), grupos de Facebook e WhatsApp, sites, blogs, canais no YouTube, vendas diretas e construção de funis de vendas.</p></div><p class='text-slate-700 text-xs sm:text-sm leading-relaxed'>Não existe uma única maneira de conquistar novos clientes. O ideal é combinar diferentes ações, movimentando-as simultaneamente e acompanhando os resultados para identificar quais estratégias funcionam melhor para o negócio. Dessa forma, a empresa amplia suas oportunidades de venda e reduz a dependência de um único canal de aquisição de clientes.</p></div><div class='mb-6 p-5 bg-white rounded-xl border border-slate-200 shadow-sm'><div class='flex items-center gap-3 mb-3'><span class='w-8 h-8 rounded-lg bg-amber-100 text-amber-700 font-black flex items-center justify-center font-heading text-sm'>II</span><h4 class='text-base font-extrabold text-navy-900 font-heading'>Estratégia do comercial II – Cliente recorrente</h4></div><p class='mb-3 text-slate-700 leading-relaxed text-xs sm:text-sm'>A estratégia do Comercial II consiste em <strong>vender novamente para clientes que já conhecem a empresa</strong> e adquiriram seus produtos ou serviços anteriormente. O objetivo é estimular novas compras, fortalecer o relacionamento com os clientes e construir vínculos comerciais duradouros.</p><p class='mb-3 text-slate-700 leading-relaxed text-xs sm:text-sm'>Essa estratégia pode ser uma das mais rentáveis para um negócio, pois, geralmente, o custo para vender a um cliente existente é menor do que o necessário para conquistar um novo. Além disso, como o cliente já conhece a empresa e teve uma experiência anterior com seus produtos ou serviços, a resistência à compra tende a ser menor, tornando o processo comercial mais rápido e facilitando a tomada de decisão.</p><div class='my-3 p-3.5 bg-amber-50/60 rounded-lg border border-amber-200/80'><strong class='block text-amber-900 text-xs uppercase font-heading tracking-wide mb-1.5'><i class='fa-solid fa-arrows-rotate text-amber-600 mr-1.5'></i>Ações Práticas Recomendadas:</strong><p class='text-xs text-slate-700 leading-relaxed'>Para colocar essa estratégia em prática, a empresa pode investir em ações de pós-venda, programas de fidelidade, ofertas exclusivas, condições especiais e contatos periódicos para identificar novas necessidades dos clientes.</p></div></div><div class='mb-6 p-5 bg-white rounded-xl border border-slate-200 shadow-sm'><div class='flex items-center gap-3 mb-3'><span class='w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 font-black flex items-center justify-center font-heading text-sm'>III</span><h4 class='text-base font-extrabold text-navy-900 font-heading'>Estratégia do comercial III – Parceiros de negócio</h4></div><p class='mb-3 text-slate-700 leading-relaxed text-xs sm:text-sm'>A estratégia do Comercial III consiste em <strong>estabelecer parcerias estratégicas</strong> com pessoas ou empresas que possam indicar nossos produtos ou serviços a potenciais clientes. Essa é uma maneira de ampliar o alcance comercial do negócio e gerar novas oportunidades de vendas por meio de relacionamentos profissionais.</p><p class='mb-2 text-slate-700 text-xs sm:text-sm font-semibold'>Essas parcerias podem acontecer de diferentes formas:</p><ul class='list-disc pl-5 mb-4 space-y-1.5 text-slate-700 text-xs sm:text-sm leading-relaxed'><li><strong>Comissões por indicação:</strong> Pagamento de comissões pelas indicações que resultarem em vendas, oferecendo ao parceiro uma porcentagem do valor obtido com o negócio.</li><li><strong>Parcerias baseadas na reciprocidade:</strong> Modelos nos quais ambas as partes se beneficiam ao indicar os serviços uma da outra, sem necessariamente envolver uma remuneração financeira.</li><li><strong>Recomendações espontâneas:</strong> Um excelente atendimento, a qualidade dos serviços prestados e a confiança construída ao longo do tempo podem estimular parceiros a recomendar espontaneamente a sua empresa.</li></ul><p class='text-slate-700 leading-relaxed text-xs sm:text-sm'>O grande diferencial dessa estratégia é que ela permite alcançar novos clientes por meio de pessoas ou organizações que já possuem um relacionamento de confiança com seu público. Dessa forma, as parcerias comerciais podem se tornar uma importante fonte de oportunidades e contribuir para o crescimento sustentável das vendas.</p></div><p class='font-bold text-navy-900 mt-6 pt-4 border-t border-slate-200'>Professor Gabriel Servente</p>`,
    usePadlet: false
  },
  8: {
    id: 8,
    title: "O Desafio e a Recompensa: Desvendando o Que Significa Ser Empreendedor",
    tag: "EMPREENDEDORISMO",
    tagColor: "text-indigo-600",
    author: "Equipe Organizadora",
    date: "Artigo Novo",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    body: "<p class='mb-4'>Ser empreendedor transcende a simples abertura de um negócio próprio. É uma mentalidade, uma postura diante da vida e do mercado, impulsionada pela visão, pela paixão e pela incessante busca por transformar ideias em realidade. É abraçar a incerteza, navegar pela complexidade e construir algo de valor, seja ele um produto inovador, um serviço diferenciado ou uma solução para um problema existente. Ser empreendedor é, em sua essência, um ato de coragem e de fé no próprio potencial de gerar impacto.</p><p class='mb-4'>No cerne do empreendedorismo reside a capacidade de identificar oportunidades. Enquanto muitos enxergam obstáculos, o empreendedor vislumbra lacunas no mercado, necessidades não atendidas ou maneiras mais eficientes de fazer as coisas. Essa percepção aguçada muitas vezes surge da experiência pessoal, da observação atenta do cotidiano ou de uma profunda compreensão de um determinado setor. Uma vez identificada a oportunidade, o empreendedor não se contenta em apenas reconhecê-la; ele se sente compelido a transformá-la em ação.</p><p class='mb-4'>Essa transição da ideia à concretização exige uma dose significativa de planejamento estratégico. O empreendedor precisa definir seu modelo de negócio, identificar seu público-alvo, analisar a concorrência, delinear suas estratégias de marketing e vendas, e, crucialmente, estruturar suas finanças. Um plano de negócios bem elaborado serve como um mapa, guiando o empreendedor através das diversas etapas de desenvolvimento e crescimento do seu empreendimento. Ele não precisa ser um documento estático e imutável, mas sim um guia flexível que se adapta às mudanças do mercado e aos aprendizados ao longo do caminho.</p><p class='mb-4'>No entanto, o empreendedorismo não se resume a planos e estratégias no papel. A execução é igualmente vital. É colocar a mão na massa, superar os desafios diários, lidar com imprevistos e manter a resiliência diante dos inevitáveis obstáculos. Essa fase exige disciplina, organização e a capacidade de priorizar tarefas. Muitas vezes, o empreendedor, especialmente no início, veste diversas 'chapéus', sendo responsável por diferentes áreas do negócio, desde o desenvolvimento do produto até o atendimento ao cliente.</p><p class='mb-4'>Um dos pilares fundamentais do empreendedorismo é a capacidade de aprender e se adaptar. O mercado é dinâmico, as tecnologias evoluem rapidamente e as preferências dos consumidores mudam. Um empreendedor de sucesso está sempre atento às tendências, buscando conhecimento, coletando feedback e ajustando sua rota quando necessário. A flexibilidade e a agilidade são características essenciais para sobreviver e prosperar em um ambiente de constante transformação.</p><h4 class='font-bold text-navy-900 text-lg mb-3 mt-6 font-heading'>Passos Essenciais para a Jornada Empreendedora:</h4><ul class='list-disc pl-5 mb-6 space-y-2 text-slate-700'><li><strong>Identifique uma Oportunidade:</strong> Observe o mercado, identifique problemas e necessidades não atendidas.</li><li><strong>Valide sua Ideia:</strong> Converse com clientes potenciais e estude a concorrência.</li><li><strong>Elabore um Plano de Negócios:</strong> Estruture modelo de negócios e projeções financeiras.</li><li><strong>Foque no Cliente:</strong> Coloque o cliente no centro do seu negócio e entregue valor real.</li><li><strong>Aprenda e Adapte-se:</strong> Mantenha a ética, resiliência e constante aprimoramento.</li></ul><p class='font-bold text-navy-900'>Equipe Organizadora.</p>",
    usePadlet: false
  },
  7: {
    id: 7,
    title: "Linha do Tempo – A Evolução das Vendas (1900 até o Futuro)",
    tag: "LINHA DO TEMPO",
    tagColor: "text-amber-500",
    author: "Equipe Pedagógica",
    date: "Artigo Novo",
    image: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=1200&q=80",
    body: "<div class='mt-2 mb-4'><p class='mb-6 font-medium text-slate-700'>A evolução comercial reflete as mudanças na sociedade, na tecnologia e no comportamento de consumo ao longo do último século. Acompanhe os principais marcos históricos:</p><div class='border-l-2 border-slate-300 ml-3 space-y-8 py-2'><div class='relative pl-6'><div class='absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-slate-300 border-4 border-slate-50'></div><h4 class='font-extrabold text-slate-500 text-sm font-heading tracking-wider'>1900–1950</h4><strong class='text-navy-900 block mt-1 text-base'>Venda direta e relacionamento</strong><p class='mt-1.5 text-slate-600'>Vendedores porta a porta e vendas baseadas em confiança pessoal. Ênfase em relações humanas.</p></div><div class='relative pl-6'><div class='absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-slate-400 border-4 border-slate-50'></div><h4 class='font-extrabold text-slate-500 text-sm font-heading tracking-wider'>1950–1980</h4><strong class='text-navy-900 block mt-1 text-base'>Explosão do marketing e propaganda</strong><p class='mt-1.5 text-slate-600'>Surgem técnicas mais agressivas de persuasão. Época de ouro da publicidade tradicional (TV, rádio, jornais).</p></div><div class='relative pl-6'><div class='absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-slate-500 border-4 border-slate-50'></div><h4 class='font-extrabold text-slate-500 text-sm font-heading tracking-wider'>1980–2000</h4><strong class='text-navy-900 block mt-1 text-base'>Vendas consultivas</strong><p class='mt-1.5 text-slate-600'>Foco na escuta ativa, entender o cliente, oferecer soluções personalizadas. Cresce o uso de CRM e segmentação.</p></div><div class='relative pl-6'><div class='absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-brand-orange/60 border-4 border-slate-50'></div><h4 class='font-extrabold text-brand-orange text-sm font-heading tracking-wider'>2000–2015</h4><strong class='text-navy-900 block mt-1 text-base'>Era digital</strong><p class='mt-1.5 text-slate-600'>Vendas online ganham força. E-commerce, redes sociais e estratégias multicanais mudam o comportamento do consumidor.</p></div><div class='relative pl-6'><div class='absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-brand-orange border-4 border-slate-50 shadow-sm'></div><h4 class='font-extrabold text-brand-orange text-sm font-heading tracking-wider'>2015–2020</h4><strong class='text-navy-900 block mt-1 text-base'>Vendas centradas no cliente</strong><p class='mt-1.5 text-slate-600'>A experiência do cliente se torna o diferencial. Uso de dados, automação e marketing de conteúdo crescem.</p></div><div class='relative pl-6'><div class='absolute -left-[11px] top-0 w-5 h-5 rounded-full bg-brand-blue border-4 border-slate-50 shadow-md'></div><h4 class='font-extrabold text-brand-blue text-sm font-heading tracking-wider'>2021–HOJE</h4><strong class='text-navy-900 block mt-1 text-base'>Vendas híbridas e inteligência artificial</strong><p class='mt-1.5 text-slate-600'>Vendedores precisam integrar canais digitais e humanos. Ferramentas como CRMs inteligentes, chatbots e análise preditiva se tornam comuns.</p></div><div class='relative pl-6'><div class='absolute -left-[11px] top-0 w-5 h-5 rounded-full bg-indigo-600 border-4 border-slate-50 shadow-md animate-pulse'></div><h4 class='font-extrabold text-indigo-600 text-sm font-heading tracking-wider'>FUTURO PRÓXIMO</h4><strong class='text-indigo-900 block mt-1 text-base'>Vendedor como estrategista e especialista</strong><p class='mt-1.5 text-slate-600'>Profissionais que combinam empatia, dados e visão de mercado. A pergunta que fica para nosso debate é: <strong>o que não pode ser automatizado nas vendas?</strong></p></div></div></div>",
    usePadlet: false
  },
  6: {
    id: 6,
    title: "O Vendedor do Futuro: mais humano, mais digital, mais estratégico",
    tag: "VENDAS",
    tagColor: "text-brand-blue",
    author: "Equipe Pedagógica",
    date: "Artigo Novo",
    image: "https://images.unsplash.com/photo-1552581234-26160f608093?auto=format&fit=crop&w=1200&q=80",
    body: "Durante muito tempo, a imagem do vendedor foi associada à insistência, ao dom da palavra ou à persuasão. No entanto, esse perfil já não é suficiente — e, em muitos casos, é até ultrapassado. O vendedor do futuro não será apenas aquele que fala bem, mas o que escuta melhor, entende dados, domina tecnologia e se adapta com inteligência aos diversos perfis de clientes.<br><br>Vivemos uma era de consumidores mais exigentes, conectados e impacientes. Antes de falar com um vendedor, o cliente já pesquisou, comparou preços, leu avaliações e formou uma opinião. Isso muda completamente o jogo: o vendedor deixou de ser a principal fonte de informação para se tornar um parceiro estratégico na decisão de compra.<br><br>Esse novo profissional precisa dominar ferramentas digitais, conhecer o comportamento do consumidor e usar dados para personalizar o atendimento. Softwares de CRM, plataformas de automação, redes sociais e inteligência artificial já fazem parte do dia a dia da área comercial. Mas nenhuma dessas ferramentas substitui o fator humano — elas amplificam a capacidade de conexão, desde que o profissional saiba usá-las com empatia e propósito.<br><br><strong>Equipe organizadora.</strong>",
    usePadlet: false
  },
  5: {
    id: 5,
    title: "Uso de Inteligência Artificial x Consumo de água: você já pensou nessa relação?",
    tag: "SUSTENTABILIDADE",
    tagColor: "text-teal-600",
    author: "Professor Me. Ednilson de Oliveira",
    date: "2 dias atrás",
    image: "https://images.unsplash.com/photo-1618044733300-9472054094ee?auto=format&fit=crop&w=1200&q=80",
    body: "O debate sobre a Inteligência Artificial, mais especificamente sobre os usos possíveis dessa tecnologia, ganhou uma dimensão muito maior no Brasil a partir de 2022, com o lançamento e a popularização do ChatGPT. De lá para cá, muitas foram as frentes de discussão: a IA vai substituir empregos? O estudante pode usar o ChatGPT? O que acontecerá com os professores? Como ficam os direitos autorais? Como regular a IA? E tantas outras questões que ainda estão longe de se esgotar.<br><br>Neste breve artigo, não temos a intenção de responder a todas essas perguntas, mas de trazer para a discussão outro aspecto, menos visível e talvez por isso mesmo, pouco debatido: <strong>a relação entre o uso da Inteligência Artificial e o consumo de água.</strong><br><br>Mas o que água tem a ver com Inteligência Artificial?<br><br>Para responder a essa pergunta, precisamos olhar para além da tela do computador ou do celular. Quando fazemos uma pergunta ao ChatGPT, geramos uma imagem com IA ou utilizamos qualquer outro sistema baseado em modelos de inteligência artificial, existe uma infraestrutura física trabalhando nos bastidores. São os chamados data centers, grandes instalações que abrigam milhares de servidores responsáveis pelo processamento e armazenamento dos dados.<br><br>Esses equipamentos consomem grandes quantidades de energia e, naturalmente, geram calor. Para que possam continuar funcionando de maneira segura e eficiente, precisam ser resfriados. E é justamente nesse ponto que a água entra nessa história.<br><br>Pense nisso!<br><br>Fonte: <a href='https://g1.globo.com/meio-ambiente/cop-30/noticia/2025/09/13/fazer-perguntas-para-ia-pode-consumir-agua-suficiente-para-abastecer-cidades-brasileiras-veja-lista.ghtml' target='_blank' class='text-brand-blue hover:underline font-bold'>G1 Meio Ambiente</a><br><br><strong>Professor Me. Ednilson de Oliveira</strong>",
    usePadlet: false
  },
  4: {
    id: 4,
    title: "Inteligência Artificial: Da ficção à realidade cotidiana",
    tag: "TECNOLOGIA",
    tagColor: "text-purple-600",
    author: "Equipe Pedagógica",
    date: "3 dias atrás",
    image: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1200&q=80",
    body: "A ideia de máquinas capazes de “pensar” não é nova. Desde a Antiguidade, sonhamos com autômatos, mas foi apenas na metade do século XX que a Inteligência Artificial (IA) começou a tomar forma. Em 1956, no famoso encontro de Dartmouth College, nos EUA, o termo 'Inteligência Artificial' foi cunhado, e os primeiros programas que simulavam o raciocínio lógico humano surgiram.<br><br>Hoje, a IA já não é mais apenas um conceito de laboratório. Ela está presente nos assistentes virtuais, nos algoritmos que personalizam redes sociais, nos diagnósticos médicos e até nas decisões de negócios.<br><br><strong>Participe do Fórum abaixo, dê sua opinião!</strong>",
    usePadlet: true
  },
  2: {
    id: 2,
    title: "Liderança Empática em Equipes Remotas de Vendas",
    tag: "LIDERANÇA",
    tagColor: "text-brand-orange",
    author: "Profa. Mariana Costa",
    date: "5 dias atrás",
    image: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1200&q=80",
    body: "<p class='mb-3'>Coordenar times a distância exige métricas claras e relacionamentos baseados na confiança. Debatemos as melhores práticas para manter a motivação dos vendedores e evitar a sobrecarga de reuniões virtuais.</p><p class='mb-3'>A liderança empática não se trata apenas de ser amigável, mas de compreender genuinamente as dificuldades individuais de cada membro da equipe. Em um ambiente remoto, onde as pistas não-verbais são limitadas, o líder precisa desenvolver uma escuta ativa muito mais apurada.</p>",
    usePadlet: false
  },
  3: {
    id: 3,
    title: "Transição de Carreira: Do Ensino EAD para Cargos Executivos",
    tag: "CARREIRA",
    tagColor: "text-navy-900",
    author: "Tutor Lucas Santos",
    date: "1 semana atrás",
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80",
    body: "<p class='mb-3'>O ensino EAD desenvolve competências fundamentais como autogestão e disciplina. Veja relatos de alunos que aplicaram os projetos do curso em empresas e conquistaram promoções no mercado.</p><p class='mb-3'>Historicamente, existia um certo estigma em relação à educação a distância. Hoje, os recrutadores de cargos executivos valorizam imensamente os profissionais formados em EAD, pois sabem que este formato exige um alto grau de organização pessoal e gestão de tempo.</p>",
    usePadlet: false
  }
};

export const OFICINAS: Oficina[] = [
  {
    id: "mb",
    title: "Como utilizar a Minha Biblioteca MB",
    icon: "fa-book-bookmark",
    badgeBg: "bg-blue-100",
    badgeText: "text-blue-600",
    description: "Nesta oficina, um passo a passo sobre como utilizar a Minha Biblioteca. Uma importante plataforma digital, contendo um vasto acervo, com mais de 15.000 títulos, nas diversas áreas do conhecimento.",
    team: "Equipe Pedagógica",
    videoUrl: "8Wc9Y4l0izI"
  },
  {
    id: "green",
    title: "Diferenciando Marketing Verde de Greenwashing",
    icon: "fa-leaf",
    badgeBg: "bg-green-100",
    badgeText: "text-green-600",
    instructorName: "Profª Cláudia Batistela",
    instructorBio: "Graduada em Publicidade/Propaganda e Pedagogia. MBA em Marketing. Experiência de mercado em agências de publicidade e docência superior desde 2005.",
    videoUrl: "cvyKc1E1ZR4"
  },
  {
    id: "mei",
    title: "MEI na Prática: O Caminho para o Empreendedorismo",
    icon: "fa-briefcase",
    badgeBg: "bg-amber-100",
    badgeText: "text-amber-600",
    instructors: [
      { name: "Profª Flávia Segate", bio: "Mestre em Administração. Consultora empresarial com vasta experiência prática contábil." },
      { name: "Profª Ana Paula da Costa", bio: "Especialista em Gestão Pública e Metodologias Ágeis." }
    ],
    videoUrl: "https://www.youtube.com/embed/uSMenSIl_X8?si=l34-c8B0QEUeZIra"
  },
  {
    id: "comunicacao",
    title: "Comunicação e Linguagem para Criação de Conteúdo",
    icon: "fa-mobile-screen",
    badgeBg: "bg-purple-100",
    badgeText: "text-purple-600",
    instructorName: "Prof. Andrey Cruz",
    instructorBio: "Mestre em Educação. Produtor de conteúdo focado em Mídias, Educomunicação e Estudos Raciais.",
    videoUrl: "ZwIkutaxaFs"
  },
  {
    id: "forms",
    title: "Google Forms: Como gerar questionários para pesquisas",
    icon: "fa-clipboard-list",
    badgeBg: "bg-red-100",
    badgeText: "text-red-600",
    instructorName: "Profª Nayara Pelegrinello",
    instructorBio: "Mestre e Doutoranda em Administração (Marketing). Atuação em negócios, marketing, eventos e vendas.",
    videoUrl: "87CjqwmXklc"
  },
  {
    id: "ciencia",
    title: "Ciência é para mim?",
    icon: "fa-flask",
    badgeBg: "bg-teal-100",
    badgeText: "text-teal-600",
    instructorName: "Profª Juliana Marangon",
    instructorBio: "Doutora em Administração. Visiting student researcher na Universidade de Stanford. Docente de Pós-Graduação na Unicesumar.",
    videoUrl: "XCHGQ-5ptT8"
  },
  {
    id: "carreira4",
    title: "Carreira 4.0: autogestão e adaptação em um mundo profissional em transformação",
    icon: "fa-user-gear",
    badgeBg: "bg-indigo-100",
    badgeText: "text-indigo-600",
    description: "Nesta oficina, compreenda como desenvolver competências essenciais de autogestão, inteligência emocional e resiliência para guiar sua trajetória profissional em cenários dinâmicos e altamente tecnológicos.",
    team: "Equipe Pedagógica",
    videoUrl: "https://www.youtube.com/live/T2RXtX3dOhg"
  },
  {
    id: "ia_corp",
    title: "Inovação e Tendências: O impacto da I.A no mundo corporativo",
    icon: "fa-microchip",
    badgeBg: "bg-violet-100",
    badgeText: "text-violet-600",
    description: "Nesta oficina, explore como a Inteligência Artificial está transformando os modelos de negócios, a tomada de decisão estratégica e a produtividade nas organizações contemporâneas.",
    team: "Cluster de Gestão e Negócios Unicesumar",
    videoUrl: "https://www.youtube.com/watch?v=OPQsB4uo_To"
  }
];

export const PILULAS: Pilula[] = [
  {
    id: "p1",
    type: "video",
    typeLabel: "Vídeo • YouTube",
    typeBg: "bg-red-50",
    typeColor: "text-red-600",
    category: "Gestão de Estoques",
    title: "Curva ABC na Prática Comercial",
    description: "Aprenda a categorizar produtos A, B e C para otimizar o capital de giro da sua loja.",
    videoUrl: "9ak5v3x2clg"
  },
  {
    id: "p2",
    type: "audio",
    typeLabel: "Áudio • 5 min",
    typeBg: "bg-purple-50",
    typeColor: "text-purple-600",
    category: "Negociação",
    title: "3 Gatilhos Mentais de Fechamento",
    description: "Como utilizar escassez, urgência e prova social para fechar contratos de vendas.",
    videoUrl: ""
  },
  {
    id: "p3",
    type: "audio",
    typeLabel: "Áudio • Podcast",
    typeBg: "bg-purple-50",
    typeColor: "text-purple-600",
    category: "Mercado",
    title: "Tendências em Gestão Comercial",
    description: "Ouça nosso bate-papo sobre as novas demandas do mercado e como se preparar para o futuro.",
    audioDriveUrl: "https://drive.google.com/file/d/1eRUIFSs1pgkJVtDE4N22ebmw0bkyiHc0/view?usp=sharing"
  },
  {
    id: "p4",
    type: "audio",
    typeLabel: "Áudio • Podcast",
    typeBg: "bg-purple-50",
    typeColor: "text-purple-600",
    category: "Conteúdo Extra",
    title: "Oratória Estratégica - Do Controle do Nervosismo a Era Digital",
    description: "Aprofunde seus conhecimentos com mais este episódio exclusivo em áudio para alunos.",
    audioDriveUrl: "https://drive.google.com/file/d/1GGPSY2JgCUPBd_kGXIXgjJOhoTc5YUHM/view?usp=sharing"
  },
  {
    id: "p5",
    type: "audio",
    typeLabel: "Áudio • Podcast",
    typeBg: "bg-purple-50",
    typeColor: "text-purple-600",
    category: "Sustentabilidade",
    title: "Inteligência Artificial e o Consumo Oculto de Água",
    description: "Reflexão importante sobre os impactos ambientais invisíveis gerados pelo uso crescente de novas tecnologias.",
    audioDriveUrl: "https://drive.google.com/file/d/1h4NV7zTKwSBCOUznV_99eaMUY18dRG5C/view?usp=sharing"
  },
  {
    id: "p6",
    type: "pdf",
    typeLabel: "Resumo PDF / Material",
    typeBg: "bg-orange-50",
    typeColor: "text-brand-orange",
    category: "Indicadores KPIs",
    title: "Infográfico: CAC vs. LTV",
    description: "Guia visual para cálculo do Custo de Aquisição de Clientes e Lifetime Value.",
    pdfUrl: "https://drive.google.com/file/d/1WPd4Sn0jZcfm4edqG2eVWRZkKF9E9Vc8/view?usp=drive_link"
  }
];

export const EVENTOS: Evento[] = [
  {
    id: "e1",
    day: "23",
    month: "ABR",
    time: "19h às 21h",
    title: "Palestra: O Futuro do Trabalho na Gestão Comercial",
    format: "Transmissão Online EAD"
  },
  {
    id: "e2",
    day: "15",
    month: "MAI",
    time: "14h às 17h",
    title: "Workshop: Técnicas Avançadas de Negociação",
    format: "Google Meet Interativo"
  },
  {
    id: "e3",
    day: "28",
    month: "MAI",
    time: "09h às 17h",
    title: "VIII Encontro de Inovação e Vendas Varejistas",
    format: "Canal do YouTube EAD"
  },
  {
    id: "e4",
    day: "10",
    month: "JUN",
    time: "19h às 21h",
    title: "Mesa-Redonda: Tendências em Vendas B2B",
    format: "Sala Virtual de Tutoria"
  }
];

export const FAQ_EXTENSAO = [
  {
    q: "O QUE É A EXTENSÃO UNIVERSITÁRIA?",
    a: "A extensão se integra à matriz curricular e se refere à inclusão de atividades e projetos que vão além do currículo acadêmico formal, e oferecem oportunidades adicionais de aprendizado e envolvimento dos estudantes. A extensão universitária busca complementar a formação dos alunos, proporcionando experiências enriquecedoras."
  },
  {
    q: "O QUE SÃO ATIVIDADES DE EXTENSÃO?",
    a: "São atividades que envolvem diretamente as comunidades externas à instituição de ensino, vinculadas à formação na Educação Superior dos estudantes."
  },
  {
    q: "SOBRE A NORMA QUE ESTABELECE AS DIRETRIZES SOBRE EXTENSÃO UNIVERSITÁRIA.",
    a: "As diretrizes que tratam sobre a extensão universitária estão amparadas na Resolução nº 7, de 18 de dezembro de 2018, que estabelece as Diretrizes para a Extensão na Educação Superior Brasileira (universidades públicas e privadas).",
    link: "https://www.gov.br/mec/pt-br/cne/pdf/normas-classificadas-por-assunto/extensao-na-educacao-superior-brasileira/rces007_18.pdf",
    linkText: "Portal MEC (PDF Oficial)"
  },
  {
    q: "AS ATIVIDADES DE EXTENSÃO SÃO OBRIGATÓRIAS?",
    a: "Sim. A carga horária referente as Atividades de extensão devem ser cumpridas, pois é um componente obrigatório, e é parte do currículo escolar."
  },
  {
    q: "AS ATIVIDADES DE EXTENSÃO VALEM NOTA?",
    a: "Não. Apesar de serem obrigatórias para que o aluno consiga concluir seu curso, elas não valem nota."
  },
  {
    q: "QUAL A CARGA HORÁRIA NECESSÁRIA A SER CUMPRIDA NA EXTENSÃO UNIVERSITÁRIA?",
    a: "Ao todo é preciso que você cumpra 10% da carga horária do seu curso. No caso de cursos tecnólogos, isso corresponde a 169 horas."
  },
  {
    q: "ONDE ENCONTRO AS ATIVIDADES PARA PODER REALIZAR?",
    a: "Para você aluno Unicesumar, as Atividades de extensão estão disponíveis no seu ambiente de estudos, o Studeo - através do menu esquerdo, na seção “Extensão”."
  },
  {
    q: "CASO EU FIQUE COM DÚVIDAS, E PRECISE DE ORIENTAÇÕES, A QUEM DEVO RECORRER?",
    a: "Caso surja alguma dúvida sobre Extensão Universitária, ou sobre alguma atividade, você pode entrar em contato com o seu Professor Mediador, na ferramenta “Fale com o Mediador”."
  }
];

export interface JornadaCarouselSlide {
  id: string;
  type: 'studeo' | 'mediador' | 'proposito';
  title: string;
  subtitle: string;
  leftImage?: string;
  leftLogo?: string;
  rightImage?: string;
}

export const JORNADA_CAROUSEL_SLIDES: JornadaCarouselSlide[] = [
  {
    id: 'slide-studeo',
    type: 'studeo',
    title: 'Studeo, o ambiente da sua jornada acadêmica',
    subtitle: 'Acesse em seu Studeo, suas aulas, livros, fóruns, materiais complementares, biblioteca, e muito mais',
    leftLogo: '/assets/aistudio/image_c50bbf7c.png',
    rightImage: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'slide-mediador',
    type: 'mediador',
    title: 'Fale com o Mediador: você não está sozinho!',
    subtitle: 'Do início ao fim da sua jornada, conte com o apoio de professores',
    leftImage: '/assets/aistudio/image_eeee4af3.png'
  },
  {
    id: 'slide-proposito',
    type: 'proposito',
    title: 'Você tem um propósito? Nós estamos aqui para apoiá-lo!',
    subtitle: 'Estamos com você, em sua jornada. Conte conosco!',
    leftImage: '/assets/aistudio/student_smiling_books.jpg'
  }
];


