export const siteConfig = {
  title: { en: "n0b0dy's Journal", vi: 'Nhật ký của n0b0dy' },
  description: {
    en: 'Notes on cyber research, everyday life, and money.',
    vi: 'Ghi chép về nghiên cứu an ninh mạng, cuộc sống và tài chính.',
  },
  author: 'n0b0dy',
  homeCategoryId: 'me',
  nav: [
    { id: 'me', label: { en: 'About me', vi: 'Về tôi' }, tags: ['me'] },
    { id: 'cybersecurity', label: { en: 'CyberSecurity', vi: 'An ninh mạng' }, tags: ['cyber', 'security'] },
    { id: 'finance', label: { en: 'Finance', vi: 'Tài chính' }, tags: ['money', 'finance'] },

    { id: 'daily-life', label: { en: 'Daily Life', vi: 'Đời sống' }, tags: ['life'] },
    { id: 'learning', label: { en: 'Learning', vi: 'Học tập' }, tags: ['learning'] },
    { id: 'test', label: { en: 'Test', vi: 'Thử nghiệm' }, tags: ['test'], hidden: true },
  ],
  comments: {
    enabled: true,
    repo: 'sangvo1991/blog',
    repoId: 'R_kgDOWGn8ig',
    category: 'General',
    categoryId: 'DIC_kwDOWGn8is4DMpFS',
  },
};
