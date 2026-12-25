// Chạy trong GitHub Actions: ghi tổng số contribution trong một năm qua thành ảnh SVG cho hai nền.
import { mkdirSync, writeFileSync } from 'node:fs';

const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `bearer ${process.env.GITHUB_TOKEN}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({
    query: 'query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions}}}}',
    variables: { login: process.env.LOGIN },
  }),
});
const json = await res.json();
const total = json.data?.user?.contributionsCollection.contributionCalendar.totalContributions;
if (!Number.isInteger(total)) throw new Error(`Không đọc được số contribution: ${JSON.stringify(json.errors ?? json)}`);

const label = `${total.toLocaleString('en-US')} contributions in the last year`;
mkdirSync('dist', { recursive: true });
for (const [theme, color] of [['dark', '#9198a1'], ['light', '#59636e']]) {
  writeFileSync(
    `dist/contributions-${theme}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="20" role="img" aria-label="${label}"><text y="15" fill="${color}" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif" font-size="14">${label}</text></svg>\n`,
  );
}
console.log(label);
