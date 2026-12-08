/**
 * Genera la web publicada en _site/: una página por idioma con los textos ya escritos.
 *
 * Uso: node scripts/build.js
 *
 * - src/index.html es la plantilla. Los elementos con la clase "translate" y un data-key
 *   se rellenan con el texto de data/translations.js para cada idioma. Un atributo se traduce
 *   con data-translate-<atributo>="clave", por ejemplo data-translate-alt="ui.logo".
 * - El título de la página (title y og:title) sale de meta.title de cada idioma.
 * - El idioma por defecto se publica en la raíz y el resto en su carpeta (en/, ast/, ...).
 * - El selector de idioma muestra la bandera y el código de cada página.
 * - Copia los recursos (CSS, JS, fuentes, imágenes, documentos) y genera sitemap.xml.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const output = path.join(root, '_site');

const site = {
	url: 'https://elonso95.github.io/J_Vincent_A_R/',
	defaultLanguage: 'es',
	languages: {
		es: { folder: '', locale: 'es_ES', label: 'ES', flag: 'images/spain_flag.png' },
		en: { folder: 'en/', locale: 'en_GB', label: 'EN', flag: 'images/uk_flag.png' },
		ast: { folder: 'ast/', locale: 'ast_ES', label: 'AS', flag: 'images/asturias_flag.png' },
		'ca-valencia': { folder: 'ca-valencia/', locale: 'ca_ES', label: 'VAL', flag: 'images/valencia_flag.png' }
	},
	template: 'src/index.html',
	translations: 'data/translations.js',
	copy: ['assets', 'css', 'fonts', 'images', 'js', 'favicon.png', 'google2b1b5986881ddb0d.html']
};

const translations = require(path.join(root, site.translations));
const template = fs.readFileSync(path.join(root, site.template), 'utf8');

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

for (const language of Object.keys(site.languages)) {
	const page = buildPage(language);
	const folder = path.join(output, site.languages[language].folder);
	fs.mkdirSync(folder, { recursive: true });
	fs.writeFileSync(path.join(folder, 'index.html'), page);
}

for (const item of site.copy) {
	fs.cpSync(path.join(root, item), path.join(output, item), { recursive: true });
}

fs.writeFileSync(path.join(output, 'sitemap.xml'), buildSitemap());

console.log('Web generada en ' + path.relative(root, output) + ': ' + Object.keys(site.languages).join(', '));

function buildPage(language) {
	const texts = translations[language];
	const depth = site.languages[language].folder.split('/').filter(Boolean).length;
	let html = fillTranslations(template, texts, language);
	html = fillAttributeTranslations(html, texts, language);
	html = setCurrentLanguage(html, language);
	html = prefixRelativeUrls(html, '../'.repeat(depth));
	html = setLanguageLinks(html, depth);
	html = setHead(html, language, texts);
	return html;
}

function fillTranslations(html, texts, language) {
	const startTag = /<([a-zA-Z][\w-]*)(\s[^>]*)?>/g;
	let result = '';
	let position = 0;
	let match;
	while ((match = startTag.exec(html)) !== null) {
		const attributes = match[2] || '';
		const classes = (attributes.match(/\sclass="([^"]*)"/) || [, ''])[1].split(/\s+/);
		const key = (attributes.match(/\sdata-key="([^"]*)"/) || [])[1];
		if (!classes.includes('translate') || !key) {
			continue;
		}
		const tagName = match[1].toLowerCase();
		const contentStart = match.index + match[0].length;
		const contentEnd = findClosingTag(html, tagName, contentStart);
		result += html.slice(position, contentStart) + getText(texts, key, language);
		position = contentEnd;
		startTag.lastIndex = contentEnd;
	}
	return result + html.slice(position);
}

function findClosingTag(html, tagName, from) {
	const tags = new RegExp('<(/?)' + tagName + '(?=[\\s>/])[^>]*>', 'gi');
	tags.lastIndex = from;
	let depth = 1;
	let match;
	while ((match = tags.exec(html)) !== null) {
		depth += match[1] ? -1 : 1;
		if (depth === 0) {
			return match.index;
		}
	}
	throw new Error('No se encuentra el cierre de <' + tagName + '>');
}

function getText(texts, key, language) {
	const text = key.split('.').reduce((value, part) => (value == null ? value : value[part]), texts);
	if (typeof text !== 'string') {
		throw new Error('Falta la traducción "' + key + '" en el idioma "' + language + '"');
	}
	return text;
}

function fillAttributeTranslations(html, texts, language) {
	return html.replace(/<[a-zA-Z][\w-]*\s[^>]*\bdata-translate-[\w-]+="[^"]*"[^>]*>/g, tag => {
		let result = tag;
		for (const [marker, attribute, key] of tag.matchAll(/\sdata-translate-([\w-]+)="([^"]*)"/g)) {
			const value = escapeAttribute(getText(texts, key, language));
			result = result.replace(marker, '');
			result = result.replace(new RegExp('(\\s' + attribute + '=")[^"]*"'), (all, start) => start + value + '"');
		}
		return result;
	});
}

function setCurrentLanguage(html, language) {
	const current = site.languages[language];
	return html
		.replace(/(<img id="flag" src=")[^"]*"/, '$1' + current.flag + '"')
		.replace(/(<span id="lang">)[^<]*(<\/span>)/, '$1' + current.label + '$2');
}

function prefixRelativeUrls(html, prefix) {
	if (!prefix) {
		return html;
	}
	html = html.replace(/(\s(?:src|href)=")([^"]*)"/g, (all, attribute, url) =>
		isRelative(url) ? attribute + prefix + url + '"' : all);
	return html.replace(/(url\()([^)'"]*)\)/g, (all, start, url) =>
		isRelative(url) ? start + prefix + url + ')' : all);
}

function isRelative(url) {
	return url !== '' && !/^(#|\/|\.|[a-z][a-z0-9+.-]*:)/i.test(url);
}

function setLanguageLinks(html, depth) {
	const toRoot = depth ? '../'.repeat(depth) : './';
	return html.replace(/(<a\s[^>]*\bhref=")[^"]*("[^>]*\bdata-language="([^"]+)")/g, (all, start, end, language) =>
		start + toRoot + site.languages[language].folder + end);
}

function setHead(html, language, texts) {
	const current = site.languages[language];
	const pageUrl = site.url + current.folder;
	const otherLanguages = Object.keys(site.languages).filter(other => other !== language);
	const description = escapeAttribute(texts.meta.description);
	const nl = html.includes('\r\n') ? '\r\n' : '\n';

	html = html.replace(/<html lang="[^"]*">/, '<html lang="' + language + '">');
	html = html.replace(/(<title>)[^<]*(<\/title>)/, (all, start, end) => start + escapeHtml(texts.meta.title) + end);
	html = html.replace(/(<meta property="og:title" content=")[^"]*"/, (all, start) => start + escapeAttribute(texts.meta.title) + '"');
	html = html.replace(/(<meta property="og:url" content=")[^"]*"/, '$1' + pageUrl + '"');
	html = html.replace(/(<meta property="og:description" content=")[^"]*"/, '$1' + description + '"');
	html = html.replace(/(<meta name="description" content=")[^"]*"/, '$1' + description + '"');
	html = html.replace(/\r?\n\t<meta property="og:locale:alternate" content="[^"]*"\/>/g, '');
	html = html.replace(/(<meta property="og:locale" content=")[^"]*"(\/>)/, (all, start, end) =>
		start + current.locale + '"' + end +
		otherLanguages.map(other => nl + '\t<meta property="og:locale:alternate" content="' + site.languages[other].locale + '"/>').join(''));

	const links = ['<link rel="canonical" href="' + pageUrl + '">']
		.concat(Object.keys(site.languages).map(other =>
			'<link rel="alternate" hreflang="' + other + '" href="' + site.url + site.languages[other].folder + '">'))
		.concat('<link rel="alternate" hreflang="x-default" href="' + site.url + '">');
	html = html.replace(/\r?\n\t<title>/, title => links.map(link => nl + '\t' + link).join('') + title);

	if (language === site.defaultLanguage) {
		html = html.replace(/<meta charset="utf-8">/i, match => match + languageRedirect(nl));
	}
	return html;
}

function languageRedirect(nl) {
	const folders = {};
	Object.keys(site.languages)
		.filter(language => language !== site.defaultLanguage)
		.forEach(language => { folders[language] = site.languages[language].folder; });
	return [
		'',
		'\t<script>',
		'\t\t(function () {',
		'\t\t\tvar folders = ' + JSON.stringify(folders) + ';',
		'\t\t\tvar language;',
		'\t\t\ttry {',
		'\t\t\t\tlanguage = localStorage.getItem(\'language\');',
		'\t\t\t} catch (e) {}',
		'\t\t\tif (!language) {',
		'\t\t\t\tlanguage = (navigator.language || \'\').toLowerCase().split(\'-\')[0];',
		'\t\t\t}',
		'\t\t\tif (folders[language]) {',
		'\t\t\t\tlocation.replace(folders[language] + location.hash);',
		'\t\t\t}',
		'\t\t})();',
		'\t</script>'
	].join(nl);
}

function buildSitemap() {
	const alternates = Object.keys(site.languages).map(language =>
		'\t\t<xhtml:link rel="alternate" hreflang="' + language + '" href="' + site.url + site.languages[language].folder + '"/>').join('\n');
	const urls = Object.keys(site.languages).map(language =>
		'\t<url>\n\t\t<loc>' + site.url + site.languages[language].folder + '</loc>\n' + alternates + '\n\t</url>').join('\n');
	return '<?xml version="1.0" encoding="UTF-8"?>\n' +
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
		urls + '\n</urlset>\n';
}

function escapeHtml(text) {
	return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeAttribute(text) {
	return text.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}
