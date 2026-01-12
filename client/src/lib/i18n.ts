export type Language = 'en' | 'pt';

export const translations = {
  en: {
    nav: {
      home: 'Home',
      work: 'Work',
      about: 'About',
      contact: 'Contact',
      hireMe: 'Hire Me',
    },
    hero: {
      frontend: 'Frontend',
      developer: 'Developer',
      subtitle: 'Creating immersive web experiences',
    },
    marquee: {
      text: 'Creative Development • WebGL • React • TypeScript •',
    },
    work: {
      subtitle: 'Selected Works',
      title: 'Featured Projects',
      loading: 'Loading projects...',
    },
    about: {
      subtitle: 'Who I Am',
      title: 'About Me',
      greeting: 'Hello!',
      description1: "I'm a passionate Frontend Developer who bridges the gap between design and engineering. I specialize in building highly performant, accessible, and beautiful web applications.",
      description2: "My approach combines clean code practices with creative visual implementation. Whether it's a complex dashboard or an immersive marketing site, I obsess over the details that make an experience feel \"premium\".",
      techStack: 'Tech Stack',
      services: 'Services',
      frontendArchitecture: 'Frontend Architecture',
      uiImplementation: 'UI/UX Implementation',
      performanceTuning: 'Performance Tuning',
      creativeCoding: 'Creative Coding',
    },
    contact: {
      subtitle: 'Get in Touch',
      title: "Let's Talk",
      description: 'Have a project in mind? Looking for a developer who cares about the details? Let\'s create something extraordinary together.',
      name: 'Name',
      email: 'Email',
      message: 'Message',
      namePlaceholder: 'John Doe',
      emailPlaceholder: 'john@example.com',
      messagePlaceholder: 'Tell me about your project...',
      sending: 'Sending...',
      sendMessage: 'Send Message',
    },
    footer: {
      copyright: 'Developer 2.0. All rights reserved.',
      built: 'Built with React, Three.js & GSAP.',
    },
    toast: {
      messageSent: 'Message sent!',
      messageSentDescription: "Thanks for reaching out. I'll get back to you soon.",
      error: 'Error',
      failedToSend: 'Failed to send message',
    },
  },
  pt: {
    nav: {
      home: 'Início',
      work: 'Trabalhos',
      about: 'Sobre',
      contact: 'Contato',
      hireMe: 'Contrate-me',
    },
    hero: {
      frontend: 'Frontend',
      developer: 'Developer',
      subtitle: 'Criando experiências web imersivas',
    },
    marquee: {
      text: 'Desenvolvimento Criativo • WebGL • React • TypeScript •',
    },
    work: {
      subtitle: 'Trabalhos Selecionados',
      title: 'Projetos em Destaque',
      loading: 'Carregando projetos...',
    },
    about: {
      subtitle: 'Quem Sou',
      title: 'Sobre Mim',
      greeting: 'Olá!',
      description1: 'Sou um Desenvolvedor Frontend apaixonado que conecta design e engenharia. Especializo-me em criar aplicações web altamente performáticas, acessíveis e bonitas.',
      description2: 'Minha abordagem combina práticas de código limpo com implementação visual criativa. Seja um dashboard complexo ou um site de marketing imersivo, me preocupo com os detalhes que fazem uma experiência parecer "premium".',
      techStack: 'Stack Tecnológico',
      services: 'Serviços',
      frontendArchitecture: 'Arquitetura Frontend',
      uiImplementation: 'Implementação UI/UX',
      performanceTuning: 'Otimização de Performance',
      creativeCoding: 'Programação Criativa',
    },
    contact: {
      subtitle: 'Entre em Contato',
      title: 'Vamos Conversar',
      description: 'Tem um projeto em mente? Procurando um desenvolvedor que se importa com os detalhes? Vamos criar algo extraordinário juntos.',
      name: 'Nome',
      email: 'E-mail',
      message: 'Mensagem',
      namePlaceholder: 'João Silva',
      emailPlaceholder: 'joao@exemplo.com',
      messagePlaceholder: 'Conte-me sobre seu projeto...',
      sending: 'Enviando...',
      sendMessage: 'Enviar Mensagem',
    },
    footer: {
      copyright: 'Developer 2.0. Todos os direitos reservados.',
      built: 'Construído com React, Three.js & GSAP.',
    },
    toast: {
      messageSent: 'Mensagem enviada!',
      messageSentDescription: 'Obrigado por entrar em contato. Responderei em breve.',
      error: 'Erro',
      failedToSend: 'Falha ao enviar mensagem',
    },
  },
} as const;

export type TranslationKey = keyof typeof translations.en;

