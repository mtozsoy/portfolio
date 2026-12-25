import type { ImageMetadata } from 'astro';
import crmShot from '../assets/projects/crm-dashboard.png';
import examShot from '../assets/projects/exam-scheduling-system.png';
import gamesShot from '../assets/projects/gamesug.png';
import type { Lang } from '../i18n/ui';

export type Status = 'completed' | 'in-progress' | 'prototype' | 'early';
export type Category =
  | 'llm'
  | 'ml'
  | 'backend'
  | 'fullstack'
  | 'frontend'
  | 'desktop'
  | 'mobile'
  | 'security'
  | 'robotics'
  | 'algorithms';

type L<T> = Record<Lang, T>;

export interface Project {
  slug: string;
  name: string;
  kind: 'personal' | 'team';
  featured?: boolean;
  status: Status;
  categories: Category[];
  stack: string[];
  repo?: string;
  /** Live version, if there is one. */
  demo?: string;
  /** Screenshot of the running app, with sample data only. */
  image?: { src: ImageMetadata; alt: L<string> };
  role?: L<string>;
  summary: L<string>;
  points: L<string[]>;
}

export const categoryLabels: L<Record<Category, string>> = {
  tr: {
    llm: 'LLM ve RAG',
    ml: 'Makine öğrenmesi',
    backend: 'Backend',
    fullstack: 'Full-stack',
    frontend: 'Ön yüz',
    desktop: 'Masaüstü',
    mobile: 'Mobil',
    security: 'Güvenlik',
    robotics: 'Robotik',
    algorithms: 'Algoritmalar',
  },
  en: {
    llm: 'LLM & RAG',
    ml: 'Machine learning',
    backend: 'Backend',
    fullstack: 'Full-stack',
    frontend: 'Front end',
    desktop: 'Desktop',
    mobile: 'Mobile',
    security: 'Security',
    robotics: 'Robotics',
    algorithms: 'Algorithms',
  },
};

export const statusLabels: L<Record<Status, string>> = {
  tr: { completed: 'Tamamlandı', 'in-progress': 'Devam ediyor', prototype: 'Prototip', early: 'Erken aşama' },
  en: { completed: 'Completed', 'in-progress': 'In progress', prototype: 'Prototype', early: 'Early stage' },
};

export const projects: Project[] = [
  {
    slug: 'exam-scheduling-system',
    name: 'Exam Scheduling System',
    kind: 'personal',
    featured: true,
    status: 'in-progress',
    categories: ['backend', 'fullstack'],
    stack: ['FastAPI', 'SQLAlchemy', 'SQL Server', 'React', 'TypeScript'],
    repo: 'https://github.com/mtozsoy/exam-scheduling-system',
    image: {
      src: examShot,
      alt: {
        tr: 'Sınav planlama sihirbazı: ders ve sınav türü seçimi, sistem kontrolleri ve ilk sınav önerisi',
        en: 'Exam planning wizard: course and exam type fields, system checks and the first suggested slot (interface in Turkish)',
      },
    },
    summary: {
      tr: 'Üniversite sınavlarını salon, öğrenci ve gözetmen çakışması olmadan planlayan web uygulaması.',
      en: 'Web app that plans university exams without room, student or invigilator clashes.',
    },
    points: {
      tr: [
        'SQL Server üzerinde FastAPI ve SQLAlchemy ile yazılmış backend, 13 veri modeli.',
        'Yaklaşık 460 satırlık planlama servisi sınav zamanı önerir; testler çakışmaları, yarış durumlarını ve gözetmen iş yükünü kapsar.',
        'Adım adım sihirbaz ve öneri kartları olan React + TypeScript arayüzü.',
        'Stajımda kendi bölümüm için tasarladığım veritabanından büyüdü.',
      ],
      en: [
        'FastAPI and SQLAlchemy backend on SQL Server with 13 data models.',
        'A scheduling service of about 460 lines proposes exam slots; tests cover conflicts, race conditions and invigilator workload.',
        'React + TypeScript client with a step-by-step wizard and proposal cards.',
        'Grew out of the database I designed for my own department during my internship.',
      ],
    },
  },
  {
    slug: 'gamesug',
    name: 'GamesUG',
    kind: 'personal',
    featured: true,
    status: 'completed',
    categories: ['llm', 'ml'],
    stack: ['Python', 'Streamlit', 'scikit-learn', 'pandas', 'Groq API'],
    repo: 'https://github.com/mtozsoy/GamesUG',
    image: {
      src: gamesShot,
      alt: {
        tr: 'GamesUG: yazılan oyun zevki, çıkarılan etiketler ve önerilen oyunlar',
        en: 'GamesUG: a typed description of taste, the extracted tags and the suggested games (interface in Turkish)',
      },
    },
    summary: {
      tr: 'Sevdiğin oyunları günlük dille anlat, Steam önerileri al.',
      en: 'Describe the games you like in plain language and get Steam recommendations.',
    },
    points: {
      tr: [
        'Groq API (GPT-OSS 20B) serbest metni standart Steam etiketlerine çevirir.',
        'Hibrit skor: TF-IDF kosinüs benzerliği, olumlu inceleme sayısıyla çarpılır.',
        'Filtre balonuna girmemek için en iyi 30 oyundan rastgele 5 tanesi seçilir.',
      ],
      en: [
        'Groq API (GPT-OSS 20B) turns free text into standard Steam tags.',
        'Hybrid score: TF-IDF cosine similarity multiplied by positive review count.',
        'A serendipity step picks 5 random games from the top 30 to avoid a filter bubble.',
      ],
    },
  },
  {
    slug: 'pdf-regulation-chatbot',
    name: 'PDF Regulation Chatbot',
    kind: 'personal',
    featured: true,
    status: 'completed',
    categories: ['llm', 'backend'],
    stack: ['Python', 'Flask', 'Ollama', 'Mistral', 'FAISS'],
    repo: 'https://github.com/mtozsoy/pdf-yonetmelik-chatbot',
    summary: {
      tr: 'Öğrenci sorularını yönetmelik PDF\'lerinden yanıtlayan RAG sohbet botu.',
      en: 'RAG chatbot that answers student questions from regulation PDFs.',
    },
    points: {
      tr: [
        'Metni parçalara böler, en ilgili parçaları FAISS ile bulur ve yerel Mistral modeline bağlam olarak verir.',
        'Ollama ile tamamen yerelde çalışır; veri dışarı çıkmaz.',
        'Flask web arayüzü; PDF ayrıştırma ve gömme kodu ayrı modüllerde.',
      ],
      en: [
        'Splits text into chunks, retrieves the most relevant ones with FAISS and passes them to a local Mistral model.',
        'Runs fully local through Ollama; no data leaves the machine.',
        'Flask web interface; PDF parsing and embedding code live in separate modules.',
      ],
    },
  },
  {
    slug: 'crm-dashboard',
    name: 'CRM Dashboard',
    kind: 'personal',
    featured: true,
    status: 'completed',
    categories: ['fullstack', 'llm'],
    stack: ['Next.js 16', 'React 19', 'PostgreSQL', 'Better Auth', 'Vercel AI SDK'],
    repo: 'https://github.com/mtozsoy/A_CRM_Dashboard',
    demo: 'https://a-crm-dashboard.vercel.app',
    image: {
      src: crmShot,
      alt: {
        tr: 'CRM ana sayfası: satış, müşteri, görev ve destek özetleri ile iki grafik',
        en: 'CRM home page: sales, customer, task and support totals with two charts (interface in Turkish)',
      },
    },
    summary: {
      tr: 'Müşteri, satış, görev, destek ve finans yönetimini tek panelde toplayan CRM.',
      en: 'Customer, sales, task, support and finance management in one dashboard.',
    },
    points: {
      tr: [
        '360° müşteri paneli, satış hattı, destek biletleri ve TRY / USD / EUR toplamlı kasa hesapları.',
        'Yeni kullanıcılara sistemi anlatan, Vercel AI SDK ile çalışan yerleşik asistan.',
        'Better Auth ile Google ve e-posta girişi.',
      ],
      en: [
        'Customer 360° panel, sales pipeline, support tickets and cash accounts with TRY / USD / EUR totals.',
        'Built-in assistant on the Vercel AI SDK that explains the system to new users.',
        'Google and email sign-in with Better Auth.',
      ],
    },
  },
  {
    slug: 'ai-gym-assistant',
    name: 'AI Gym Assistant',
    kind: 'personal',
    status: 'in-progress',
    categories: ['ml', 'mobile', 'backend'],
    stack: ['Flutter', 'FastAPI', 'YOLOv8', 'Python'],
    repo: 'https://github.com/mtozsoy/ai-gym-assistant',
    summary: {
      tr: 'Spor salonu makinelerini fotoğraftan tanıyan mobil uygulama.',
      en: 'Mobile app that recognizes gym machines from a photo.',
    },
    points: {
      tr: [
        'Kendi makine fotoğraflarımla eğitilmiş YOLOv8n modeli (50 epoch, 640 piksel).',
        'Kamera tarama ekranı olan Flutter uygulaması ve FastAPI backend.',
      ],
      en: [
        'YOLOv8n model trained on my own machine photos (50 epochs, 640 px).',
        'Flutter app with a camera scan screen and a FastAPI backend.',
      ],
    },
  },
  {
    slug: 'activity-hider',
    name: 'Activity Hider',
    kind: 'personal',
    status: 'completed',
    categories: ['llm', 'desktop'],
    stack: ['Python', 'PyQt6', 'Win32 API', 'GitHub Models'],
    repo: 'https://github.com/mtozsoy/ActivityHider',
    summary: {
      tr: 'Geçilecek uygulamayı bir LLM\'in seçtiği, Windows için bir "patron tuşu".',
      en: 'A boss key for Windows that uses an LLM to pick what to switch to.',
    },
    points: {
      tr: [
        'Açık pencere başlıklarını okur, GPT-4o-mini\'ye ne yaptığını sorar, F12 ile farklı kategoride bir uygulamaya geçer.',
        'Arka plan iş parçacığı kararı 10 saniyede bir yeniler; geçiş modeli beklemez.',
      ],
      en: [
        'Reads open window titles, asks GPT-4o-mini what you are doing and switches category on F12.',
        'A background thread refreshes the decision every 10 seconds, so the switch never waits for the model.',
      ],
    },
  },
  {
    slug: 'securencryptor-pro',
    name: 'SecurEncryptor PRO',
    kind: 'personal',
    status: 'completed',
    categories: ['security', 'desktop'],
    stack: ['Python', 'PyQt6', 'OpenCV', 'Google Drive API', 'AES-256'],
    repo: 'https://github.com/mtozsoy/SecurEncryptorPRO',
    summary: {
      tr: 'Parola denemelerine karşı aktif savunma yapan masaüstü dosya şifreleme aracı.',
      en: 'Desktop file encryption tool that fights back against password guessing.',
    },
    points: {
      tr: [
        'Her şifrelemede yeni rastgele tuz kullanan AES-256.',
        'Hatalı parolada web kamerasından fotoğraf çeker ve arka planda Google Drive\'a yükler.',
        '15 dakika, 1 saat ve 24 saatlik artan zaman kilitleri; güvenli silme modu.',
      ],
      en: [
        'AES-256 with a fresh random salt for every encryption.',
        'After wrong passwords it captures a webcam photo and uploads it to Google Drive in the background.',
        'Escalating 15 min, 1 h and 24 h time locks, plus a secure-delete mode.',
      ],
    },
  },
  {
    slug: 'insaaterp',
    name: 'InsaatERP',
    kind: 'personal',
    status: 'prototype',
    categories: ['frontend'],
    stack: ['React', 'Vite', 'zustand', 'd3', 'three.js'],
    repo: 'https://github.com/mtozsoy/InsaatERP',
    summary: {
      tr: 'Örnek veriyle çalışan, inşaat sektörü için ERP ön yüz prototipi.',
      en: 'Front-end prototype of a construction ERP, running on sample data.',
    },
    points: {
      tr: ['Bütçe, finans, filo, malzeme, iş güvenliği, onay ve belge sayfaları.'],
      en: ['Pages for budget, finance, fleet, materials, site safety, approvals and documents.'],
    },
  },
  {
    slug: 'yutra',
    name: 'Yutra',
    kind: 'personal',
    status: 'early',
    categories: ['llm'],
    stack: ['Python', 'Ollama', 'setuptools'],
    repo: 'https://github.com/mtozsoy/yutra',
    summary: {
      tr: 'Yerel LLM üzerinde çalışan, Python paketi olarak geliştirdiğim kişisel asistan.',
      en: 'Personal assistant on a local LLM, built as a Python package.',
    },
    points: {
      tr: ['Brain sınıfı, değiştirilebilir LLM istemcisi, konuşma belleği ve ayrı sistem istemi modülü.'],
      en: ['Brain class, swappable LLM client, conversation memory and a separate system-prompt module.'],
    },
  },
  {
    slug: 'tulpar-siha',
    name: 'TULPAR SİHA',
    kind: 'team',
    status: 'in-progress',
    categories: ['robotics'],
    stack: ['ROS 2 Jazzy', 'Telemetry'],
    role: { tr: 'Kurucu üye, yer kontrol istasyonu yazılım sorumlusu', en: 'Co-founder, ground control station software lead' },
    summary: {
      tr: 'TEKNOFEST 2027 Savaşan İHA yarışması için 3 kişiyle kurduğumuz, şimdi 10 kişilik takım.',
      en: 'A team we founded with 3 people for the TEKNOFEST 2027 Fighter UAV competition, now 10 strong.',
    },
    points: {
      tr: ['İstasyonun ana fikri: otonom kararları gerçek zamanlı göstermek ve görevi sonradan tekrar oynatmak.'],
      en: ["The station's main idea: show the autonomy's decisions live and replay a mission afterwards."],
    },
  },
  {
    slug: 'where-to-study',
    name: 'Where To Study',
    kind: 'team',
    status: 'completed',
    categories: ['fullstack'],
    stack: ['Spring Boot 3', 'React 19', 'PostgreSQL', 'Leaflet'],
    repo: 'https://github.com/behzatkarnell/software_project',
    role: { tr: 'Katkı: giriş, kayıt ve profil', en: 'Contributor: login, register and profile' },
    summary: {
      tr: "Riga'daki çalışma kafelerini etkileşimli haritada bulan full-stack uygulama (Erasmus+ projesi).",
      en: 'Full-stack app for finding study cafes in Riga on an interactive map (Erasmus+ project).',
    },
    points: {
      tr: [
        'Benim katkım: giriş, kayıt ve profil bölümleri.',
        'Kafeler Wi-Fi kalitesi, priz ve sessiz alan durumuna göre haritada süzülür.',
        'Kullanıcılar 1-5 yıldız verip yorum yazabilir.',
      ],
      en: [
        'My part: the login, register and profile sections.',
        'Cafes are filtered on the map by Wi-Fi quality, power outlets and quiet zones.',
        'Users can leave a 1-5 star rating and a written review.',
      ],
    },
  },
  {
    slug: 'minimax-alpha-beta',
    name: 'Minimax & Alpha-Beta Game',
    kind: 'team',
    status: 'completed',
    categories: ['algorithms'],
    stack: ['Python'],
    repo: 'https://github.com/titangarg44/Team_3',
    role: { tr: 'Katkı: arayüz ve yapay zekâ hamlesi', en: 'Contributor: interface and AI turn' },
    summary: {
      tr: 'Oyun ağacı, minimax ve alpha-beta budamasıyla çalışan takım oyunu (Fundamentals of AI dersi).',
      en: 'Team-built number game with a game tree, minimax and alpha-beta pruning (Fundamentals of AI).',
    },
    points: {
      tr: [
        'Benim katkım: yapay zekânın hamlesini işleyen akış, hamlenin ekranda gösterimi ve arayüz iyileştirmeleri.',
        'Her turda minimax ya da alpha-beta seçilebilir.',
        'Oyuna insanın mı bilgisayarın mı başlayacağı seçilir.',
      ],
      en: [
        "My part: the flow that handles the AI's move, showing that move on screen and interface improvements.",
        'Minimax or alpha-beta can be chosen every round.',
        'You choose whether the human or the computer starts.',
      ],
    },
  },
];
