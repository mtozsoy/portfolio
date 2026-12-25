export const languages = { tr: 'Türkçe', en: 'English' } as const;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'tr';

export const site = {
  name: 'Emrullah Mete Özsoy',
  short: 'Mete Özsoy',
  email: 'emrullahmeteozsoy9@gmail.com',
  github: 'https://github.com/mtozsoy',
  linkedin: 'https://www.linkedin.com/in/meteozsoy',
};

export function getLangFromUrl(url: URL): Lang {
  const [, first] = url.pathname.split('/');
  return first === 'en' ? 'en' : 'tr';
}

/** Path for `lang`, given a path written without language prefix ("/projects"). */
export function localePath(lang: Lang, path = '/'): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return lang === defaultLang ? clean : `/en${clean === '/' ? '/' : clean}`;
}

/** Same page in the other language. */
export function switchLangPath(url: URL, to: Lang): string {
  const stripped = url.pathname.replace(/^\/en(?=\/|$)/, '') || '/';
  return localePath(to, stripped);
}

export const ui = {
  tr: {
    'meta.description':
      'Emrullah Mete Özsoy: backend, LLM entegrasyonları ve makine öğrenmesi üzerine çalışan bilgisayar mühendisliği öğrencisi.',
    'nav.about': 'Hakkımda',
    'nav.projects': 'Projeler',
    'nav.experience': 'Deneyim',
    'nav.blog': 'Blog',
    'nav.contact': 'İletişim',
    'nav.skip': 'İçeriğe geç',
    'theme.toggle': 'Temayı değiştir',
    'nav.menu': 'Menü',
    'hero.kicker': 'Emrullah Mete Özsoy, bilgisayar mühendisliği öğrencisi',
    'hero.title': 'Dil modellerini gerçek sistemlere bağlıyorum.',
    'hero.body':
      'Backend servisleri, RAG hatları ve küçük ML modelleri yazıyorum. Fırat Üniversitesi, Aydın.',
    'hero.badge': 'Staj fırsatlarına açığım',
    'hero.cta.projects': 'Projelere bak',
    'hero.cta.cv': 'CV indir',
    'about.title': 'Hakkımda',
    'about.p1':
      "Fırat Üniversitesi Bilgisayar Mühendisliği öğrencisiyim. 2026 baharında Erasmus+ ile Riga'da okudum, yazın BudunAI'da staj yaptım. Şu an TEKNOFEST 2027 için TULPAR takımında yer kontrol istasyonu yazılımını yürütüyorum.",
    'about.p3':
      'Projelerimi yapay zekâ kodlama desteğiyle geliştirdim ve her birinin nasıl çalıştığını anlatabilirim. Şimdi kodu kendim yeniden yazıyorum; GamesUG ile başladım.',
    'about.photoAlt': 'Emrullah Mete Özsoy, siyah beyaz portre',
    'skills.title': 'Kullandıklarım',
    'skills.ai': 'Yapay zekâ',
    'skills.backend': 'Backend',
    'skills.lang': 'Diller',
    'skills.apps': 'Arayüz',
    'skills.learning': 'Öğreniyorum',
    'projects.title': 'Seçili projeler',
    'projects.lead': 'Her projede gerçekte ne kadar ilerlediği yazıyor.',
    'projects.all': 'Tüm projeler',
    'projects.source': "GitHub'da kaynak kod",
    'projects.demo': 'Canlı demo',
    'projects.ask': 'Bu proje hakkında yaz',
    'projects.back': 'Tüm projeler',
    'projects.highlights': 'Öne çıkanlar',
    'projects.links': 'Bağlantılar',
    'projects.next': 'Sonraki proje',
    'projects.fact.status': 'Durum',
    'projects.fact.role': 'Rolüm',
    'projects.fact.category': 'Kategori',
    'projects.fact.stack': 'Teknolojiler',
    'projects.page.title': 'Projeler',
    'projects.page.lead': 'Kişisel, ders ve takım projeleri. Kategoriye göre süz.',
    'projects.filter.all': 'Hepsi',
    'filter.count': '{n} sonuç gösteriliyor',
    'projects.filter.label': 'Kategoriye göre filtrele',
    'projects.personal': 'Kişisel projeler',
    'projects.team': 'Takım projeleri',
    'projects.empty': 'Bu kategoride proje yok. Başka bir kategori seç.',
    'exp.title': 'Deneyim',
    'blog.title': 'Blog',
    'blog.lead': 'Öğrendiklerim ve yaptıklarım üzerine notlar.',
    'blog.recent': 'Son yazılar',
    'blog.all': 'Tüm yazılar',
    'blog.empty': 'Henüz yazı yok.',
    'blog.readingTime': 'dk okuma',
    'blog.otherLang': 'İngilizce',
    'blog.back': 'Bloga dön',
    'blog.filter.all': 'Hepsi',
    'blog.rss': 'RSS',
    'contact.title': 'İletişim',
    'contact.body': 'Bir proje, staj ya da soru için yaz.',
    'contact.email': 'E-posta gönder',
    'contact.cv': 'CV (PDF)',
    'footer.built': 'Astro ve Three.js ile yapıldı.',
    '404.title': 'Sayfa bulunamadı',
    '404.body': 'Bu adreste bir sayfa yok. Ana sayfadan devam edebilirsin.',
    '404.home': 'Ana sayfaya dön',
  },
  en: {
    'meta.description':
      'Emrullah Mete Özsoy: computer engineering student working on backend, LLM integrations and machine learning.',
    'nav.about': 'About',
    'nav.projects': 'Projects',
    'nav.experience': 'Experience',
    'nav.blog': 'Blog',
    'nav.contact': 'Contact',
    'nav.skip': 'Skip to content',
    'theme.toggle': 'Toggle theme',
    'nav.menu': 'Menu',
    'hero.kicker': 'Emrullah Mete Özsoy, computer engineering student',
    'hero.title': 'I wire language models into real systems.',
    'hero.body':
      'I write backend services, RAG pipelines and small ML models. Fırat University, Aydın.',
    'hero.badge': 'Open to internships',
    'hero.cta.projects': 'See projects',
    'hero.cta.cv': 'Download CV',
    'about.title': 'About',
    'about.p1':
      'I study Computer Engineering at Fırat University. In spring 2026 I spent an Erasmus+ semester in Riga, then interned at BudunAI over the summer. Right now I lead the ground control station software for team TULPAR at TEKNOFEST 2027.',
    'about.p3':
      'I built my projects with AI coding assistance and can explain how each one works. I am now rewriting the code myself, starting with GamesUG.',
    'about.photoAlt': 'Emrullah Mete Özsoy, black and white portrait',
    'skills.title': 'What I use',
    'skills.ai': 'AI',
    'skills.backend': 'Backend',
    'skills.lang': 'Languages',
    'skills.apps': 'Interfaces',
    'skills.learning': 'Learning',
    'projects.title': 'Selected projects',
    'projects.lead': 'Each project says how far it has actually got.',
    'projects.all': 'All projects',
    'projects.source': 'Source code on GitHub',
    'projects.demo': 'Live demo',
    'projects.ask': 'Ask me about this project',
    'projects.back': 'All projects',
    'projects.highlights': 'Highlights',
    'projects.links': 'Links',
    'projects.next': 'Next project',
    'projects.fact.status': 'Status',
    'projects.fact.role': 'My role',
    'projects.fact.category': 'Category',
    'projects.fact.stack': 'Technologies',
    'projects.page.title': 'Projects',
    'projects.page.lead': 'Personal, course and team projects. Filter them by category.',
    'projects.filter.all': 'All',
    'filter.count': '{n} results shown',
    'projects.filter.label': 'Filter by category',
    'projects.personal': 'Personal projects',
    'projects.team': 'Team projects',
    'projects.empty': 'No projects in this category. Pick another one.',
    'exp.title': 'Experience',
    'blog.title': 'Blog',
    'blog.lead': 'Notes on what I learn and build.',
    'blog.recent': 'Recent posts',
    'blog.all': 'All posts',
    'blog.empty': 'No posts yet.',
    'blog.readingTime': 'min read',
    'blog.otherLang': 'Turkish',
    'blog.back': 'Back to blog',
    'blog.filter.all': 'All',
    'blog.rss': 'RSS',
    'contact.title': 'Contact',
    'contact.body': 'Write to me about a project, an internship or a question.',
    'contact.email': 'Send an email',
    'contact.cv': 'CV (PDF)',
    'footer.built': 'Built with Astro and Three.js.',
    '404.title': 'Page not found',
    '404.body': 'There is no page at this address. Carry on from the home page.',
    '404.home': 'Back to home',
  },
} as const;

export type UIKey = keyof (typeof ui)['tr'];

export function useTranslations(lang: Lang) {
  return (key: UIKey) => ui[lang][key] ?? ui[defaultLang][key];
}

export const cvHref: Record<Lang, string> = {
  tr: '/cv/Emrullah_Mete_Ozsoy_CV_TR.pdf',
  en: '/cv/Emrullah_Mete_Ozsoy_CV_EN.pdf',
};
