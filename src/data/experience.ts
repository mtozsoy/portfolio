import type { Lang } from '../i18n/ui';

type L<T> = Record<Lang, T>;

export interface ExperienceItem {
  org: string;
  place: L<string>;
  role: L<string>;
  period: L<string>;
  points: L<string[]>;
}

/** Newest first. */
export const experience: ExperienceItem[] = [
  {
    org: 'TULPAR SİHA',
    place: { tr: 'TEKNOFEST 2027', en: 'TEKNOFEST 2027' },
    role: { tr: 'Kurucu üye, yer kontrol istasyonu yazılım sorumlusu', en: 'Co-founder, ground control station software lead' },
    period: { tr: 'Mayıs 2026 – devam ediyor', en: 'May 2026 – present' },
    points: {
      tr: [
        'Takımı 3 kişiyle kurduk; şimdi 10 kişiyiz.',
        'İHA ile istasyon arasında ROS 2 Jazzy haberleşmesi ve telemetri işleme üzerinde çalışıyorum.',
      ],
      en: [
        'Co-founded the team with 3 members; it has grown to 10.',
        'Working on ROS 2 Jazzy for UAV–station communication and on telemetry processing.',
      ],
    },
  },
  {
    org: 'BudunAI',
    place: { tr: 'ADÜ Teknokent, Aydın', en: 'ADÜ Technopark, Aydın' },
    role: { tr: 'Yazılım stajyeri', en: 'Software intern' },
    period: { tr: 'Haziran – Ağustos 2026', en: 'Jun – Aug 2026' },
    points: {
      tr: [
        'Bölümümün sınav yönetim sistemi için ilişkisel veritabanını tasarlayıp MS SQL ile kurdum.',
        'Şirketin ERP/CRM platformu budunbmp\'yi kullanıcı gözüyle test ettim, ön yüz–backend uyumsuzluklarını raporladım.',
        'Türkiye pazarındaki 20\'den fazla ERP/CRM platformunun modüllerini kapsayan rakip analizi hazırladım.',
      ],
      en: [
        "Designed the relational database for my department's exam management system and built it in MS SQL.",
        "Tested budunbmp, the company's ERP/CRM platform, from a user's view and reported front end–backend issues.",
        'Wrote a competitor analysis covering the modules of 20+ ERP/CRM platforms in the Turkish market.',
      ],
    },
  },
  {
    org: 'Riga Technical University',
    place: { tr: 'Riga, Letonya', en: 'Riga, Latvia' },
    role: { tr: 'Erasmus+ değişim öğrencisi, Bilgisayar Sistemleri', en: 'Erasmus+ exchange student, Computer Systems' },
    period: { tr: 'Şubat – Haziran 2026', en: 'Feb – Jun 2026' },
    points: {
      tr: ['Uluslararası takımlarla İngilizce 2 proje tamamladım; biri Fundamentals of AI dersi içindi.'],
      en: ['Completed 2 team projects in English with international teammates, one for Fundamentals of AI.'],
    },
  },
  {
    org: 'Fırat Üniversitesi',
    place: { tr: 'Elazığ', en: 'Elazığ, Türkiye' },
    role: { tr: 'Bilgisayar Mühendisliği (Lisans)', en: 'B.Sc. Computer Engineering' },
    period: { tr: 'Ekim 2023 – Haziran 2028 (beklenen)', en: 'Oct 2023 – Jun 2028 (expected)' },
    points: {
      tr: ['Algoritma ve programlama dersi örneklerini sınıf arkadaşlarım için GitHub\'da paylaştım.'],
      en: ['Shared the algorithms and programming course examples on GitHub for classmates.'],
    },
  },
];

export type SkillKey = 'ai' | 'backend' | 'lang' | 'apps' | 'learning';

export const skills: { key: SkillKey; items: string[] }[] = [
  { key: 'ai', items: ['LLM API (Groq, GitHub Models)', 'Ollama', 'RAG: FAISS, Sentence-Transformers', 'scikit-learn', 'pandas', 'YOLOv8', 'OpenCV'] },
  { key: 'backend', items: ['FastAPI', 'Flask', 'SQLAlchemy', 'MS SQL Server', 'PostgreSQL'] },
  { key: 'lang', items: ['Python', 'Java', 'SQL', 'TypeScript'] },
  { key: 'apps', items: ['React', 'Next.js', 'Streamlit', 'PyQt6', 'Flutter'] },
  { key: 'learning', items: ['ROS 2', 'C#', 'STM32 (C)'] },
];
