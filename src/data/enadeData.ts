// Questions data for ENADE 2022 Quiz
export const enadeQuestionsData = [
  {
    "id": 1,
    "num": "01",
    "category": "Formação Geral",
    "theme": "Democracia Representativa e Instituições",
    "context": "TEXTO 1\nA democracia representativa exige, para o seu funcionamento, um conjunto de características, as quais podem ser compreendidas como instituições. São elas: Funcionários eleitos; Eleições livres, justas e frequentes; Sufrágio inclusivo; Direito de concorrer a cargos eletivos; Liberdade de expressão; Fontes de informação diversificadas; Autonomia para as associações. Entre as categorias mencionadas, destacam-se duas como pilares do regime democrático.\n\nLiberdade de expressão: os cidadãos têm o direito de se expressar, sem o perigo de punições severas, quanto aos assuntos políticos de uma forma geral, o que inclui a liberdade de criticar os funcionários do governo, o governo em si, o regime, a ordem socioeconômica e a ideologia dominante.\n\nFontes de informação diversificadas: os cidadãos têm o direito de buscar fontes de informação, alternativas, diversificadas e independentes. Ademais, a existência de fontes de informação alternativa deve ser protegida por lei.\n\nTEXTO 2\nEmbora os regimes políticos possam ser derrubados e as ideologias criticadas e destituídas de sua legitimidade, por trás de um regime e de sua ideologia há sempre um modo de pensar e de sentir, uma série de hábitos culturais, uma nebulosa de instintos obscuros e de pulsões insondáveis.\n\nTEXTO 3\nA figura a seguir exemplifica algumas condutas que, segundo Umberto Eco, podem ser consideradas contraditórias aos princípios democráticos.",
    "reference": "TEXTO 1: DAHL, R. A. Sobre a democracia, EDU: UnB, 2001 (adaptado). | TEXTO 2: ECO, U. O Fascismo Eterno. In: Cinco escritos Morais. Editora Record: Rio de Janeiro, 2002 (adaptado). | TEXTO 3: Disponível em: https://www.facebook.com/EditoraRecord/photos. Acesso em: 18 ago. 2022 (adaptado).",
    "support": "<div class=\"my-4 p-3 bg-white rounded-xl border border-slate-200 shadow-sm text-center\"><img src=\"/assets/enade_images/q01_condutas_democraticas.png\" alt=\"Condutas contraditórias aos princípios democráticos segundo Umberto Eco\" class=\"max-h-72 mx-auto object-contain rounded-lg shadow-sm\" /><p class=\"text-[11px] text-slate-500 italic mt-2\">Umberto Eco, O Fascismo Eterno — Disponível em: https://www.facebook.com/EditoraRecord/photos</p></div>",
    "lead": "Com base na concepção de regimes políticos, abordada pelos autores, avalie as afirmações a seguir.",
    "assertions": [
      {
        "num": "I",
        "text": "A democracia é o sistema que se propõe a assegurar aos seus cidadãos uma liberdade pessoal mais ampla do que outros modelos."
      },
      {
        "num": "II",
        "text": "A liberdade de expressão no sistema democrático garante que a manifestação de um agente político e de um cidadão possuam repercussões equivalentes."
      },
      {
        "num": "III",
        "text": "As fake news são manifestações relacionadas à categoria de fontes de informação diversificadas e podem ser utilizadas como estratégia para fragilizar o sistema democrático de governo."
      },
      {
        "num": "IV",
        "text": "O direito à liberdade de expressão permite a emissão de opinião crítica e discursos contrários à democracia e aos direitos humanos."
      }
    ],
    "command": "É correto apenas o que se afirma em:",
    "options": {
      "A": "I e II.",
      "B": "I e III.",
      "C": "II e IV.",
      "D": "I, III e IV.",
      "E": "II, III e IV."
    },
    "answer": "B",
    "explanation": "Gabarito Oficial B: Apenas I e III estão corretas. A democracia busca assegurar liberdade mais ampla que outros regimes (I), e a manipulação informacional por fake news explora o ecossistema de fontes de informação para fragilizar o regime democrático (III). A II é falsa porque agentes políticos e cidadãos comuns têm alcances e responsabilidades distintas; a IV é falsa porque discursos contrários à democracia e aos direitos humanos ultrapassam os limites da liberdade de expressão.",
    "area": "Formação Geral"
  },
  {
    "id": 2,
    "num": "02",
    "category": "Formação Geral",
    "theme": "Direitos Humanos e Diversidade de Gênero",
    "context": "TEXTO 1\nDados do levantamento feito pelo Transgender Europe (TGEU) mostram que o Brasil permaneceu pelo 13º ano consecutivo como o país que mais mata pessoas transgêneros.\n\nTEXTO 2\nDe acordo com dados do Sistema de Informação de Agravos de Notificação (Sinan), do Ministério da Saúde, houve um crescimento bruto de 5% nas violências contra homossexuais e 37,1% nas violências contra bissexuais, passando de 4 855 registros em 2018 para 5 330 em 2019. No gráfico a seguir são apresentados os dados percentuais de casos notificados em 2019, de acordo com a orientação sexual das vítimas de violência.",
    "reference": "TEXTO 1: TRANSGENDER EUROPE (TGEU). Disponível em: https://transrespect.org. Acesso em: 5 jul. 2022 (adaptado). | TEXTO 2: CERQUEIRA, D. et al. Atlas da Violência 2021. São Paulo: FBSP/IPEA, 2021.",
    "support": "<div class=\"my-4 space-y-4\"><div class=\"p-3 bg-white rounded-xl border border-slate-200 shadow-sm text-center\"><img src=\"/assets/enade_images/q02_mapa_trans.png\" alt=\"Mortes de Transgêneros - Por Países de 2008 a 2021 (TGEU)\" class=\"max-h-72 mx-auto object-contain rounded-lg\" /><p class=\"text-[11px] text-slate-500 italic mt-1.5\">Mortes de Transgêneros - Por Países de 2008 a 2021 (Números Absolutos) — Fonte: Transgender Europe (TGEU)</p></div><div class=\"p-3 bg-white rounded-xl border border-slate-200 shadow-sm text-center\"><img src=\"/assets/enade_images/q02_grafico_violencia.png\" alt=\"Brasil: Perfil de Vítimas de Violência por Orientação Sexual e Faixa Etária (2019)\" class=\"max-h-72 mx-auto object-contain rounded-lg\" /><p class=\"text-[11px] text-slate-500 italic mt-1.5\">Brasil: Perfil de Pessoas Homossexuais e Bissexuais Vítimas de Violência, por Orientação Sexual, por Faixa Etária (2019) — Fonte: Atlas da Violência 2021 (FBSP/IPEA)</p></div></div>",
    "lead": "Considerando as informações apresentadas no mapa e no gráfico, bem como a situação social dos grupos LGBTQIAPN+, avalie as afirmações a seguir.",
    "assertions": [
      {
        "num": "I",
        "text": "Os discursos e as práticas contra a diversidade sexual e de gênero são incompatíveis com as premissas éticas e dos direitos humanos que regem as sociedades democráticas."
      },
      {
        "num": "II",
        "text": "A violência contra os grupos LGBTQIAPN+ é histórica, simbólica, psicológica e física, ocorrendo em razão de estereótipos e estigmas vigentes na sociedade e por meio de repressões e abusos."
      },
      {
        "num": "III",
        "text": "A partir dos 40 anos de idade, há uma maior incidência de violência sobre pessoas heterossexuais em relação aos outros grupos, o que indica que a vulnerabilidade independe da orientação sexual."
      },
      {
        "num": "IV",
        "text": "O Brasil é o país onde se identifica o maior número de mortes de pessoas trans entre os países analisados, situação que revela a necessidade de uma política pública mais assertiva de combate aos crimes cometidos contra os grupos LGBTQIAPN+."
      }
    ],
    "command": "É correto apenas o que se afirma em:",
    "options": {
      "A": "I e III.",
      "B": "I e IV.",
      "C": "II e III.",
      "D": "I, II e IV.",
      "E": "II, III e IV."
    },
    "answer": "D",
    "explanation": "Gabarito Oficial D: As afirmativas I, II e IV estão corretas. Práticas discriminatórias ferem os princípios éticos e os direitos humanos (I), a violência contra grupos LGBTQIAPN+ possui caráter histórico e multidimensional (II), e a liderança do Brasil em assassinatos de pessoas trans exige políticas públicas assertivas de proteção (IV). A III é incorreta pois o gráfico mostra distribuição etária percentual dentro de cada grupo, e não independência entre vulnerabilidade e orientação sexual.",
    "area": "Formação Geral"
  },
  {
    "id": 3,
    "num": "03",
    "category": "Formação Geral",
    "theme": "Desigualdade Racial e Violência Armada",
    "context": "Em 2019, a violência armada foi três vezes maior para a população negra, em comparação com a não negra, tanto para a população geral quanto para o grupo jovem (entre 15 e 29 anos de idade). Quanto à taxa de mortalidade por 100 mil habitantes no grupo de pessoas com até 14 anos de idade, destaca-se, da mesma forma, a desigualdade na vitimização de crianças e adolescentes negros por agressão com arma de fogo, com taxa 3,6 vezes maior do que a de não negros em 2019.",
    "reference": "INSTITUTO SOU DA PAZ. Violência armada e racismo: o papel da arma de fogo na desigualdade racial. Disponível em: https://soudapaz.org. Acesso em: 6 jul. 2022 (adaptado).",
    "support": "",
    "lead": "Considerando as informações apresentadas, avalie as asserções a seguir e a relação proposta entre elas.",
    "assertions": [
      {
        "num": "I",
        "text": "O fator racial é um importante condicionante na análise de dados relativos a homicídios e violência no Brasil na população de adolescentes e jovens."
      },
      {
        "num": "PORQUE",
        "text": ""
      },
      {
        "num": "II",
        "text": "A população negra sofre mais violência do que a população não negra, em razão do racismo estrutural existente no país, além de outras vulnerabilidades sociais associadas a essa forma de preconceito."
      }
    ],
    "command": "A respeito dessas asserções, assinale a opção correta.",
    "options": {
      "A": "As asserções I e II são proposições verdadeiras, e a II é uma justificativa correta da I.",
      "B": "As asserções I e II são proposições verdadeiras, mas a II não é uma justificativa correta da I.",
      "C": "A asserção I é uma proposição verdadeira, e a II é uma proposição falsa.",
      "D": "A asserção I é uma proposição falsa, e a II é uma proposição verdadeira.",
      "E": "As asserções I e II são proposições falsas."
    },
    "answer": "A",
    "explanation": "Gabarito Oficial A: Ambas as asserções são verdadeiras e a segunda justifica corretamente a primeira. A desigualdade na vitimização de jovens e crianças negras decorre do racismo estrutural e das vulnerabilidades socioeconômicas históricas associadas.",
    "area": "Formação Geral"
  },
  {
    "id": 4,
    "num": "04",
    "category": "Formação Geral",
    "theme": "Sustentabilidade e Demarcação de Terras Indígenas",
    "context": "TEXTO 1\nAlém de tramitar no Judiciário um processo a respeito do Marco Temporal, há também, na Câmara dos Deputados, um projeto em que se tenta transformar a tese do Marco Temporal em lei. Trata-se do Projeto de Lei n. 490/2007, que determina que devem ter direito às terras consideradas ancestrais somente os povos que as estivessem ocupando no dia da promulgação da Constituição Federal, em 5 de outubro de 1988.\n\nTEXTO 2\nO assassinato do indigenista Bruno Pereira e do jornalista Dom Phillips expôs ao mundo a importância da demarcação dos territórios indígenas, assegurada pela Constituição Federal de 1988. Os territórios indígenas, além de preservarem identidades, modos de vida, tradições e culturas desses povos, também são fundamentais para a preservação ambiental. Eles contribuem para conter as emissões de gases de efeito estufa, promover a biodiversidade e potencializar sistemas.\n\nSe mantido o critério do Marco Temporal, a guerra fundiária poderá ser intensificada. Os territórios se tornarão zonas de mais conflitos entre fazendeiros, mineradores, garimpeiros, grileiros, produtores rurais, narcotraficantes, comerciantes de peixes, caçadores e madeireiros, o que resultará na morte de indígenas e de defensores da floresta e, por extensão, dos territórios indígenas.",
    "reference": "Imagem: Foto de Renato Soares. Disponível em: http://conexaoplaneta.com.br. Acesso em: 22 ago. 2022 (adaptada). | TEXTO 1: Disponível em: https://g1.globo.com. Acesso em: 21 jun. 2022 (adaptado).",
    "support": "<div class=\"my-4 p-3 bg-white rounded-xl border border-slate-200 shadow-sm text-center\"><img src=\"/assets/enade_images/q04_marco_temporal.png\" alt=\"Manifestação em defesa dos territórios indígenas - Marco Temporal\" class=\"max-h-80 mx-auto object-contain rounded-lg shadow-sm\" /><p class=\"text-[11px] text-slate-500 italic mt-1.5\">Foto: Renato Soares (Conexão Planeta)</p></div>",
    "lead": "Com base nos textos e na imagem apresentados, avalie as afirmações a seguir.",
    "assertions": [
      {
        "num": "I",
        "text": "Os territórios indígenas, com a regulamentação do Marco Temporal, ficarão formalmente protegidos de invasões, e os povos originários poderão manter suas tradições culturais."
      },
      {
        "num": "II",
        "text": "As ações de grupos de garimpeiros, de pescadores ilegais, de desmatadores e de alguns setores das atividades agropecuárias vêm confrontando os povos originários em disputas territoriais."
      },
      {
        "num": "III",
        "text": "O aumento da criminalidade nos territórios indígenas está associado aos interesses econômicos de exploração insustentável do meio ambiente, como os relacionados aos garimpos ilegais e ao desmatamento de florestas."
      },
      {
        "num": "IV",
        "text": "A existência dos movimentos sociais indígenas é essencial para a luta por direitos sociais, culturais e de acesso à terra pelos povos originários, assim como para a preservação do meio ambiente e do modo de vida dos indígenas."
      },
      {
        "num": "V",
        "text": "O Estado brasileiro está impedido de intervir nas demarcações de territórios indígenas, em respeito à autonomia, à autogestão e à livre determinação dos povos originários, segundo a Constituição Federal de 1988."
      }
    ],
    "command": "É correto apenas o que se afirma em:",
    "options": {
      "A": "I e V.",
      "B": "I, III e V.",
      "C": "II, III e IV.",
      "D": "II, IV e V.",
      "E": "I, II, III e IV."
    },
    "answer": "C",
    "explanation": "Gabarito Oficial C: Estão corretas apenas as afirmativas II, III e IV. Disputas fundiárias e exploração ilegal dos recursos naturais ameaçam os povos indígenas (II e III), cuja organização social é vital para a garantia de seus direitos e proteção ambiental (IV). A I é falsa pois o texto alerta que o Marco Temporal intensificaria conflitos e invasões; a V é falsa pois a Constituição atribui justamente à União a competência de demarcar e proteger as terras indígenas.",
    "area": "Formação Geral"
  },
  {
    "id": 5,
    "num": "05",
    "category": "Formação Geral",
    "theme": "Políticas Públicas e População em Situação de Rua",
    "context": "Pesquisa realizada pelo Observatório Brasileiro de Políticas Públicas da Universidade Federal de Minas Gerais (UFMG) aponta que a população em situação de rua aumentou no Brasil em 2022. De janeiro a maio deste ano, mais de 26 mil novas pessoas nessa situação foram registradas no Cadastro Único (CadÚnico) do Governo Federal. No país, mais de 180 mil pessoas estão registradas no CadÚnico.",
    "reference": "Disponível em: https://g1.globo.com. Acesso em: 6 jul. 2022 (adaptado).",
    "support": "",
    "lead": "Considerando as informações apresentadas, avalie as asserções a seguir e a relação proposta entre elas.",
    "assertions": [
      {
        "num": "I",
        "text": "A existência de pessoas em situação de rua no Brasil deriva, sobretudo, das desigualdades sociais oriundas da pandemia de Covid-19."
      },
      {
        "num": "PORQUE",
        "text": ""
      },
      {
        "num": "II",
        "text": "Um dos efeitos da pandemia de Covid-19 foi a ampliação do número de pessoas em situação de rua no Brasil, o que evidencia a segregação socioespacial das cidades brasileiras."
      }
    ],
    "command": "A respeito dessas asserções, assinale a opção correta.",
    "options": {
      "A": "As asserções I e II são proposições verdadeiras, e a II é uma justificativa correta da I.",
      "B": "As asserções I e II são proposições verdadeiras, mas a II não é uma justificativa correta da I.",
      "C": "A asserção I é uma proposição verdadeira, e a II é uma proposição falsa.",
      "D": "A asserção I é uma proposição falsa, e a II é uma proposição verdadeira.",
      "E": "As asserções I e II são proposições falsas."
    },
    "answer": "D",
    "explanation": "Gabarito Oficial D: A asserção I é falsa porque a existência de pessoas em situação de rua não se origina primordialmente da pandemia de Covid-19, mas de desigualdades sociais, econômicas e habitacionais históricas no Brasil. A asserção II é verdadeira porque a crise sanitária agravou o desemprego e a vulnerabilidade, ampliando esse contingente e expondo a segregação socioespacial urbana.",
    "area": "Formação Geral"
  },
  {
    "id": 6,
    "num": "06",
    "category": "Formação Geral",
    "theme": "Direito Internacional e Refugiados no Mundo",
    "context": "Ao final de 2021, cerca de 89,3 milhões de pessoas estavam deslocadas em todo o mundo, em decorrência de violência, perseguições, violações dos direitos humanos ou outros conflitos em seus locais de origem. Esse contingente de deslocamentos forçados já alcançava mais de 100 milhões de pessoas em maio de 2022, sendo motivados por instabilidades como as ocorridas no Afeganistão, em alguns países africanos e nas regiões da Ucrânia ocupadas pela Rússia, além de outros locais onde já perduravam confrontos armados, como, por exemplo, na Síria.",
    "reference": "Texto: Disponível em: https://www.acnur.org. Acesso em: 21 jun. 2022 (adaptado). | Imagem: Disponível em: https://operamundi.uol.com.br. Acesso em: 24 de jun. de 2022.",
    "support": "<div class=\"my-4 p-3 bg-white rounded-xl border border-slate-200 shadow-sm text-center\"><img src=\"/assets/enade_images/q06_migracao_siria.png\" alt=\"Deslocamento forçado de refugiados na Síria\" class=\"max-h-80 mx-auto object-contain rounded-lg shadow-sm\" /><p class=\"text-[11px] text-slate-500 italic mt-1.5\">Disponível em: https://operamundi.uol.com.br. Acesso em: 24 jun. 2022.</p></div>",
    "lead": "",
    "assertions": [],
    "command": "Com relação às atuais migrações internacionais forçadas, assinale a opção correta.",
    "options": {
      "A": "Os interesses em relação ao tipo de tratamento dispensado aos imigrantes no mundo independem de seus países de origem.",
      "B": "A xenofobia, que consiste no preconceito contra estrangeiros, deve-se à falta de normas internacionais para o tratamento de situações de imigração.",
      "C": "Os refugiados são migrantes de países subdesenvolvidos que se deslocam para países centrais do capitalismo global a fim de servir de mão de obra barata.",
      "D": "As migrações internacionais forçadas surgem da globalização econômica, cujos processos são responsáveis pelo aumento do número de refugiados no mundo.",
      "E": "A condição de migrante internacional forçado diferencia-se da condição geral de imigrante na medida em que se refere ao deslocamento motivado por fatores involuntários, que fogem ao controle do migrante e de sua família."
    },
    "answer": "E",
    "explanation": "Gabarito Oficial E: Diferentemente da migração voluntária por escolha econômica ou pessoal, a migração internacional forçada decorre de fatores involuntários extremos (guerras, perseguições políticas/religiosas e graves violações aos direitos humanos) que colocam a vida e a segurança em risco.",
    "area": "Formação Geral"
  },
  {
    "id": 7,
    "num": "07",
    "category": "Formação Geral",
    "theme": "Feminicídio e Violência contra a Mulher",
    "context": "TEXTO 1\nAmérica Latina, Caribe (21 países): Feminicídio ou femicídio (2021) (em números absolutos e taxas por 100 mil mulheres).\n\nTEXTO 2\nResultados de pesquisa da Comissão Econômica para a América Latina e o Caribe (CEPAL), vinculada à Organização das Nações Unidas (ONU), apontam que, além do feminicídio íntimo, aquele perpetrado por parceiros ou ex-parceiros da vítima, e do feminicídio sexual sistêmico, em que a vítima é sequestrada e estuprada, há o feminicídio lesbofóbico ou bifóbico, configurado quando a vítima é bissexual ou lésbica e é assassinada porque o agressor entende que deve puni-la por sua orientação sexual.",
    "reference": "TEXTO 1: Disponível em: https://oig.cepal.org. Acesso em: 20 abr. 2022. | TEXTO 2: Disponível em: http://agenciabrasil.ebc.com.br. Acesso em: 22 ago. 2022 (adaptado).",
    "support": "<div class=\"my-4 p-3 bg-white rounded-xl border border-slate-200 shadow-sm text-center\"><img src=\"/assets/enade_images/q07_feminicidio.png\" alt=\"Gráfico de Feminicídio na América Latina e Caribe (CEPAL 2021)\" class=\"max-h-80 mx-auto object-contain rounded-lg\" /><p class=\"text-[11px] text-slate-500 italic mt-1.5\">Fonte: CEPAL / Observatório de Igualdade de Gênero (OIG, 2021)</p></div>",
    "lead": "",
    "assertions": [],
    "command": "A partir do gráfico e das informações do texto, assinale a opção correta.",
    "options": {
      "A": "O gráfico apresentado ranqueia os países a partir de um cálculo de proporção e, nessa perspectiva, Santa Lúcia apresenta uma das taxas mais baixas de feminicídio na região.",
      "B": "As políticas públicas voltadas às mulheres partem do pressuposto de que elas devem ser as principais responsáveis por sua própria segurança, evitando comportamentos de risco.",
      "C": "Os países da América Latina que apresentam as maiores taxas de ocorrência de feminicídios a cada 100 mil mulheres, de acordo com o gráfico apresentado, são Brasil, México e Argentina.",
      "D": "As formas de violência que afetam as mulheres são determinadas não somente pela condição sexual e de gênero, mas também por diferenças econômicas, etárias, raciais, culturais e religiosas.",
      "E": "O número relativo a cada 100 mil mulheres vítimas de feminicídio no Brasil explica a posição elevada do país no ranking, diferentemente de Honduras, que registra, relativamente, menos ocorrências que o Brasil."
    },
    "answer": "D",
    "explanation": "Gabarito Oficial D: A violência contra a mulher possui caráter interseccional, sendo atravessada por marcadores de gênero, orientação sexual, classe econômica, faixa etária, raça, cultura e religião. As opções A, C e E invertem os dados do gráfico (que ordena os países pela taxa proporcional por 100 mil mulheres, liderada por Honduras e Santa Lúcia, enquanto Brasil e México lideram em números absolutos); a opção B responsabiliza indevidamente a vítima.",
    "area": "Formação Geral"
  },
  {
    "id": 8,
    "num": "08",
    "category": "Formação Geral",
    "theme": "Grafite como Manifestação Cultural e Espaço Urbano",
    "context": "Inicialmente, a natureza transgressora do grafite foi encarada pelo Estado como vandalismo no espaço público e como um perigo para a conservação da propriedade privada, devendo-se, portanto, combatê-lo. Com o tempo, contudo, essa concepção marginal transformou-se, incidindo em uma valorização aceitável pelo Estado e positiva para a sociedade. Essa transição do grafite, de arte marginal para manifestação artística reconhecida e aceita, tem revelado aspectos importantes não somente para os profissionais do grafite, mas para a sociedade como um todo, pois incorpora a possibilidade de ele ser um produto artístico de valor cultural, econômico e ideológico.",
    "reference": "Imagem: Grafite: Eduardo Kobra. Foto: Charles Humpreys. São Paulo. Disponível em: https://www.bbc.com. Acesso em: 22 ago. 2022. | Texto: PIRES, E. M.; SANTOS, F. A. A cidade de São Paulo e suas dinâmicas: graffiti, Lei Cidade Limpa e publicidade urbana. Anais do Museu Paulista: História e Cultura Material. v. 26, São Paulo, 2018 (adaptado).",
    "support": "<div class=\"my-4 p-3 bg-white rounded-xl border border-slate-200 shadow-sm text-center\"><img src=\"/assets/enade_images/q08_mural_kobra.png\" alt=\"Mural 'Welcome to Brazil' de Eduardo Kobra em São Paulo\" class=\"max-h-80 mx-auto object-contain rounded-lg shadow-sm\" /><p class=\"text-[11px] text-slate-500 italic mt-1.5\">Grafite: Eduardo Kobra. Foto: Charles Humpreys. São Paulo (BBC).</p></div>",
    "lead": "",
    "assertions": [],
    "command": "Considerando-se o texto e a imagem apresentados, é correto afirmar que o grafite consiste em uma:",
    "options": {
      "A": "expressão popular associada à contestação e, por isso, não é reconhecido como arte.",
      "B": "expressão convencional de hierarquias consolidadas ao longo do tempo e ainda presentes na sociedade.",
      "C": "expressão cultural que problematiza os valores e as relações da sociedade com os espaços onde é produzida.",
      "D": "intervenção urbana que traz prejuízos para a sociedade porque gera conflitos latentes entre diferentes classes sociais.",
      "E": "intervenção estética realizada com o propósito de embelezamento padronizado dos espaços urbanos pelo uso de cores intensas e contrastantes."
    },
    "answer": "C",
    "explanation": "Gabarito Oficial C: O grafite consolidou-se como expressão cultural e artística urbana que dialoga criticamente com a cidade, problematizando valores sociais e ressignificando a apropriação dos espaços públicos.",
    "area": "Formação Geral"
  },
  {
    "id": 9,
    "num": "09",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Plano de Negócios e Viabilidade Empreendedora",
    "context": "Atualmente, algumas ferramentas são essenciais para que o empreendedor possa projetar e simular um negócio antes da implementação. Independentemente do tipo e tamanho do negócio, o plano de negócios (PN) é uma das ferramentas que se destaca dentre os empreendedores. O PN representa a descrição da oportunidade que o candidato a empreendedor pretende desenvolver. Em geral, procura reproduzir possíveis situações na empresa antes que ela entre em operação.",
    "reference": "DEGEN, R. J. O empreendedor: empreender como opção de carreira. São Paulo: Pearson Prentice Hall, 2009 (adaptado).",
    "support": "",
    "lead": "",
    "assertions": [],
    "command": "Nesse contexto, uma das principais funções de um plano de negócios é:",
    "options": {
      "A": "descrever e projetar metas de baixa complexidade.",
      "B": "avaliar o potencial de lucro e crescimento do negócio.",
      "C": "implementar o fluxo de caixa no lugar do plano financeiro completo.",
      "D": "relatar o perfil do empreendedor que garanta o sucesso do negócio.",
      "E": "testar estratégias de controlar a demanda para aumentar as vendas."
    },
    "answer": "B",
    "explanation": "Gabarito Oficial B: Uma das funções centrais do plano de negócios é simular cenários mercadológicos, operacionais e financeiros antes da abertura da empresa para avaliar sua viabilidade, potencial de lucro e capacidade de crescimento.",
    "area": "Estratégia e Gestão"
  },
  {
    "id": 10,
    "num": "10",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Gestão por Processos e Estratégia Organizacional",
    "context": "A razão de vida da organização está intrinsecamente ligada a suas estratégias. Daí a afirmação de que os processos têm vida e estão em constante transformação. Isso quer dizer que qualquer oscilação do ambiente externo, por exemplo, pode gerar mudanças de estratégia e, certamente, dos processos.\n\nNesse contexto, um dos maiores erros das organizações na implantação da gestão de processos é a não consideração de suas estratégias. Muitas vezes, pensam primeiro na obtenção de resultados fáceis e ganhos rápidos em detrimento da razão de ser da organização, o que certamente compromete o sucesso de um projeto.\n\nO fato é que, sem estabelecer e conhecer os objetivos e as definições estratégicas, é pouco provável que um projeto de gestão de processos consiga melhorar o desempenho dos processos e agregar algum tipo de valor à organização. É importante salientar que os processos passam constantemente por melhorias contínuas e, para garantir o sucesso dessas melhorias, uma das ferramentas que podem ser utilizadas pelas organizações é o ciclo PDCA.",
    "reference": "ARAUJO, L. C. G. D.; GARCIA, A. A.; MARTINES, S. Gestão de processos: melhores resultados e excelência organizacional. 2. ed. São Paulo: Grupo GEN, 2016. Disponível em: https://integrada.minhabiblioteca.com.br. Acesso em: 13 jul. 2022 (adaptado). | WERKEMA, C. Métodos PDCA e Demaic e suas ferramentas analíticas. São Paulo: Grupo GEN, 2012. Disponível em: https://integrada.minhabiblioteca.com.br. Acesso em: 13 jul. 2022 (adaptado).",
    "support": "<div class=\"my-4 p-3 bg-white rounded-xl border border-slate-200 shadow-sm text-center\"><img src=\"/assets/enade_images/q10_ciclo_pdca.png\" alt=\"Ciclo PDCA de controle de processos (Werkema, 2012)\" class=\"max-h-80 mx-auto object-contain rounded-lg shadow-sm\" /><p class=\"text-[11px] text-slate-500 italic mt-1.5\">Ciclo PDCA de controle de processos — Fonte: WERKEMA, C. (2012)</p></div>",
    "lead": "A partir do exposto e sobre o uso do ciclo PDCA, seja para promoção de melhorias na estrutura organizacional, na gestão de processos ou mesmo na gestão estratégica das organizações, avalie as afirmações a seguir.",
    "assertions": [
      {
        "num": "I",
        "text": "O ciclo PDCA é uma ferramenta de gestão que apresenta um caminho a ser seguido para o alcance das metas almejadas, servindo como um programa de gestão e monitoramento de ações determinadas."
      },
      {
        "num": "II",
        "text": "De maneira contínua, a primeira etapa do ciclo PDCA consiste em planejar os cursos da gestão de uma empresa, isto é, estabelecer metas a serem alcançadas e, também, os meios para que a empresa as alcance."
      },
      {
        "num": "III",
        "text": "Embora seja um processo cíclico, a última etapa do PDCA consiste em atuar a partir dos resultados obtidos, isto é, se a meta inicial foi alcançada, adota-se o plano como referência, caso contrário, atua-se sobre as causas que influenciaram o não alcance da meta."
      }
    ],
    "command": "É correto o que se afirma em:",
    "options": {
      "A": "I, apenas.",
      "B": "II, apenas.",
      "C": "I e III, apenas.",
      "D": "II e III, apenas.",
      "E": "I, II e III."
    },
    "answer": "E",
    "explanation": "Gabarito Oficial E: Todas as afirmativas (I, II e III) estão corretas. O ciclo PDCA orienta a gestão e o monitoramento contínuo rumo às metas (I), inicia-se no Plan definindo metas e métodos (II) e culmina no Action padronizando acertos ou corrigindo desvios identificados na verificação (III).",
    "area": "Estratégia e Gestão"
  },
  {
    "id": 11,
    "num": "11",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Ética Empresarial, Código de Conduta e Gestão Comercial",
    "context": "Chegou até a gerente de atendimento de uma empresa especializada na produção e comercialização de produtos fitoterápicos, uma grave reclamação: “um cliente ligou para a ouvidoria informando que o vendedor ao lhe atender exigiu que fizesse compra casada (quando se vende um produto somente se outro for comprado junto) para se continuar tendo os descontos de praxe da companhia”.\n\nDiante disso, a gerente da área de atendimento marcou uma reunião com o gerente comercial e, depois de terminada, concluíram que",
    "reference": "",
    "support": "",
    "lead": "",
    "assertions": [],
    "command": "Assinale a alternativa correta:",
    "options": {
      "A": "a falta de treinamento sobre ética, moral e valores da equipe comercial teria contribuído para aquela postura do vendedor.",
      "B": "a melhor forma e mais eficiente para resolver a situação era demitir o vendedor que não seguia a política da empresa.",
      "C": "a mudança da política da empresa era uma saída e, com isso, instituir a venda casada, o que aumentaria o faturamento no médio prazo.",
      "D": "a obrigação de venda casada não era comprometedora aos valores da empresa, embora não fizesse parte de sua política.",
      "E": "a entrega do código de conduta a todos da área comercial seria uma forma de forçá-los a apresentar comportamentos esperados pela organização."
    },
    "answer": "A",
    "explanation": "Gabarito Oficial A: A prática da venda casada é ilegal (vedada pelo Código de Defesa do Consumidor) e antiética. Os gestores concluem acertadamente que a ausência de capacitação contínua sobre ética, moral e valores organizacionais contribuiu para a conduta inadequada, devendo-se priorizar o treinamento formativo em vez de punição sumária, adoção de prática abusiva ou mera entrega formal do código de conduta.",
    "area": "Vendas"
  },
  {
    "id": 12,
    "num": "12",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Custos Diretos, Indiretos e Despesas Comerciais",
    "context": "Uma empresa demonstra a seguinte movimentação de custos e despesas referente ao mês de outubro de 2022.\n\nDurante esse mês, foram produzidas e vendidas 25 000 unidades de um determinado produto, cada uma pelo preço de R$ 45,00 líquidos de impostos.",
    "reference": "",
    "support": "<div class=\"overflow-x-auto my-4\"><table class=\"min-w-full text-xs text-left border border-slate-200 rounded-lg overflow-hidden\"><thead class=\"bg-slate-100 font-heading text-navy-900 font-bold border-b border-slate-200\"><tr><th class=\"p-2.5\">Movimentação</th><th class=\"p-2.5 text-right\">Valor R$</th></tr></thead><tbody class=\"divide-y divide-slate-100 bg-white font-medium\"><tr><td class=\"p-2\">Custos diretos</td><td class=\"p-2 text-right font-mono\">300 000,00</td></tr><tr><td class=\"p-2\">Mão de obra direta</td><td class=\"p-2 text-right font-mono\">90 000,00</td></tr><tr><td class=\"p-2\">Material indireto</td><td class=\"p-2 text-right font-mono\">50 000,00</td></tr><tr><td class=\"p-2\">Despesas de comissões</td><td class=\"p-2 text-right font-mono\">20 000,00</td></tr><tr><td class=\"p-2\">Mão de obra indireta</td><td class=\"p-2 text-right font-mono\">40 000,00</td></tr><tr><td class=\"p-2\">Seguros da administração</td><td class=\"p-2 text-right font-mono\">10 000,00</td></tr><tr><td class=\"p-2\">Salários da administração</td><td class=\"p-2 text-right font-mono\">35 000,00</td></tr><tr><td class=\"p-2\">Seguros de fábrica</td><td class=\"p-2 text-right font-mono\">30 000,00</td></tr><tr><td class=\"p-2\">Outros custos indiretos</td><td class=\"p-2 text-right font-mono\">55 000,00</td></tr></tbody></table></div>",
    "lead": "",
    "assertions": [],
    "command": "Nesse caso, o valor em reais da margem de contribuição unitária é de:",
    "options": {
      "A": "19,80.",
      "B": "22,40.",
      "C": "23,60.",
      "D": "26,00.",
      "E": "29,40."
    },
    "answer": "E",
    "explanation": "Gabarito Oficial E: Considerando os gastos variáveis diretamente atribuídos ao produto (Custos diretos R$ 300 000,00 + Mão de obra direta R$ 90 000,00 = R$ 390 000,00), tem-se R$ 390 000,00 / 25 000 un. = R$ 15,60 por unidade. Subtraindo do preço de venda líquido de R$ 45,00 (R$ 45,00 − R$ 15,60), obtém-se a margem de contribuição unitária de R$ 29,40.",
    "area": "Finanças"
  },
  {
    "id": 13,
    "num": "13",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Relacionamento com o Cliente e CRM",
    "context": "Dois irmãos são proprietários de uma loja de material médico no centro de uma cidade. Ultimamente, as vendas vêm caindo de forma significativa, sem que eles pudessem identificar as causas. Então, o irmão mais velho desenvolveu uma pesquisa interna, com os clientes, para entender a situação, enquanto sua irmã começou uma pesquisa junto aos concorrentes, como cliente oculto. Passados quase trinta dias, os dois irmãos reuniram-se para analisar todas as informações e dados coletados. Nessa análise, perceberam que o seu segmento de negócios é de extrema necessidade e que existe a tendência de os clientes sempre comprarem produtos médicos para atender a necessidades urgentes. A conclusão que os dois irmãos obtiveram foi que é primordial a construção de um relacionamento duradouro com os clientes, pois essas não são compras eventuais, e sim para demandas especificas. Portanto, a necessidade de aumentar a fidelização de clientes valiosos tem feito com que estratégias de vendas pessoais sejam utilizadas em conjunto com programas específicos.",
    "reference": "",
    "support": "",
    "lead": "",
    "assertions": [],
    "command": "Considerando a situação descrita, assinale a opção que apresenta corretamente a ferramenta que os irmãos devem implementar na empresa.",
    "options": {
      "A": "Marketing direto.",
      "B": "Técnicas de vendas.",
      "C": "Business-to-business.",
      "D": "Distribuição integrada.",
      "E": "CRM (Customer Relationship Management)."
    },
    "answer": "E",
    "explanation": "Gabarito Oficial E: Como a empresa busca construir relacionamentos duradouros, fidelizar clientes valiosos e acompanhar demandas recorrentes de vendas pessoais, a ferramenta indicada é o CRM (Customer Relationship Management — Gestão de Relacionamento com o Cliente).",
    "area": "Marketing"
  },
  {
    "id": 14,
    "num": "14",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Janela de Oportunidade e Entrada no Mercado",
    "context": "A janela de oportunidade é uma metáfora que descreve o período de tempo em que uma empresa pode, de fato, entrar em um novo mercado. Quando o mercado para um novo produto está estabelecido, a janela de oportunidade se abre e novas empresas entram. Em determinado ponto, o mercado fica maduro e a janela de oportunidade se fecha.",
    "reference": "FERREIRA, M. F. et al. Ser empreendedor: pensar, criar e moldar a nova empresa. São Paulo: Saraiva, 2010 (adaptado).",
    "support": "",
    "lead": "",
    "assertions": [],
    "command": "A partir da leitura do texto, na fase de planejamento de um novo negócio, um empreendedor precisa identificar janelas de oportunidade com base em",
    "options": {
      "A": "fontes oficiais e qualificadas, como juntas comerciais e institutos públicos, a fim de se verificar de forma minuciosa e específica as tendências de determinado negócio.",
      "B": "informações que levem em conta a evolução de determinado mercado e potencial de crescimento, em uma perspectiva ampla.",
      "C": "sua intuição de empreendedor, que, considerando sua propensão ao risco, busca taxas de retorno mais altas.",
      "D": "pesquisas com critérios estatisticamente válidos, que permitam projetar o fluxo de caixa do novo negócio.",
      "E": "recursos financeiros disponíveis, sejam eles próprios ou de terceiros, para uma rápida entrada no mercado."
    },
    "answer": "B",
    "explanation": "Gabarito Oficial B: A identificação de janelas de oportunidade demanda visão ampla e estratégica que considere a evolução histórica, o estágio de maturação e o potencial de crescimento do mercado antes que ele se sature.",
    "area": "Estratégia e Gestão"
  },
  {
    "id": 15,
    "num": "15",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Sistemas Integrados de Gestão Empresarial (SIG / ERP)",
    "context": "Sistemas Integrados de Gestão Empresarial (SIG) são sistemas de informação que integram todos os dados e processos de uma organização em um único sistema. A integração pode ser vista sob a perspectiva funcional (sistemas de finanças, contabilidade, recursos humanos, produção, marketing, vendas e compras) e sob a perspectiva sistêmica (sistema de processamento de transações, sistemas de informações gerenciais e sistemas de apoio a decisão).",
    "reference": "LAUDON, K. C.; LAUDON, J. P. Sistemas de informação gerenciais: administrando a empresa digital. 9. ed. São Paulo: Pearson Prentice Hall, 2010 (adaptado).",
    "support": "",
    "lead": "Com base no texto apresentado, avalie as afirmações a seguir.",
    "assertions": [
      {
        "num": "I",
        "text": "Os sistemas Enterprise Resource Planning (ERP), Planejamento dos Recursos Empresariais, são pacotes de softwares de gestão ou sistemas integrados, com recursos de automação e informatização, cujo objetivo é contribuir com o gerenciamento dos negócios empresariais."
      },
      {
        "num": "II",
        "text": "Os sistemas Customer Relationship Management (CRM), Gerenciamento do Relacionamento com o Cliente, constituem uma abordagem que coloca o cliente como principal foco dos processos de negócio, com o intuito de perceber e antecipar suas necessidades e, então, atendê-lo da melhor forma."
      },
      {
        "num": "III",
        "text": "Os sistemas Supply Chain Management (SCM), Gerenciamento da Cadeia de Suprimento, constituem o gerenciamento de uma rede interna de negócios envolvidos na provisão final de produtos e serviços da empresa, permitindo que a empresa tenha maior efetividade no controle de estoques."
      },
      {
        "num": "IV",
        "text": "Os sistemas Business Inteligence (BI), Inteligência nos Negócios, referem-se a aplicações e tecnologias empregadas para coletar, disponibilizar e analisar dados e informações sobre as operações das empresas, permitindo que elas obtenham um conhecimento mais abrangente sobre métricas de vendas, produção e operações internas."
      },
      {
        "num": "V",
        "text": "Os sistemas CRM, SCM e BI complementam os sistemas ERP; enquanto os sistemas ERP são voltados para os processos externos com fornecedores e clientes, os sistemas CRM, SCM e BI são voltados aos processos internos."
      }
    ],
    "command": "É correto apenas o que se afirma em:",
    "options": {
      "A": "I, II e III.",
      "B": "I, II e IV.",
      "C": "I, III e V.",
      "D": "II, IV e V.",
      "E": "III, IV e V."
    },
    "answer": "B",
    "explanation": "Gabarito Oficial B: Apenas I, II e IV estão corretas, definindo adequadamente os sistemas ERP (integração empresarial), CRM (foco no cliente) e BI (análise de dados e métricas gerenciais). A III é incorreta pois o SCM gerencia uma rede externa/interorganizacional envolvendo fornecedores, fabricantes e distribuidores (e não apenas uma rede interna); a V é incorreta pois inverte os papéis, já que o ERP prioriza processos internos enquanto CRM e SCM integram fluxos com clientes e fornecedores.",
    "area": "Estratégia e Gestão"
  },
  {
    "id": 16,
    "num": "16",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Curvas de Demanda e Elasticidade de Mercado",
    "context": "O gráfico a seguir exibe a demanda por motocicletas em um determinado mercado. No gráfico, a curva D1 representa a demanda por esse tipo de veículo antes da ocorrência de um cenário de frequentes aumentos no preço dos combustíveis, e a curva D2 representa a situação durante o cenário de frequentes aumentos nos preços dos combustíveis.",
    "reference": "",
    "support": "<div class=\"my-4 p-3 bg-white rounded-xl border border-slate-200 shadow-sm text-center\"><img src=\"/assets/enade_images/q16_motocicletas.png\" alt=\"Gráfico de Demanda por Motocicletas: Curvas D1 e D2\" class=\"max-h-72 mx-auto object-contain rounded-lg shadow-inner bg-slate-50 p-2\" /><p class=\"text-[11px] text-slate-500 italic mt-1.5\">Gráfico oficial da prova: Deslocamento da curva de demanda de D1 para D2</p></div>",
    "lead": "Considerando as curvas da demanda D1 e D2 no gráfico apresentado, avalie as asserções a seguir e a relação proposta entre elas.",
    "assertions": [
      {
        "num": "I",
        "text": "O preço e a demanda de motocicletas sofreram alterações."
      },
      {
        "num": "PORQUE",
        "text": ""
      },
      {
        "num": "II",
        "text": "O aumento no preço dos combustíveis provocou um deslocamento da curva da demanda por motocicletas."
      }
    ],
    "command": "A respeito dessas asserções, assinale a opção correta.",
    "options": {
      "A": "As asserções I e II são proposições verdadeiras, e a II é uma justificativa correta da I.",
      "B": "As asserções I e II são proposições verdadeiras, mas a II não é uma justificativa correta da I.",
      "C": "A asserção I é uma proposição verdadeira, e a II é uma proposição falsa.",
      "D": "A asserção I é uma proposição falsa, e a II é uma proposição verdadeira.",
      "E": "As asserções I e II são proposições falsas."
    },
    "answer": "D",
    "explanation": "Gabarito Oficial D: A asserção I é falsa porque, conforme ilustrado no gráfico, os níveis de preço (P1 e P2) permaneceram constantes ao passar da curva D1 para D2 — apenas as quantidades demandadas aumentaram (de Q1 para Q2 e de Q2 para Q3). A asserção II é verdadeira porque a alta dos combustíveis deslocou toda a curva de demanda por motocicletas para a direita, aumentando a procura por veículos mais econômicos.",
    "area": "Marketing"
  },
  {
    "id": 17,
    "num": "17",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Responsabilidade Social Empresarial (RSE) e Ética",
    "context": "Praticar a responsabilidade social empresarial (RSE) requer atenção a múltiplas exigências referentes às relações de parceria entre clientes e fornecedores, produção de qualidade, contribuições para o desenvolvimento da comunidade, investimentos em pesquisa tecnológica, preservação do meio ambiente, redução de ações predatórias, participação dos trabalhadores nos resultados organizacionais, qualificação profissional, respeito ao cidadão etc. Ao praticar conduta ética e socialmente responsável, a organização conquista o respeito das pessoas e das comunidades que atinge, envolvendo seus colaboradores e consumidores. A atuação socialmente responsável da empresa depende diretamente do modelo de gestão implementado. Quando o modelo e as diretrizes estratégicas são pautados pela responsabilidade social, as pessoas envolvidas primarão pela ética e ações sociais, visto que o próprio ambiente as conduz nessa direção.",
    "reference": "AMORIM, T. N. G. F. Responsabilidade social corporativa. In: ALBUQUERQUE, J. L. (org.) Gestão ambiental e responsabilidade social: conceitos, ferramentas e aplicações. São Paulo: Atlas, 2009 (adaptado).",
    "support": "",
    "lead": "",
    "assertions": [],
    "command": "Com base no texto, é correto afirmar que uma empresa cumpre seu papel social com êxito quando:",
    "options": {
      "A": "o respeito pelas pessoas e pelas comunidades antecede a prática empresarial, considerando que a responsabilidade social é uma exigência imposta pelo mercado e pelos fornecedores.",
      "B": "o modelo de gestão for pautado tanto pela responsabilidade social quanto pela atmosfera interna e, assim, contribua para a prevalência de condutas éticas, respeito às pessoas e engajamento dos colaboradores.",
      "C": "a preservação do meio ambiente é atendida por ela, pois é um fator que amplia a sua participação no mercado, considerando que esse é um dos problemas contemporâneos que mais exige atenção das organizações.",
      "D": "a participação dos trabalhadores nos resultados organizacionais reflete o engajamento deles no conjunto dos procedimentos internos, ao primarem pela ética e pelas ações sociais, fortalecendo, assim, a imagem pública da empresa.",
      "E": "a preferência dos consumidores e o engajamento dos colaboradores não são influenciados pelo modelo de gestão implementado pela empresa, que prioriza as múltiplas exigências nas relações que mantém com clientes e fornecedores."
    },
    "answer": "B",
    "explanation": "Gabarito Oficial B: Conforme o texto, o desempenho socialmente responsável depende diretamente do modelo de gestão adotado e do ambiente interno que ele cultiva, direcionando os envolvidos à conduta ética, ao respeito às pessoas e ao engajamento dos colaboradores.",
    "area": "Estratégia e Gestão"
  },
  {
    "id": 18,
    "num": "18",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Gestão de Conflitos e Liderança em Equipes de Vendas",
    "context": "Determinada organização, atuante no setor de varejo de vestuário há 19 anos, possui uma unidade voltada ao público masculino e outra ao público feminino. Tem como objetivo proporcionar conforto e estilo a seus clientes, levando produtos atuais e inovadores da moda. Trata-se de uma organização cuja receita vem crescendo ao longo dos anos, proporcionando sustentabilidade financeira e consolidação de negócios. Nessa organização, há dez empregados que atendem nas unidades e o gestor, que é proprietário do estabelecimento e possui um perfil democrático de liderança. Entretanto, há muitos conflitos entre os empregados, sobretudo relacionados à disputa por clientes, devido às comissões pagas e a ruídos na comunicação. Como causa desses conflitos está o desejo do êxito econômico e de status por parte da equipe de vendas.",
    "reference": "FARIAS, A. P. S. et al. Gestão de conflitos: um estudo de caso numa organização do setor de vestuário. CONGRESSO NACIONAL DE EXCELÊNCIA EM GESTÃO, Anais [...] Pernambuco, 08 e 09 de agosto de 2014. Disponível em: http://www.inovarse.org/sites/. Acesso em: 15 jul. 2018 (adaptado).",
    "support": "",
    "lead": "",
    "assertions": [],
    "command": "Considerando que os conflitos entremeiam as relações humanas, em um processo natural e imprescindível para o crescimento dos grupos, é papel do gestor",
    "options": {
      "A": "delegar a mediação a um dos empregados, visto que eles, por vivenciarem a situação, têm mais condições para resolver os conflitos.",
      "B": "agir como intermediário, incentivando a disputa entre os empregados, para aumentar as vendas e, consequentemente, o lucro da empresa.",
      "C": "determinar as principais fontes de conflito na organização, para atuar de forma eficaz em sua solução, demitindo os empregados causadores.",
      "D": "identificar os conflitos na organização, para atuar de forma eficaz em sua solução, confrontando seus causadores diante do grupo para desacreditá-los.",
      "E": "atuar como mediador, na tentativa de minimizar ou evitar os efeitos negativos, potencializando os efeitos positivos que poderão advir dos conflitos."
    },
    "answer": "E",
    "explanation": "Gabarito Oficial E: Com perfil democrático de liderança, o gestor deve atuar diretamente como mediador imparcial dos conflitos de comissão e comunicação, mitigando efeitos destrutivos e canalizando as divergências de forma construtiva para o crescimento da equipe.",
    "area": "Vendas"
  },
  {
    "id": 19,
    "num": "19",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Técnicas de Negociação e Acordo Mútuo",
    "context": "Negociação é a possibilidade de fazer algo melhor por meio de uma ação conjunta e, ainda, o modo mais eficiente para conseguir algo desejado. Entretanto, há dois tipos de negociação com diferentes resultados. Na negociação competitiva, tem-se para cada ganho uma perda correspondente. É o jogo do ganha-perde. Na negociação cooperativa, tem-se que cada parte oferece um ponto para o oponente e vice-versa. É o jogo do ganha-ganha e corresponde a uma negociação com ganhos mútuos.",
    "reference": "DUZERT, Y.; SPINOLA, A.; BRANDÃO, A. Negociação. 3. ed. Rio de Janeiro: FGV, 2010 (adaptado).",
    "support": "",
    "lead": "Com base no conceito de negociação cooperativa e no relacionamento observado entre os setores de marketing e produção, avalie as afirmações a seguir.",
    "assertions": [
      {
        "num": "I",
        "text": "Na prestação de serviços, o marketing precisa ser desenvolvido paralelamente com o sistema operacional que presta os serviços, ou seja, a entrega é acompanhada da produção, porque a avaliação que o cliente faz sobre a qualidade do serviço é baseada na forma pela qual ele percebe o sistema e na maneira como ele participa da produção do serviço que recebe."
      },
      {
        "num": "II",
        "text": "A previsão de vendas a longo prazo e a previsão de vendas a curto prazo são necessárias, respectivamente, para o planejamento da capacidade produtiva e para o planejamento da produção, os quais, por sua vez, permitem o planejamento dos estoques e, consequentemente, um melhor atendimento ao cliente."
      },
      {
        "num": "III",
        "text": "Quando uma empresa se encontra em um mercado com declínio de demanda, muitas vezes uma vasta linha de produtos é questão de sobrevivência na visão de marketing e muito provavelmente o gerente de marketing deve insistir nesse procedimento, o que acarreta aumento dos custos e perda de eficiência para a produção."
      }
    ],
    "command": "É correto o que se afirma em:",
    "options": {
      "A": "I, apenas.",
      "B": "III, apenas.",
      "C": "I e II, apenas.",
      "D": "II e III, apenas.",
      "E": "I, II e III."
    },
    "answer": "C",
    "explanation": "Gabarito Oficial C: Estão corretas I e II. Em serviços, produção e entrega ocorrem simultaneamente exigindo alinhamento entre marketing e operações (I), e as previsões de vendas integram capacidade produtiva, estoques e nível de serviço ao cliente (II). A III está incorreta porque insistir em ampla variedade sem cooperar com a produção gera ineficiência e conflito ganha-perde.",
    "area": "Vendas"
  },
  {
    "id": 20,
    "num": "20",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Análise de Viabilidade Econômico-Financeira",
    "context": "O empreendedor deve ser capaz de analisar um projeto de investimento mediante um conjunto de técnicas para a determinação de sua viabilidade econômico-financeira. Para tanto, normalmente são utilizadas as técnicas de payback, valor presente líquido (VPL) e taxa interna de retorno (TIR). O payback é considerado uma técnica não sofisticada, caracterizada pelo período de tempo exato necessário para a empresa recuperar seu investimento inicial em um projeto, a partir das entradas de caixa líquidas. O VPL, assim como a TIR, é considerado uma técnica sofisticada, uma vez que desconta as entradas de caixa a uma taxa especificada, o custo do capital, e se refere ao retorno mínimo que deve ser obtido por um projeto, de forma a manter inalterado o valor de mercado da empresa. A TIR é a taxa de desconto que faz o VPL de uma oportunidade de investimento igualar-se a zero.\n\nConsiderando o texto apresentado, observe o seguinte gráfico, que apresenta o VPL de dois projetos distintos: o projeto X (em verde) e o projeto Y (em vermelho).",
    "reference": "GITMAN, L. J.; ZUTTER, C. J. Princípios de Administração Financeira. 14. ed. São Paulo: Person, 2018 (adaptado).",
    "support": "<div class=\"my-4 p-3 bg-white rounded-xl border border-slate-200 shadow-sm text-center\"><img src=\"/assets/enade_images/q20_vpl_tir.png\" alt=\"Gráfico VPL x TIR dos Projetos X e Y\" class=\"max-h-72 mx-auto object-contain rounded-lg shadow-inner bg-white p-2\" /><p class=\"text-[11px] text-slate-500 italic mt-1.5\">Gráfico oficial da prova: Perfil do Valor Presente Líquido (VPL) e Taxa Interna de Retorno (TIR)</p></div>",
    "lead": "A partir das informações do texto e dos dados apresentados no gráfico, avalie as afirmações a seguir.",
    "assertions": [
      {
        "num": "I",
        "text": "O payback ocorrerá simultaneamente nos projetos X e Y."
      },
      {
        "num": "II",
        "text": "Para um custo de capital de 10%, os projetos X e Y gerarão a mesma riqueza."
      },
      {
        "num": "III",
        "text": "O projeto X passará a ser melhor que o projeto Y quando a taxa de desconto for superior a 10%."
      },
      {
        "num": "IV",
        "text": "O projeto X, quando comparado ao projeto Y, precisa de uma taxa de desconto menor para tornar-se inviável."
      }
    ],
    "command": "É correto o que se afirma em:",
    "options": {
      "A": "I e II, apenas.",
      "B": "I e IV, apenas.",
      "C": "II e III, apenas.",
      "D": "III e IV, apenas.",
      "E": "I, II, III e IV."
    },
    "answer": "C",
    "explanation": "Gabarito Oficial C: Estão corretas II e III. No gráfico (Taxa de Fisher), em 10% as duas curvas cruzam-se no mesmo VPL (R$ 4.000,00), gerando idêntica riqueza (II); para taxas acima de 10%, a curva do Projeto X permanece acima da de Y (III). A I é falsa porque o gráfico VPL x TIR não fornece informações temporais de payback; a IV é falsa porque a TIR de X (~25%) é maior que a de Y (~17,5%), suportando taxas de desconto maiores antes de tornar-se inviável (VPL < 0).",
    "area": "Finanças"
  },
  {
    "id": 21,
    "num": "21",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Compliance Digital e LGPD nas Operações Comerciais",
    "context": "As empresas começam a exigir de seus clientes, parceiros, empregados e fornecedores, o compliance digital e a aplicação da Lei Geral de Proteção de Dados Pessoais (LGPD). Nesse contexto da era da informação e da transparência, o compliance digital ganha notoriedade e significa seguir as regras digitais de determinada empresa.",
    "reference": "CRUZ, C. O compliance digital e a Lei Geral de Proteção de Dados brasileira. Disponível em: https://mascaro.com.br/boletim/boletim-226/compliance-digital-e-lgpd/. Acesso em: 29 jun. 2022 (adaptado).",
    "support": "",
    "lead": "A partir do texto apresentado, sobre compliance e LGPD, avalie as afirmações a seguir.",
    "assertions": [
      {
        "num": "I",
        "text": "O compliance objetiva a proteção dos direitos fundamentais de liberdade, a privacidade e o livre desenvolvimento da personalidade da pessoa natural."
      },
      {
        "num": "II",
        "text": "A LGPD se aplica a toda e qualquer operação de tratamento de dados pessoais realizada em território nacional por pessoa natural ou por pessoa jurídica de direito público ou privado."
      },
      {
        "num": "III",
        "text": "O compliance deve ser compreendido de maneira sistêmica para além do cumprimento de regras formais, a fim de mitigar riscos, preservar valores éticos e de sustentabilidade corporativa, visando a continuidade do negócio."
      }
    ],
    "command": "É correto o que se afirma em:",
    "options": {
      "A": "I, apenas.",
      "B": "III, apenas.",
      "C": "I e II, apenas.",
      "D": "II e III, apenas.",
      "E": "I, II e III."
    },
    "answer": "D",
    "explanation": "Gabarito Oficial D: Estão corretas apenas II e III. A LGPD aplica-se ao tratamento de dados pessoais em território nacional por pessoas físicas ou jurídicas (II), e o compliance representa uma abordagem sistêmica voltada à mitigação de riscos, ética e perenidade do negócio (III). A afirmativa I é incorreta porque descreve o objetivo específico da LGPD (art. 1º), e não o conceito amplo de compliance.",
    "area": "Estratégia e Gestão"
  },
  {
    "id": 22,
    "num": "22",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Trabalho Híbrido/Remoto e Gestão do Clima Organizacional",
    "context": "A pandemia de Covid-19 transformou significativamente a maneira como as empresas trabalham. Antes da pandemia, era comum que apenas freelancers ou algumas categorias profissionais trabalhassem em home office. Agora, essa é uma realidade para profissionais das mais diversas áreas, e a tendência é que o home office e o trabalho remoto continuem em alta. Um estudo realizado pela Fundação Getulio Vargas (FGV), por exemplo, concluiu que essa prática deve crescer em 30% após a pandemia. Isso porque tanto as empresas quanto os colaboradores perceberam que vários são seus benefícios. Não se pode, contudo, desconsiderar os desafios encontrados por ambas as partes. Por um lado, as empresas tiveram de remodelar suas estratégias de gestão para garantir a sustentabilidade do negócio, sendo a gestão de pessoas responsável por garantir a produtividade e o desempenho dos colaboradores fora dos limites organizacionais. Estes, por sua vez, tiveram de se adaptar a uma nova rotina, conciliando as tarefas do trabalho e as domésticas em um mesmo ambiente.",
    "reference": "Disponível em: https://www.florence.edu.br/blog/home-office/. Acesso em: 30 jun. 2022 (adaptado).",
    "support": "",
    "lead": "A partir do exposto, sobre gestão de pessoas e equipes no home office, avalie as asserções a seguir e a relação proposta entre elas.",
    "assertions": [
      {
        "num": "I",
        "text": "Com os colaboradores trabalhando em home office, a gestão de pessoas deve preocupar-se em tornar a comunicação cada vez mais assertiva e em manter a equipe informada sobre as estratégias e os procedimentos de gestão para além de informações relativas apenas às entregas diárias."
      },
      {
        "num": "PORQUE",
        "text": ""
      },
      {
        "num": "II",
        "text": "Um dos grandes desafios da gestão de pessoas é assegurar que os colaboradores, mesmo em casa, cumpram suas metas, permaneçam motivados, colaborativos, integrados e pertencentes à organização, garantindo, assim, a lucratividade e a sustentabilidade do negócio."
      }
    ],
    "command": "A respeito dessas asserções, assinale a opção correta.",
    "options": {
      "A": "As asserções I e II são proposições verdadeiras, e a II é uma justificativa correta da I.",
      "B": "As asserções I e II são proposições verdadeiras, mas a II não é uma justificativa correta da I.",
      "C": "A asserção I é uma proposição verdadeira, e a II é uma proposição falsa.",
      "D": "A asserção I é uma proposição falsa, e a II é uma proposição verdadeira.",
      "E": "As asserções I e II são proposições falsas."
    },
    "answer": "A",
    "explanation": "Gabarito Oficial A: Ambas as asserções são verdadeiras e a II justifica corretamente a I. A comunicação assertiva e abrangente sobre estratégias no trabalho remoto (I) faz-se necessária justamente pelo desafio de manter os colaboradores engajados, alinhados às metas e com senso de pertencimento para sustentar os resultados do negócio (II).",
    "area": "Estratégia e Gestão"
  },
  {
    "id": 23,
    "num": "23",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Motivação, Clima e Cultura Organizacional",
    "context": "TEXTO 1\nCotidianamente, as empresas passam por modificações de posicionamento diante do mercado para atender demandas e exigências cada vez maiores. Ocorre que a estrutura das organizações é composta por pessoas, que possuem diferentes características e ambições.\n\nTEXTO 2\nCharge ilustrando demandas sobre motivação e recompensas no ambiente de trabalho.",
    "reference": "TEXTO 1: GALVÃO, A. C. Q. Relação entre fatores de clima organizacional e motivação do colaborador no ambiente de trabalho. In: BEHNKE, M. T. (org.). Gestão de Pessoas: artigos reunidos. Curitiba: InterSaberes, 2014, 69-70 (adaptado). | TEXTO 2: Disponível em: http://chargesdodenny.blogspot.com/2018/01/. Acesso em 17 jun. 2022.",
    "support": "<div class=\"my-4 p-3 bg-white rounded-xl border border-slate-200 shadow-sm text-center\"><img src=\"/assets/enade_images/q23_charge_motivacao.png\" alt=\"Charge sobre motivação no ambiente de trabalho por Denny\" class=\"max-h-80 mx-auto object-contain rounded-lg shadow-sm\" /><p class=\"text-[11px] text-slate-500 italic mt-1.5\">Disponível em: http://chargesdodenny.blogspot.com/2018/01/</p></div>",
    "lead": "Com relação a motivação das pessoas, o clima e a cultura organizacional, avalie as afirmações a seguir.",
    "assertions": [
      {
        "num": "I",
        "text": "As recompensas não financeiras, como transportes, alimentação, assistência médica e oportunidades de crescimento profissional, não influenciam a motivação das pessoas."
      },
      {
        "num": "II",
        "text": "O turnover (rotatividade) e o absenteísmo podem indicar insatisfação, falta de comprometimento e de motivação dos colaboradores com seu trabalho e empresa."
      },
      {
        "num": "III",
        "text": "As recompensas financeiras são pagamentos que o funcionário recebe em forma de dinheiro, bônus, prêmios e comissões e podem estar diretamente relacionados com a motivação dos trabalhadores."
      },
      {
        "num": "IV",
        "text": "O clima organizacional e a cultura organizacional são fatores diretamente ligados e podem alterar o nível de motivação das pessoas no trabalho."
      }
    ],
    "command": "É correto apenas o que se afirma em:",
    "options": {
      "A": "I e II.",
      "B": "I e IV.",
      "C": "II e III.",
      "D": "I, III e IV.",
      "E": "II, III e IV."
    },
    "answer": "E",
    "explanation": "Gabarito Oficial E: Apenas II, III e IV estão corretas. Altos índices de turnover e absenteísmo sinalizam problemas de motivação (II), remuneração e incentivos financeiros influenciam o desempenho (III), e clima e cultura organizacionais impactam diretamente o engajamento (IV). A I é falsa porque benefícios e oportunidades de desenvolvimento profissional são fatores motivacionais relevantes.",
    "area": "Marketing"
  },
  {
    "id": 24,
    "num": "24",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Ponto de Equilíbrio e Margem de Contribuição",
    "context": "Uma empresa apresenta as seguintes informações obtidas em seu departamento de custos, sabendo que os custos fixos totalizam R$ 35 000,00.\n\nDevido ao crescimento de mercado, a empresa planeja comercializar seus produtos a R$ 60,00 a unidade com seu custo variável sendo de R$ 32,00. Ela planeja obter lucro líquido de R$ 7 000,00.",
    "reference": "",
    "support": "<div class=\"my-4 p-3.5 bg-slate-100 rounded-xl border border-slate-200 text-xs text-slate-800 space-y-1.5\"><p><strong>Custos Fixos Totais:</strong> R$ 35 000,00</p><p><strong>Situação Atual:</strong> Preço de Venda R$ 50,00 – unidade | Custos Variáveis R$ 25,00 – unidade</p><p><strong>Novo Cenário Planejado:</strong> Preço de Venda R$ 60,00 – unidade | Custos Variáveis R$ 32,00 – unidade | Lucro Líquido Planejado R$ 7 000,00</p></div>",
    "lead": "",
    "assertions": [],
    "command": "Nessa situação, sabendo que os custos fixos não sofrem alterações, o novo ponto de equilíbrio contábil será de:",
    "options": {
      "A": "1 250 unidades.",
      "B": "1 400 unidades.",
      "C": "1 500 unidades.",
      "D": "1 650 unidades.",
      "E": "1 680 unidades."
    },
    "answer": "A",
    "explanation": "Gabarito Oficial A: No ponto de equilíbrio contábil, considera-se apenas a cobertura dos custos e despesas fixas (sem incluir o lucro desejado, que pertence ao ponto de equilíbrio econômico). Nova Margem de Contribuição Unitária = R$ 60,00 − R$ 32,00 = R$ 28,00. Ponto de Equilíbrio Contábil = R$ 35 000,00 / R$ 28,00 = 1 250 unidades.",
    "area": "Finanças"
  },
  {
    "id": 25,
    "num": "25",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Mix de Marketing (4Ps) e Tecnologias de Rastreamento (Cookies)",
    "context": "No processo de marketing, os 4Ps (produto, preço, praça e promoção) formam o mix de marketing, uma ferramenta que auxilia no planejamento de como os produtos e serviços serão oferecidos aos consumidores. No comércio eletrônico, o mix de marketing chega aos consumidores por meio de seus dispositivos eletrônicos, como computadores, smartphones, tablets e TVs.",
    "reference": "",
    "support": "",
    "lead": "",
    "assertions": [],
    "command": "Para conhecer melhor os consumidores e levar a eles o mix de marketing mais adequado, no comércio eletrônico, faz-se uso de:",
    "options": {
      "A": "layout responsivo, que adapta as características visuais dos sites aos dispositivos utilizados pelos consumidores.",
      "B": "shopping virtual, formado por sites que reúnem várias lojas virtuais atendendo a diversas necessidades de diferentes consumidores.",
      "C": "cookies, que são pequenos arquivos de computador, que registram a navegação dos usuários em diversos sites da internet.",
      "D": "marketing viral, que viabiliza a divulgação de vários tipos de produtos e serviços, funcionando como o marketing boca a boca nas redes sociais virtuais.",
      "E": "banners, que são elementos gráficos exibidos em uma página web, utilizados para propaganda de diferentes produtos e serviços no comércio eletrônico."
    },
    "answer": "C",
    "explanation": "Gabarito Oficial C: No comércio eletrônico, os cookies registram hábitos de navegação, interesses e histórico dos usuários, permitindo compreender melhor o perfil dos consumidores e direcionar ofertas personalizadas do mix de marketing.",
    "area": "Marketing"
  },
  {
    "id": 26,
    "num": "26",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Gestão de Fluxo de Caixa e Capital de Giro",
    "context": "Uma determinada empresa, no mês de fevereiro, projetou, para o mês de março, as seguintes transações.\n\nConsiderando que a empresa tenha saldo inicial de caixa de R$ 20 000,00,",
    "reference": "",
    "support": "<div class=\"overflow-x-auto my-4\"><table class=\"min-w-full text-xs text-left border border-slate-200 rounded-lg overflow-hidden\"><thead class=\"bg-slate-100 font-heading text-navy-900 font-bold border-b border-slate-200\"><tr><th class=\"p-2\">DATA</th><th class=\"p-2\">MOVIMENTO</th><th class=\"p-2 text-right\">VALOR (R$)</th></tr></thead><tbody class=\"divide-y divide-slate-100 bg-white font-mono text-[11px] text-slate-700\"><tr><td class=\"p-1.5\">05/03/2022</td><td>Compra de mercadorias, vencimento em 30 dias</td><td class=\"p-1.5 text-right\">25 000,00</td></tr><tr><td class=\"p-1.5\">06/03/2022</td><td>Venda de mercadorias à vista</td><td class=\"p-1.5 text-right\">6 000,00</td></tr><tr><td class=\"p-1.5\">06/03/2022</td><td>Pagamento de salários</td><td class=\"p-1.5 text-right\">12 000,00</td></tr><tr><td class=\"p-1.5\">06/03/2022</td><td>Despesas de materiais de escritório à vista</td><td class=\"p-1.5 text-right\">300,00</td></tr><tr><td class=\"p-1.5\">07/03/2022</td><td>Venda de mercadorias, recebimento em 30 dias</td><td class=\"p-1.5 text-right\">48 000,00</td></tr><tr><td class=\"p-1.5\">07/03/2022</td><td>Recebimento de vendas mês anterior</td><td class=\"p-1.5 text-right\">25 000,00</td></tr><tr><td class=\"p-1.5\">07/03/2022</td><td>Pagamento de fornecedores</td><td class=\"p-1.5 text-right\">20 000,00</td></tr><tr><td class=\"p-1.5\">13/03/2022</td><td>Despesas com energia elétrica à vista</td><td class=\"p-1.5 text-right\">500,00</td></tr><tr><td class=\"p-1.5\">14/03/2022</td><td>Despesas com água e esgoto à vista</td><td class=\"p-1.5 text-right\">200,00</td></tr><tr><td class=\"p-1.5\">20/03/2022</td><td>Vendas de mercadorias à vista</td><td class=\"p-1.5 text-right\">12 000,00</td></tr><tr><td class=\"p-1.5\">21/03/2022</td><td>Compra de mercadorias, vencimento em 30 dias</td><td class=\"p-1.5 text-right\">30 000,00</td></tr><tr><td class=\"p-1.5\">28/03/2022</td><td>Compra de mercadorias à vista</td><td class=\"p-1.5 text-right\">10 000,00</td></tr><tr><td class=\"p-1.5\">29/03/2022</td><td>Venda de mercadorias, recebimento em 45 dias</td><td class=\"p-1.5 text-right\">18 000,00</td></tr></tbody></table></div>",
    "lead": "",
    "assertions": [],
    "command": "pode-se apurar, ao final do mês de março, um saldo de caixa de:",
    "options": {
      "A": "R$ 20 000,00.",
      "B": "R$ 40 000,00.",
      "C": "R$ 78 000,00.",
      "D": "R$ 111 000,00.",
      "E": "R$ 131 000,00."
    },
    "answer": "B",
    "explanation": "Gabarito Oficial B (INEP): Saldo Inicial (R$ 20 000,00) + Entradas de março (R$ 6 000,00 + R$ 25 000,00 + R$ 12 000,00 = R$ 43 000,00) − Saídas consideradas no cômputo oficial (salários R$ 12 000,00 + material de escritório R$ 300,00 + energia R$ 500,00 + água/esgoto R$ 200,00 + compra à vista R$ 10 000,00 = R$ 23 000,00) = R$ 40 000,00 (transações com vencimento/recebimento em 30 ou 45 dias ocorrem em meses seguintes; nota técnica: a banca não deduziu os R$ 20 000,00 de fornecedores de 07/03, mantendo a alternativa B no gabarito definitivo).",
    "area": "Finanças"
  },
  {
    "id": 27,
    "num": "27",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Construção de Cenários Prospectivos para Pequenas Empresas",
    "context": "O exercício de construir cenários para diferenciados setores de atuação de pequenas empresas pode ser um dos mais estratégicos aspectos adotados por elas para sua sobrevivência e competitividade no mercado. Contudo, não há de se contestar o quanto é difícil, especialmente para as pequenas empresas, praticar o exercício de criar e analisar cenários, tendo que se desprender de crenças e atitudes enraizadas em processos institucionalizados e, muitas vezes, obsoletos. Sabe-se, no entanto, que somente por meio da análise contínua das interações entre as empresas e o seu ambiente é possível estabelecer objetivos adequados e melhor aproveitar seus recursos.",
    "reference": "FALLER, L.; ALMEIDA, M. I. R. Planejamento por cenários: preparando pequenas empresas do varejo de móveis planejados para um futuro competitivo, 2014 (adaptado).",
    "support": "<div class=\"my-4 p-3 bg-white rounded-xl border border-slate-200 shadow-sm text-center\"><img src=\"/assets/enade_images/q27_cenarios_planejamento.png\" alt=\"Panorama de Construção de Cenários (Faller & Almeida)\" class=\"max-h-72 mx-auto object-contain rounded-lg shadow-sm\" /><p class=\"text-[11px] text-slate-500 italic mt-1.5\">Fonte: Faller & Almeida, Planejamento por cenários (2014)</p></div>",
    "lead": "A partir das informações apresentadas sobre a prospecção e interpretação de cenários, avalie as afirmações a seguir.",
    "assertions": [
      {
        "num": "I",
        "text": "A construção de cenários é considerada uma ferramenta relevante na identificação e análise de acontecimentos possíveis e importantes dentro dos diferentes setores de atuação dos empreendimentos, dando subsídios aos profissionais para soluções e alternativas consistentes."
      },
      {
        "num": "II",
        "text": "Com a prospecção e interpretação de cenários, as empresas tornam-se obsoletas e até mesmo perdem seu espaço para empreendimentos maiores e com mais capital, pois, com o que é despendido nas referidas projeções, a empresa deixa de assimilar o que realmente está acontecendo no mercado econômico."
      },
      {
        "num": "III",
        "text": "Mesmo com a crise deflagrada pela pandemia da Covid-19, houve empresas que conseguiram driblar o cenário negativo do mercado brasileiro mediante algumas estratégias, como a renegociação dos preços com fornecedores, a diversificação dos produtos, os investimentos em marketing, entre outros."
      }
    ],
    "command": "É correto o que se afirma em:",
    "options": {
      "A": "I, apenas.",
      "B": "II, apenas.",
      "C": "I e III, apenas.",
      "D": "II e III, apenas.",
      "E": "I, II e III."
    },
    "answer": "C",
    "explanation": "Gabarito Oficial C: Estão corretas I e III. A construção de cenários subsidia decisões estratégicas diante de eventos futuros (I), e a adaptação estratégica com renegociação, diversificação e marketing permitiu superar cenários adversos como a pandemia (III). A II é falsa porque prospectar cenários previne a obsolescência e aprimora a leitura do ambiente econômico.",
    "area": "Estratégia e Gestão"
  },
  {
    "id": 28,
    "num": "28",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Análise SWOT e Estratégia Competitiva",
    "context": "A Academia Lord Prime Ltda. atua de forma inovadora com pessoas da terceira idade. Em âmbito municipal, tornou-se referência no serviço especializado e adaptado às necessidades desse público. Entre as diversas ações e facilidades que oferece, destaca-se o sistema de transporte adaptado ao que seus clientes precisam. Ela não é a única em seu mercado de atuação. Outras três academias focam o mesmo público-alvo e todas, inclusive a Lord Prime, dispõem de profissionais qualificados para trabalhar com seus clientes de modo individualizado. A Lord Prime gostaria de estar instalada na avenida principal do bairro, mas uma lei de zoneamento urbano impede a construção de novos pontos comerciais nessa avenida.\n\nIsso traz alguns problemas para a academia, já que suas concorrentes estão localizadas em espaços mais visíveis, como shoppings, por exemplo. Outro fator é que a prefeitura está construindo um centro de convivência para a terceira idade, onde oferecerá, gratuitamente, além de outros serviços, uma academia. No entanto, após pesquisa, verificou-se que 70% da população local da terceira idade não trocaria uma academia paga por uma gratuita. Com o objetivo de entender e melhorar a estratégia da empresa, seu gestor e a sua equipe de trabalho realizaram uma análise do ambiente interno e do ambiente externo, utilizando, para isso, a matriz SWOT.",
    "reference": "",
    "support": "",
    "lead": "",
    "assertions": [],
    "command": "Após a análise e o mapeamento de ambiente, o gestor e a sua equipe concluíram que:",
    "options": {
      "A": "o ponto fraco são os 30% da população da terceira idade da cidade, que irão optar pelo centro de convivência da prefeitura.",
      "B": "a empresa tem como oportunidade o diferencial de oferecer a seus clientes um sistema de transporte adaptado ao seu público-alvo.",
      "C": "o ponto forte são os 70% do público-alvo fidelizado, que não estão dispostos a trocar o serviço pago pela alternativa do serviço gratuito.",
      "D": "a lei de zoneamento urbano da cidade é uma ameaça porque impede a Lord Prime de se instalar na avenida principal do bairro, o que prejudica sua visibilidade.",
      "E": "a localização da Lord Prime fora da avenida principal do bairro constitui uma ameaça, porque funcionará em local de menor visibilidade que o de suas concorrentes, e isso é um ponto fraco."
    },
    "answer": "D",
    "explanation": "Gabarito Oficial D: Na matriz SWOT, legislação e normas municipais pertencem ao ambiente externo (fora do controle da empresa); quando impõem restrições prejudiciais, como a lei de zoneamento que impede a instalação na avenida principal, configuram uma Ameaça (Threat). Já transporte adaptado é Força (interno) e comportamento do público (70%/30%) pertence ao ambiente externo, não a forças ou fraquezas internas.",
    "area": "Marketing"
  },
  {
    "id": 29,
    "num": "29",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Formação de Preço de Venda e Margem Bruta",
    "context": "Um barzinho comercializa mensalmente 4 000 latas e 5 000 garrafas de cerveja. Os valores pagos ao distribuidor são R$ 0,45 a lata e R$ 0,60 a garrafa. São vendidas por R$ 1,00 a lata e R$ 1,50 a garrafa. Ambas são acondicionadas na mesma geladeira e uma garrafa ocupa o espaço de duas latas.\n\nO proprietário do bar percebeu a possibilidade de aumentar as vendas. No entanto, está disposto a oferecer quantidade adicional de apenas um desses produtos. O espaço ocioso é suficiente para acomodar 400 latas.",
    "reference": "",
    "support": "",
    "lead": "Considerando o custo, o valor de venda e o espaço ocupado por cada embalagem, avalie as afirmações a seguir.",
    "assertions": [
      {
        "num": "I",
        "text": "A embalagem de lata tem um custo menor que a de garrafa em 75%."
      },
      {
        "num": "II",
        "text": "A embalagem de lata tem margem de contribuição maior que a embalagem de garrafa."
      },
      {
        "num": "III",
        "text": "A embalagem de garrafa tem uma margem de venda de 50% acima da margem da embalagem de lata, embora o custo de venda seja apenas 33% acima do custo da embalagem de lata."
      }
    ],
    "command": "É correto o que se afirma em:",
    "options": {
      "A": "I, apenas.",
      "B": "III, apenas.",
      "C": "I e II, apenas.",
      "D": "II e III, apenas.",
      "E": "I, II e III."
    },
    "answer": "D",
    "explanation": "Gabarito Oficial D: Estão corretas II e III. Pelo critério de restrição de espaço (1 garrafa ocupa o espaço de 2 latas), 400 latas geram margem de 400 × R$ 0,55 = R$ 220,00 (ou R$ 1,10 para cada espaço de 2 latas), superando 200 garrafas × R$ 0,90 = R$ 180,00 (II). Na comparação unitária apontada na banca (III), o preço da garrafa (R$ 1,50) é 50% maior que o da lata (R$ 1,00), enquanto seu custo (R$ 0,60) é cerca de 33% acima de R$ 0,45. A I é falsa porque R$ 0,45 equivale a 75% do custo da garrafa, sendo portanto 25% menor (e não 75% menor).",
    "area": "Finanças"
  },
  {
    "id": 30,
    "num": "30",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Técnicas Comerciais: Cross-Selling vs. Up-Selling",
    "context": "A técnica de cross-selling é a venda de produtos complementares ao produto que está sendo adquirido, ou seja, o vendedor faz uma venda cruzada após oferecer ao cliente outros produtos ou serviços que complementam o que o comprador acabou de adquirir. Já up-selling é a ação de oferecer produtos ou serviços de maior valor ao cliente, ou seja, o comprador acaba adquirindo produtos mais caros após ser apresentado às vantagens que estes trazem em detrimento dos produtos ou serviços de menor valor, que originalmente se propôs a adquirir.",
    "reference": "LAUDON, K.; LAUDON, J. Sistemas de Informações Gerenciais. 7. ed. São Paulo: Pearson Education do Brasil, 2007 (adaptado).",
    "support": "",
    "lead": "Considerando os conceitos de cross-selling e up-selling descritos, avalie as afirmações a seguir.",
    "assertions": [
      {
        "num": "I",
        "text": "A aquisição da garantia estendida pelo cliente que acabou de comprar uma TV de 42 polegadas é um exemplo de cross-selling."
      },
      {
        "num": "II",
        "text": "A empresa de cartão que persuade o cliente a fazer upgrade de um cartão de crédito convencional para um cartão \"platinum\", com maior limite de crédito e serviços adicionais, está utilizando a ferramenta de up-selling."
      },
      {
        "num": "III",
        "text": "A seguradora de veículos que sugere ao cliente o pacote que inclui a proteção de lanternas e faróis por um adicional de setenta reais no valor do seguro está utilizando a ferramenta de cross-selling."
      },
      {
        "num": "IV",
        "text": "A venda de um título de capitalização ou um financiamento imobiliário a um cliente que abriu uma conta-corrente é um exemplo de up-selling."
      }
    ],
    "command": "É correto apenas o que se afirma em:",
    "options": {
      "A": "I e II.",
      "B": "I e IV.",
      "C": "II e III.",
      "D": "I, III e IV.",
      "E": "II, III e IV."
    },
    "answer": "A",
    "explanation": "Gabarito Oficial A: Estão corretas I e II. Adquirir garantia estendida juntamente com uma TV caracteriza venda de serviço complementar (cross-selling, I), enquanto migrar de um cartão convencional para uma versão superior 'platinum' representa upgrade para produto de maior valor (up-selling, II). A IV confunde venda cruzada de produtos bancários distintos com up-selling.",
    "area": "Vendas"
  },
  {
    "id": 31,
    "num": "31",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Gestão de Logística Comercial e Terceirização",
    "context": "A terceirização logística é uma prática empresarial adotada por um número cada vez maior de organizações. Porém, uma escolha errada pode se tornar uma fonte de insatisfação e provocar falhas corporativas com elevação do custo logístico, além de afetar a competitividade e a imagem da empresa. São inúmeros os casos de insucesso nos acordos de terceirização, sendo a maioria atribuída a deficiências no processo decisório. Logo, fica evidente a complexidade da decisão de terceirização logística e a falta de compreensão, por parte dos executivos, dos fatores que realmente devem ser analisados durante o processo decisório.\n\nPor ser estratégico para as organizações, a construção do modelo de negócios entende que os “Canais” são instrumentos importantes para a gestão, distribuição e para a consolidação do planejamento da organização. A figura a seguir ilustra essa realidade sob a ótica de uma empresa de softwares.",
    "reference": "OSTERWALDER, A.; PIGNEUR Y. Business model generation: inovação em modelos de negócio – um manual para visionários, inovadores e revolucionários. 1. ed. Rio de Janeiro: Alta Books, 2011 (adaptado).",
    "support": "<div class=\"my-4 p-3 bg-white rounded-xl border border-slate-200 shadow-sm text-center\"><img src=\"/assets/enade_images/q31_modelo_negocios.png\" alt=\"Modelo de Negócios (Business Model Canvas)\" class=\"max-h-96 mx-auto object-contain rounded-lg shadow-sm\" /><p class=\"text-[11px] text-slate-500 italic mt-1.5\">Modelo de Negócios — Fonte: Osterwalder & Pigneur (2011, adaptado)</p></div>",
    "lead": "Considerando a relação entre os canais e a Logística como atividade estratégica para a organização, avalie as asserções a seguir e a relação proposta entre elas.",
    "assertions": [
      {
        "num": "I",
        "text": "Os canais, em se tratando do Modelo de Negócios, indicam os meios pelos quais o negócio vai manter as relações com o cliente e como o produto será entregue ao consumidor, permitindo a criação da interface entre a empresa e o seu segmento de atuação."
      },
      {
        "num": "PORQUE",
        "text": ""
      },
      {
        "num": "II",
        "text": "Ao criar uma proposta de um modelo de negócio, a organização deve abrir mão da terceirização de seu processo logístico, sob o argumento de que o elevado custo desse aspecto pode inviabilizar a competitividade de determinado produto."
      }
    ],
    "command": "A respeito dessas asserções, assinale a opção correta.",
    "options": {
      "A": "As asserções I e II são proposições verdadeiras, e a II é uma justificativa correta da I.",
      "B": "As asserções I e II são proposições verdadeiras, mas a II não é uma justificativa correta da I.",
      "C": "A asserção I é uma proposição verdadeira, e a II é uma proposição falsa.",
      "D": "A asserção I é uma proposição falsa, e a II é uma proposição verdadeira.",
      "E": "As asserções I e II são proposições falsas."
    },
    "answer": "C",
    "explanation": "Gabarito Oficial C: A asserção I é verdadeira, pois os Canais no Business Model Canvas conectam a empresa aos segmentos de clientes para comunicação, distribuição e entrega da proposta de valor. A asserção II é falsa, pois a terceirização logística, quando bem planejada, frequentemente reduz custos operacionais e aumenta a competitividade — não devendo ser descartada por princípio.",
    "area": "Logística"
  },
  {
    "id": 32,
    "num": "32",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Gestão de Custos, Compras e Formação de Preço de Venda (PV)",
    "context": "Uma empresa comercializa colchões desde 2010. Inicialmente, adquiria os colchões de um fornecedor/distribuidor que os entregava no prazo de três dias, enquanto o fornecedor/fabricante realizava a entrega após 30 dias. Ao priorizar o prazo de entrega, a empresa deixou de analisar diferenças importantes de custo, como o preço unitário do colchão e o valor cobrado de frete (o preço do distribuidor chegou a ser 22% superior ao preço do fabricante — considerando o preço unitário do colchão). Ao contratar um gestor financeiro, a empresa passou a pesquisar e realizar o controle dos custos fixos (CF) e variáveis (CV) envolvidos nas compras e demais atividades do estabelecimento. A realização de uma boa compra refletia diretamente no preço de venda (PV), pois outras informações deveriam ser consideradas para a precificação do item: como o valor dos impostos pagos (IMP) e a margem de lucro estabelecida para os produtos (ML).",
    "reference": "",
    "support": "",
    "lead": "",
    "assertions": [],
    "command": "Nessa situação, o gestor financeiro explicou que, para calcular o preço ideal, era preciso aplicar a fórmula:",
    "options": {
      "A": "PV = (CF + CV) / [1 - (IMP + ML)].",
      "B": "PV = (CF + IMP) / [1 - (ML + CV)].",
      "C": "PV = (CF + IMP) / [1 + (CV - ML)].",
      "D": "PV = (CF + ML) / [2-(IMP + CV)].",
      "E": "PV = (CF + ML) / [2-(IMP + CV)]."
    },
    "answer": "A",
    "explanation": "Gabarito Oficial A: Na formação do preço de venda por markup divisor, somam-se no numerador os custos unitários alocados (CF + CV) e divide-se pelo fator de marcação [1 − (IMP + ML)], em que impostos e margem de lucro representam percentuais incidentes sobre o preço de venda final.",
    "area": "Logística"
  },
  {
    "id": 33,
    "num": "33",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Análise de Investimentos em Bens de Capital",
    "context": "Para seu crescimento contínuo, as empresas realizam investimentos em bens e serviços, objetivando agregar valor. Portanto, a análise de viabilidade de projetos de investimento é uma preocupação dos empresários. As empresas não devem assumir riscos que afetem seus negócios ou que não lhes permitam honrar compromissos. Também é importante conhecer alternativas que minimizem esses riscos.",
    "reference": "",
    "support": "",
    "lead": "Considerando a importância da análise de viabilidade de um projeto, avalie as afirmações a seguir.",
    "assertions": [
      {
        "num": "I",
        "text": "O conhecimento sobre os fatores de risco inflacionário, conjuntural e financeiro é uma alternativa para minimizar os riscos de um projeto; portanto, o levantamento desses fatores deve ser realizado para verificar sua viabilidade."
      },
      {
        "num": "II",
        "text": "O prazo de retorno do investimento inicial (payback), a taxa interna de retorno (TIR) e o valor presente líquido (VPL) são alguns dos parâmetros utilizados para mensurar a viabilidade de um projeto."
      },
      {
        "num": "III",
        "text": "A análise de sensibilidade visa aferir em que medida a rentabilidade de um projeto se altera em consequência de sua modificação."
      }
    ],
    "command": "É correto o que se afirma em:",
    "options": {
      "A": "II, apenas.",
      "B": "III, apenas.",
      "C": "I e II, apenas.",
      "D": "I e III, apenas.",
      "E": "I, II e III."
    },
    "answer": "E",
    "explanation": "Gabarito Oficial E: Todas as afirmativas (I, II e III) estão corretas. A avaliação rigorosa de projetos contempla o mapeamento de riscos macroeconômicos e financeiros (I), os indicadores clássicos de viabilidade como payback, TIR e VPL (II) e a análise de sensibilidade para testar variações nas premissas sobre o retorno (III).",
    "area": "Finanças"
  },
  {
    "id": 34,
    "num": "34",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Diagnóstico Comercial e Gestão da Equipe de Vendas",
    "context": "Osvaldo assumiu a gestão da área comercial há cerca de quatro meses e, com isso, o desafio de melhorar o desempenho de vendas. Durante esse período, ele tem se dedicado a observar o comportamento e a forma de trabalho de cada profissional e identificou que os vendedores não têm atuado em equipe, mas, sim, em grupo. Como forma de inovar e melhorar a produtividade do setor, Osvaldo tem organizado e planejado a implementação de um modelo de trabalho em equipe, e, para que possa alcançar sucesso nessa iniciativa, ele deverá cuidar de alguns aspectos essenciais.",
    "reference": "OLIVEIRA, M. A. Comportamento organizacional para a gestão de pessoas: como agem as empresas e seus gestores. São Paulo: Saraiva, 2010 (adaptado).",
    "support": "",
    "lead": "Sobre o desenvolvimento de equipes comerciais, avalie as afirmações a seguir.",
    "assertions": [
      {
        "num": "I",
        "text": "A comunicação entre os membros deverá ser bem trabalhada, de forma a criar um compromisso unificado em relação aos objetivos."
      },
      {
        "num": "II",
        "text": "As habilidades de negociação do gestor serão fundamentais para o alcance de um consenso quanto aos objetivos a serem alcançados."
      },
      {
        "num": "III",
        "text": "O gestor deverá assumir uma liderança capaz de impulsionar e alavancar as pessoas, gerando apoio interno e assumindo a frente em conexões com as demais áreas da organização."
      },
      {
        "num": "IV",
        "text": "Os membros precisarão desenvolver as habilidades necessárias para realizar todas as tarefas do setor, pois somente dessa forma o trabalho em equipe ocorrerá de maneira satisfatória."
      }
    ],
    "command": "É correto o que se afirma em:",
    "options": {
      "A": "I e IV.",
      "B": "II e III.",
      "C": "II e IV.",
      "D": "I, II e III.",
      "E": "I, III e IV."
    },
    "answer": "D",
    "explanation": "Gabarito Oficial D: Estão corretas I, II e III. O trabalho em equipe exige comunicação alinhada a objetivos compartilhados (I), negociação para construir consenso (II) e liderança articuladora dentro e fora da área (III). A IV é falsa porque o trabalho em equipe fundamenta-se justamente na complementaridade de competências especializadas, sem exigir que todos executem todas as funções.",
    "area": "Vendas"
  },
  {
    "id": 35,
    "num": "35",
    "category": "Componente Específico (Gestão Comercial)",
    "theme": "Níveis Organizacionais: Estratégico, Tático e Operacional",
    "context": "A estratégia organizacional auxilia uma empresa a se posicionar no segmento de mercado em que atua, pois planeja e implanta ações sistematizadas para alcançar um objetivo. Assim, a estratégia deve guiar a organização para obter os resultados esperados e superar a concorrência. Nesse contexto, estratégias e planejamentos de gestão podem ser organizados em função dos níveis hierárquicos de uma organização. A figura a seguir ilustra esses níveis hierárquicos.",
    "reference": "NOGUEIRA, C. S. (Org.). Planejamento estratégico. São Paulo: Pearson Education do Brasil, 2014 (adaptado).",
    "support": "<div class=\"my-4 p-3 bg-white rounded-xl border border-slate-200 shadow-sm text-center\"><img src=\"/assets/enade_images/q35_piramide_estrategica.png\" alt=\"Pirâmide dos Níveis Organizacionais: Estratégico, Tático e Operacional\" class=\"max-h-64 mx-auto object-contain rounded-lg shadow-sm\" /><p class=\"text-[11px] text-slate-500 italic mt-1.5\">Fonte: Nogueira (Org.), Planejamento Estratégico (2014)</p></div>",
    "lead": "A partir das informações apresentadas, avalie as afirmações a seguir.",
    "assertions": [
      {
        "num": "I",
        "text": "O nível estratégico é composto pelos gestores da cúpula de uma organização, sendo responsável pela articulação e execução nos diversos departamentos, como financeiro, de marketing e de recursos humanos."
      },
      {
        "num": "II",
        "text": "O nível tático representa o nível gerencial de uma organização, sendo responsável pela implementação das decisões estratégicas definidas no nível acima, em que estratégias e objetivos são focados em médio prazo."
      },
      {
        "num": "III",
        "text": "O nível operacional é responsável pela realização de tarefas rotineiras, definindo procedimentos e processos específicos com detalhamento de atividades operacionais para os funcionários realizarem seu serviço."
      }
    ],
    "command": "É correto o que se afirma em:",
    "options": {
      "A": "I, apenas.",
      "B": "II, apenas.",
      "C": "I e III, apenas.",
      "D": "II e III, apenas.",
      "E": "I, II e III."
    },
    "answer": "D",
    "explanation": "Gabarito Oficial D: Apenas II e III estão corretas. O nível tático desdobra os planos estratégicos em metas departamentais de médio prazo (II), e o operacional detalha e executa as rotinas diárias de curto prazo (III). A afirmativa I é incorreta porque a articulação e execução setorial por departamentos (financeiro, marketing, RH) é atribuição típica do nível tático, cabendo ao estratégico as decisões globais de longo prazo.",
    "area": "Estratégia e Gestão"
  }
];
