// Nội dung vẽ trong ảnh SVG. Sửa ở đây rồi chạy: npm run build
export const name = 'Hoàng Đình Hoàn';

// Các dòng lần lượt được "gõ" dưới tên. Dòng đầu cũng là dòng hiện khi tắt chuyển động.
export const typed = ['full-stack developer', 'NestJS, React, PostgreSQL', 'building FlowAlloy'];

// Biểu tượng: tên trong simple-icons (react, nextdotjs...), để trống nếu không có logo.
export const socials = [
  ['linkedin', 'LinkedIn'],
  ['facebook', 'Facebook'],
  ['instagram', 'Instagram'],
  ['gmail', 'Email'],
  ['globe', 'Portfolio'],
];

export const tech = [
  ['Languages', [['typescript', 'TypeScript'], ['javascript', 'JavaScript'], ['', 'C#'], ['php', 'PHP'], ['html5', 'HTML5'], ['css', 'CSS']]],
  ['Frontend', [['react', 'React'], ['nextdotjs', 'Next.js'], ['angular', 'Angular'], ['vuedotjs', 'Vue'], ['tailwindcss', 'Tailwind CSS'], ['shadcnui', 'shadcn/ui'], ['reactquery', 'TanStack Query'], ['vite', 'Vite']]],
  ['Backend', [['nestjs', 'NestJS'], ['dotnet', '.NET'], ['nodedotjs', 'Node.js'], ['socketdotio', 'Socket.io'], ['swagger', 'Swagger']]],
  ['Mobile', [['react', 'React Native'], ['expo', 'Expo']]],
  ['Data', [['postgresql', 'PostgreSQL'], ['mysql', 'MySQL'], ['redis', 'Redis'], ['supabase', 'Supabase'], ['typeorm', 'TypeORM'], ['', 'EF Core']]],
  ['Tools', [['git', 'Git'], ['github', 'GitHub'], ['docker', 'Docker'], ['githubactions', 'GitHub Actions'], ['postman', 'Postman'], ['figma', 'Figma'], ['cursor', 'Cursor'], ['claude', 'Claude']]],
];

// Mới nhất ở trên. `lane` là cột trong biểu đồ (0 = nhánh chính).
// `from`: nhánh tách ra từ nhánh chính tại mốc này. `merge`: nhánh số mấy nhập lại vào nhánh chính tại mốc này.
export const career = [
  { lane: 3, date: 'now', text: 'Building FlowAlloy', tag: 'own projects' },
  { lane: 0, date: '10.2026', text: 'Graduated from Saigon University', tag: 'school' },
  { lane: 0, date: '10.2026', text: 'Finished a year and a half at APETECH', tag: 'work', merge: 2 },
  { lane: 0, date: '09.2026', text: 'Left the faculty student board', tag: 'faculty', merge: 1 },
  { lane: 3, date: '03.2026', text: 'Started WIO', tag: 'own projects' },
  { lane: 3, date: '01.2026', text: 'Started SmartHRM', tag: 'own projects', from: true },
  { lane: 2, date: '05.2025', text: 'Joined APETECH Solutions', tag: 'work', from: true },
  { lane: 1, date: '09.2023', text: 'Joined the faculty student board', tag: 'faculty', from: true },
  { lane: 0, date: '09.2022', text: 'Started Software Engineering', tag: 'school' },
];
