
import { Post, Product, PrayerRequest, User, Community, Article, StaticPage } from './types';

// Updated Admin List
export const ADMIN_EMAILS = [
  "contato.jesustube@gmail.com",
  "andrea.marcelamkt@gmail.com",
  "contato.crentify@gmail.com"
];

export const MOCK_USER: User = {
  id: 'u1',
  name: 'Usuário Visitante',
  email: 'visitante@crentify.app',
  avatar: 'https://picsum.photos/100/100',
  isAdmin: false,
  donatedAmount: 0,
  bio: 'Servo fiel, apaixonado por louvor e tecnologia.',
  links: ['instagram.com/crentify', 'crentify.app'],
  lastProfileUpdate: 0,
  followers: ['u2', 'u3'],
  following: ['u2'],
  communities: ['c1'],
  savedPosts: [],
  bibleData: { favorites: [], notes: {}, readChapters: [] },
  privacy: {
    posts: 'PUBLIC',
    favorites: 'FRIENDS',
    notes: 'PRIVATE',
    history: 'PRIVATE'
  }
};

// PÁGINAS INSTITUCIONAIS PADRÃO
export const INITIAL_STATIC_PAGES: StaticPage[] = [
  {
    id: 'page_about',
    title: 'Sobre Nós',
    lastUpdated: '2024-10-27',
    content: `
      <p>O <strong>Crentify</strong> nasceu de uma visão dada por Deus para conectar o corpo de Cristo em um ambiente digital seguro, livre de impurezas e focado exclusivamente na edificação espiritual.</p>
      <p>Nossa missão é usar a tecnologia para propagar o Evangelho, facilitar a comunhão entre irmãos de diferentes denominações e prover ferramentas que auxiliem no crescimento bíblico diário.</p>
      <p>Acreditamos que a internet é um campo missionário e que, através deste app, vidas podem ser alcançadas e transformadas pelo poder da Palavra.</p>
    `
  },
  {
    id: 'page_contact',
    title: 'Fale Conosco',
    lastUpdated: '2024-10-27',
    content: `
      <p>Estamos sempre abertos para ouvir testemunhos, sugestões ou tirar dúvidas da nossa comunidade.</p>
      <h3>Canais de Atendimento</h3>
      <ul>
        <li><strong>Suporte Técnico:</strong> suporte@crentify.app</li>
        <li><strong>Parcerias e Igrejas:</strong> parcerias@crentify.app</li>
        <li><strong>Denúncias:</strong> denuncia@crentify.app</li>
      </ul>
      <p>Nosso tempo médio de resposta é de 48 horas úteis.</p>
    `
  },
  {
    id: 'page_terms',
    title: 'Termos de Uso',
    lastUpdated: '2024-10-27',
    content: `
      <p>Ao acessar e utilizar o Crentify, você concorda com os seguintes termos:</p>
      <ol>
        <li><strong>Conta de Usuário:</strong> Você é responsável por manter a confidencialidade de sua senha e por todas as atividades que ocorram em sua conta.</li>
        <li><strong>Uso Aceitável:</strong> É proibido usar a plataforma para atividades ilegais, discurso de ódio, pornografia ou qualquer conteúdo que viole os princípios cristãos estabelecidos em nossa política de conteúdo.</li>
        <li><strong>Propriedade Intelectual:</strong> Todo o conteúdo gerado por você pertence a você, mas você concede ao Crentify uma licença para exibi-lo na plataforma.</li>
        <li><strong>Encerramento:</strong> Reservamo-nos o direito de suspender ou encerrar contas que violem estes termos.</li>
      </ol>
      <p>Estes termos podem ser atualizados periodicamente.</p>
    `
  },
  {
    id: 'page_privacy',
    title: 'Política de Privacidade',
    lastUpdated: '2024-10-27',
    content: `
      <p>Sua privacidade é sagrada para nós. Esta política descreve como tratamos seus dados:</p>
      <h3>Coleta de Dados</h3>
      <p>Coletamos apenas as informações necessárias para o funcionamento do app: nome, email e dados de perfil que você escolher preencher.</p>
      <h3>Uso das Informações</h3>
      <p>Seus dados são usados exclusivamente para personalizar sua experiência no app e, se autorizado, para comunicação institucional. Não vendemos seus dados para terceiros.</p>
      <h3>Segurança</h3>
      <p>Utilizamos criptografia e protocolos de segurança padrão da indústria (como Firebase Auth) para proteger suas informações.</p>
      <p>Em conformidade com a LGPD, você pode solicitar a exclusão dos seus dados a qualquer momento através do suporte.</p>
    `
  },
  {
    id: 'page_content_policy',
    title: 'Política de Conteúdo',
    lastUpdated: '2024-10-27',
    content: `
      <p>O Crentify é uma comunidade cristã. Esperamos que todo o conteúdo postado reflita os valores do Reino de Deus.</p>
      <h3>O que NÃO é permitido:</h3>
      <ul>
        <li>Blasfêmia ou desrespeito a Deus e às Escrituras.</li>
        <li>Nudez, conteúdo sexual ou sugestivo.</li>
        <li>Discurso de ódio, racismo ou discriminação.</li>
        <li>Ataques agressivos a outras denominações (discordância teológica é permitida, desrespeito não).</li>
        <li>Spam comercial não autorizado.</li>
      </ul>
    `
  },
  {
    id: 'page_moderation',
    title: 'Política de Moderação',
    lastUpdated: '2024-10-27',
    content: `
      <p>Nossa equipe de moderação trabalha para manter o ambiente seguro e edificante.</p>
      <h3>Como funciona:</h3>
      <p>Utilizamos um sistema híbrido de denúncias da comunidade e revisão humana. Conteúdos denunciados são ocultados temporariamente até a análise.</p>
      <h3>Consequências:</h3>
      <ul>
        <li><strong>1ª Violação:</strong> Remoção do conteúdo e aviso.</li>
        <li><strong>2ª Violação:</strong> Suspensão temporária de postagens (3 dias).</li>
        <li><strong>3ª Violação ou Violação Grave:</strong> Banimento permanente da plataforma.</li>
      </ul>
      <p>Decisões de moderação podem ser contestadas via e-mail.</p>
    `
  }
];

// CONTEÚDO EDITORIAL AUTORAL (SEO & ADSENSE)
export const INITIAL_ARTICLES: Article[] = [
  {
    id: 'dev1',
    title: 'A Paz que Excede Todo o Entendimento',
    excerpt: 'Em tempos de ansiedade global, como podemos acessar a paz sobrenatural prometida em Filipenses 4:7? Um devocional para acalmar a alma.',
    content: `
      <h3>O Caos ao Nosso Redor</h3>
      <p>Vivemos em uma era de notificações constantes, crises globais e incertezas pessoais. A ansiedade tornou-se a doença do século. No entanto, a Bíblia nos oferece uma promessa audaciosa em Filipenses 4:7: uma paz que não faz sentido lógico, mas que guarda nossos corações.</p>
      <br>
      <h3>O Que Significa "Exceder o Entendimento"?</h3>
      <p>Significa que essa paz não depende das circunstâncias. O mundo diz: "Se tudo estiver bem, terei paz". Jesus diz: "No mundo tereis aflições, mas tende bom ânimo". A paz de Cristo é interna, sólida e inabalável, mesmo quando o barco está balançando.</p>
      <br>
      <h3>Passos Práticos</h3>
      <ul>
        <li><b>Oração Contínua:</b> Transforme preocupação em oração.</li>
        <li><b>Gratidão:</b> A gratidão é o antídoto da ansiedade.</li>
        <li><b>Foco na Palavra:</b> O que ocupa sua mente, controla sua vida.</li>
      </ul>
      <br>
      <p class="quote">"Não andeis ansiosos por coisa alguma..."</p>
      <p>Tire um momento hoje para desligar as notícias e ligar-se ao Criador. A paz está disponível agora.</p>
    `,
    authorName: 'Equipe Editorial Crentify',
    date: '14 Out, 2024',
    imageUrl: 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
    category: 'Devocional',
    visibility: 'PUBLIC'
  },
  {
    id: 'est1',
    title: 'Estudo: A Parábola do Filho Pródigo e a Graça Radical',
    excerpt: 'Uma análise profunda de Lucas 15. Não é apenas sobre um filho que sai, mas sobre um Pai que corre ao encontro. Entenda o contexto cultural.',
    content: `
      <p>Muitas vezes focamos na rebeldia do filho mais novo ou na inveja do filho mais velho, mas o personagem central da parábola é o Pai. Em Lucas 15, Jesus revela o coração de Deus de uma maneira que chocou os fariseus da época.</p>
      <br>
      <h3>A Vergonha Cultural</h3>
      <p>No contexto do Oriente Médio antigo, um patriarca jamais correria. Era considerado indigno. Mas ao ver o filho ao longe, o Pai da parábola "correu e o beijou". Deus não apenas espera nosso arrependimento; Ele anseia pela nossa volta e remove nossa vergonha.</p>
      <br>
      <h3>Os Dois Filhos Perdidos</h3>
      <p>Tim Keller, em seu livro "O Deus Pródigo", nos lembra que ambos os filhos estavam perdidos. Um se perdeu na imoralidade, o outro se perdeu na religiosidade e no orgulho. O Pai, em sua graça, sai para convidar ambos para a festa.</p>
      <br>
      <h3>Aplicação</h3>
      <p>Não importa se você está longe de Deus vivendo no pecado, ou dentro da igreja vivendo no legalismo. O convite da Graça é para você hoje. Volte para casa.</p>
    `,
    authorName: 'Pr. Teólogo Silva',
    date: '13 Out, 2024',
    imageUrl: 'https://images.unsplash.com/photo-1504052434569-70ad5836ab65?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
    category: 'Estudo Bíblico',
    visibility: 'PUBLIC'
  },
  {
    id: 'art1',
    title: 'Cristianismo e Inteligência Artificial: Amigos ou Inimigos?',
    excerpt: 'Como a igreja deve se posicionar diante do avanço da IA? Uma reflexão ética sobre tecnologia, alma e o futuro da evangelização.',
    content: `
      <p>Com o surgimento de ferramentas como ChatGPT e algoritmos avançados, surge a pergunta: a tecnologia pode substituir o toque humano no ministério?</p>
      <br>
      <h3>A Ferramenta vs. O Substituto</h3>
      <p>A tecnologia é amoral. Ela é uma ferramenta. A IA pode ajudar a traduzir Bíblias para línguas não alcançadas em tempo recorde, organizar dados de membros e até responder dúvidas teológicas básicas. Mas ela nunca terá o Espírito Santo.</p>
      <br>
      <h3>O Perigo da Desumanização</h3>
      <p>O risco está em dependermos da máquina para o que deve ser orgânico. Um sermão gerado por IA pode ser teologicamente correto, mas carece da unção que vem da experiência de vida e oração do pregador.</p>
      <br>
      <h3>Conclusão</h3>
      <p>Não devemos temer a inovação, mas devemos usá-la com sabedoria, lembrando sempre que o Evangelho é transmitido de fé em fé, de pessoa para pessoa.</p>
    `,
    authorName: 'Redação Crentify',
    date: '12 Out, 2024',
    imageUrl: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
    category: 'Artigo',
    visibility: 'PUBLIC'
  },
  {
    id: 'dev2',
    title: 'Manhãs com Propósito: O Poder da Primazia',
    excerpt: 'Por que entregar as primeiras horas do seu dia a Deus pode transformar completamente sua produtividade e vida espiritual.',
    content: `
      <p>O salmista diz: "De madrugada te buscarei". Existe um segredo espiritual em entregar as primícias do nosso tempo ao Senhor.</p>
      <br>
      <p>Quando começamos o dia com notícias ou redes sociais, enchemos nossa mente de ruído. Quando começamos com a Palavra, alinhamos nossa bússola para o Norte Verdadeiro.</p>
      <br>
      <h3>Desafio de 7 Dias</h3>
      <p>Tente acordar 15 minutos mais cedo esta semana. Leia um Salmo, ore e entregue sua agenda a Deus. Observe como seu nível de estresse diminui e sua sabedoria para resolver problemas aumenta.</p>
    `,
    authorName: 'Ana Clara',
    date: '10 Out, 2024',
    imageUrl: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
    category: 'Devocional',
    visibility: 'PUBLIC'
  },
  {
    id: 'est2',
    title: 'Apologética Básica: Como Defender sua Fé',
    excerpt: 'Em um mundo cético, como explicar a esperança que há em nós com mansidão e temor? Um guia para iniciantes.',
    content: `
      <p>Pedro nos instrui a estarmos sempre preparados para responder a todo aquele que pedir a razão da nossa esperança. Apologética não é sobre vencer debates, é sobre ganhar pessoas.</p>
      <br>
      <h3>Argumentos não Salvam, o Espírito Sim</h3>
      <p>Podemos apresentar evidências históricas da ressurreição ou a complexidade irredutível do universo, mas é o amor que abre portas. A melhor defesa do Evangelho é uma vida transformada.</p>
    `,
    authorName: 'Prof. João Mendes',
    date: '08 Out, 2024',
    imageUrl: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
    category: 'Estudo Bíblico',
    visibility: 'PUBLIC'
  },
  {
    id: 'art2',
    title: 'O Jejum nos Dias de Hoje',
    excerpt: 'O jejum é apenas ficar sem comer? Descubra o verdadeiro propósito dessa disciplina espiritual esquecida.',
    content: `
      <p>O jejum bíblico é a abstenção de algo lícito para focar em algo eterno. Não é greve de fome para manipular Deus. É um alinhamento da nossa carne com o Espírito.</p>
      <br>
      <p>Ao dizermos "não" aos nossos apetites físicos, fortalecemos nosso "sim" aos apetites espirituais. É um exercício de autoridade e dependência.</p>
    `,
    authorName: 'Equipe Editorial',
    date: '05 Out, 2024',
    imageUrl: 'https://images.unsplash.com/photo-1542358899-656c1d09d744?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
    category: 'Artigo',
    visibility: 'PUBLIC'
  }
];

export const INITIAL_COMMUNITIES: Community[] = [
  {
    id: 'c1',
    name: 'Jovens da Graça',
    description: 'Comunidade voltada para jovens que buscam avivamento.',
    image: 'https://picsum.photos/300/300?random=1',
    members: ['u1', 'u2', 'u3', 'u4'],
    admins: ['u2'],
    isPrivate: false,
    pendingRequests: []
  },
  {
    id: 'c2',
    name: 'Mulheres de Oração',
    description: 'Grupo de intercessão e apoio mútuo.',
    image: 'https://picsum.photos/300/300?random=2',
    members: ['u3', 'u5'],
    admins: ['u3'],
    isPrivate: true,
    pendingRequests: []
  },
  {
    id: 'c3',
    name: 'Músicos do Reino',
    description: 'Para quem toca, canta ou ama música cristã.',
    image: 'https://picsum.photos/300/300?random=3',
    members: ['u5'],
    admins: ['u5'],
    isPrivate: false,
    pendingRequests: []
  }
];

// Helper to generate many posts for pagination testing
const generateMockPosts = (count: number): Post[] => {
  const posts: Post[] = [];
  const authors: User[] = [
    { 
      id: 'u2', name: 'Pastor João', avatar: 'https://picsum.photos/101/101', email: 'p@test.com', isAdmin: false,
      followers: ['u1'], following: ['u1'], communities: ['c1'], savedPosts: [], bibleData: { favorites: [], notes: {}, readChapters: [] },
      privacy: { posts: 'PUBLIC', favorites: 'PUBLIC', notes: 'PUBLIC', history: 'PUBLIC' }
    },
    { 
      id: 'u3', name: 'Maria Silva', avatar: 'https://picsum.photos/102/102', email: 'm@test.com', isAdmin: false,
      followers: [], following: [], communities: ['c1', 'c2'], savedPosts: [], bibleData: { favorites: [], notes: {}, readChapters: [] },
      privacy: { posts: 'FRIENDS', favorites: 'FRIENDS', notes: 'PRIVATE', history: 'PRIVATE' }
    },
    { 
      id: 'u4', name: 'Jovens com Propósito', avatar: 'https://picsum.photos/103/103', email: 'j@test.com', isAdmin: false,
      followers: [], following: [], communities: ['c1'], savedPosts: [], bibleData: { favorites: [], notes: {}, readChapters: [] },
      privacy: { posts: 'PUBLIC', favorites: 'PRIVATE', notes: 'PRIVATE', history: 'PRIVATE' }
    },
    { 
      id: 'u5', name: 'Lucas Music', avatar: 'https://picsum.photos/104/104', email: 'l@test.com', isAdmin: false,
      followers: [], following: [], communities: ['c3'], savedPosts: [], bibleData: { favorites: [], notes: {}, readChapters: [] },
      privacy: { posts: 'PUBLIC', favorites: 'PUBLIC', notes: 'PRIVATE', history: 'PRIVATE' }
    }
  ];

  for (let i = 0; i < count; i++) {
    const author = authors[i % authors.length];
    const hasImage = Math.random() > 0.7;
    
    posts.push({
      id: `p${i}`,
      author: author,
      content: i === 0 
        ? 'Grande culto de avivamento hoje à noite! Não percam.' 
        : i === 1 
        ? 'Deus é bom o tempo todo! 🙏 #gratidão'
        : `Reflexão do dia número ${i + 1}: A fé move montanhas e transforma corações. Vamos adorar!`,
      likes: Math.floor(Math.random() * 500),
      comments: Math.floor(Math.random() * 5),
      commentsList: [
        { id: `c_${i}_1`, author: authors[(i+1)%4], text: "Glória a Deus!", timestamp: "5min" }
      ],
      timestamp: `${Math.floor(Math.random() * 23) + 1}h atrás`,
      mediaType: hasImage ? 'image' : undefined,
      mediaUrl: hasImage ? `https://picsum.photos/600/400?random=${i}` : undefined,
      communityId: i % 5 === 0 ? 'c1' : undefined // Assign some posts to community 1
    });
  }
  return posts;
};

export const INITIAL_POSTS: Post[] = generateMockPosts(60); 

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod1',
    seller: { 
      id: 'u4', name: 'Livraria Gospel', email: 'store@gospel.com', isAdmin: false, avatar: 'https://picsum.photos/103/103',
      followers: [], following: [], communities: [], savedPosts: [], bibleData: { favorites: [], notes: {}, readChapters: [] }, privacy: { posts: 'PUBLIC', favorites: 'PUBLIC', notes: 'PUBLIC', history: 'PUBLIC' }
    },
    title: 'Bíblia de Estudo',
    price: 150.00,
    image: 'https://picsum.photos/200/200',
    category: 'Livros'
  },
  {
    id: 'prod2',
    seller: { 
      id: 'u5', name: 'Artesanato da Fé', email: 'artes@faith.com', isAdmin: false, avatar: 'https://picsum.photos/104/104',
      followers: [], following: [], communities: [], savedPosts: [], bibleData: { favorites: [], notes: {}, readChapters: [] }, privacy: { posts: 'PUBLIC', favorites: 'PUBLIC', notes: 'PUBLIC', history: 'PUBLIC' }
    },
    title: 'Camiseta Jesus Saves',
    price: 45.90,
    image: 'https://picsum.photos/201/201',
    category: 'Roupas'
  }
];

export const INITIAL_PRAYERS: PrayerRequest[] = [
  {
    id: 'pray1',
    authorName: 'Carlos Oliveira',
    content: 'Peço oração pela saúde da minha mãe que fará uma cirurgia amanhã.',
    prayingCount: 15,
    isAnswered: false,
    timestamp: '1h atrás'
  },
  {
    id: 'pray2',
    authorName: 'Ana Souza',
    content: 'Orar por uma porta de emprego.',
    prayingCount: 32,
    isAnswered: true,
    timestamp: '1 dia atrás'
  }
];

export const GENESIS_SAMPLE = {
  version: "NVI",
  books: [
    {
      name: "Gênesis",
      chapters: [
        {
          number: 1,
          verses: [
            { number: 1, text: "No princípio Deus criou os céus e a terra." },
            { number: 2, text: "Era a terra sem forma e vazia; trevas cobriam a face do abismo, e o Espírito de Deus se movia sobre a face das águas." },
            { number: 3, text: "Disse Deus: 'Haja luz', e houve luz." }
          ]
        }
      ]
    }
  ]
};
