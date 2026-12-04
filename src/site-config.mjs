export const siteConfig = {
  title: { en: "Sang's Journal", vi: 'Nhật ký của Sang' },
  description: {
    en: 'Notes on cyber research, everyday life, and money.',
    vi: 'Ghi chép về nghiên cứu an ninh mạng, cuộc sống và tài chính.',
  },
  author: 'Sang Vo',
  nav: [
    { id: 'me', label: { en: 'About me', vi: 'Về tôi' }, tags: ['me'] },
    { id: 'cybersecurity', label: { en: 'CyberSecurity', vi: 'An ninh mạng' }, tags: ['cyber', 'security'] },
    { id: 'daily-life', label: { en: 'Daily Life', vi: 'Đời sống' }, tags: ['life'] },
    { id: 'finance', label: { en: 'Finance', vi: 'Tài chính' }, tags: ['money', 'finance'] },
  ],
  // Enable this after the Giscus GitHub app is installed for this repository.
  comments: {
    enabled: false,
    repo: 'sangvo1991/blog',
    repoId: 'R_kgDOWGn8ig',
    category: 'General',
    categoryId: 'DIC_kwDOWGn8is4DMpFS',
  },
};
