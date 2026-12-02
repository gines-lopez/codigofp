// Builds FAQPage structured data from the content itself: the «## Preguntas frecuentes» section
// of a post or guide, with one «### pregunta» per question and its answer underneath. Nothing is
// written twice, so any new FAQ that follows that shape gets its markup without touching the layout.
export interface FaqItem {
	q: string;
	a: string;
}

const SECTION = /^##\s+Preguntas frecuentes\s*$/im;

// Markdown/MDX to the plain text that goes in the JSON-LD answer.
function plain(md: string): string {
	return md
		.replace(/\{\/\*[\s\S]*?\*\/\}/g, '') // MDX comments
		.replace(/<[A-Za-z][^>]*\/>/g, '') // self-closing components
		.replace(/<\/?[A-Za-z][^>]*>/g, '') // wrapper tags: keep their text
		.replace(/!\[[^\]]*\]\([^)]*\)/g, '') // images
		.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // links: keep the text
		.replace(/^\s{0,3}(?:>|[-*+]|\d+\.)\s+/gm, '') // quote, bullet and list markers
		.replace(/(\*\*|__|\*|_|`)/g, '') // emphasis and code marks
		.replace(/\s+/g, ' ')
		.trim();
}

export function extractFaq(body: string | undefined): FaqItem[] {
	if (!body) return [];
	const start = body.search(SECTION);
	if (start === -1) return [];
	const after = body.slice(start).replace(SECTION, '');
	const next = after.search(/^##\s+(?!#)/m); // the next H2 closes the FAQ
	const section = next === -1 ? after : after.slice(0, next);
	return section
		.split(/^###\s+/m)
		.slice(1)
		.map((chunk) => {
			const [question, ...rest] = chunk.split('\n');
			return { q: plain(question), a: plain(rest.join('\n')) };
		})
		.filter((item) => item.q && item.a);
}

export function faqJsonLd(items: FaqItem[]) {
	return {
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		inLanguage: 'es',
		mainEntity: items.map((i) => ({
			'@type': 'Question',
			name: i.q,
			acceptedAnswer: { '@type': 'Answer', text: i.a },
		})),
	};
}
