import { getCollection } from 'astro:content';
import { en } from '../i18n/locales/en';
import { es } from '../i18n/locales/es';
import { isPublished, sortPostsByDateDesc, formatBlogDate } from './blog';

export function isMarkdownRequested(request: Request): boolean {
  const accept = request.headers.get('accept') || '';
  return accept.includes('text/markdown') || accept.includes('text/x-markdown');
}

export function estimateTokens(text: string): number {
  if (!text) return 0;
  // Standard approximation: ~4 characters per token
  return Math.max(1, Math.ceil(text.length / 4));
}

export async function generateMarkdownForPath(pathname: string): Promise<string | null> {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  // 1. Home routes: / and /es
  if (cleanPath === '/' || cleanPath === '/es') {
    const isEs = cleanPath === '/es';
    const dict = isEs ? es : en;
    const allPosts = sortPostsByDateDesc((await getCollection('posts')).filter(isPublished));
    const labels = isEs
      ? {
          overview: 'Resumen',
          name: 'Nombre',
          role: 'Rol',
          roleValue: 'Ingeniero Full-Stack en Wazuh',
          location: 'Ubicación',
          website: 'Sitio web',
          about: 'Sobre mí',
          experience: 'Experiencia',
          client: 'Cliente',
          keyContributions: 'Contribuciones clave',
          technologies: 'Tecnologías',
          skills: 'Stack técnico y habilidades',
          projects: 'Proyectos destacados',
          liveUrl: 'En vivo',
          repository: 'Repositorio',
          recentArticles: 'Artículos recientes',
          contact: 'Contacto',
          contactWebsiteLine: 'Sitio web: https://dagadev.net/es#contact',
          contactFormLine: 'Correo / Formulario: Disponible directamente en el portafolio.',
        }
      : {
          overview: 'Overview',
          name: 'Name',
          role: 'Role',
          roleValue: 'Full-Stack Engineer at Wazuh',
          location: 'Location',
          website: 'Website',
          about: 'About',
          experience: 'Experience',
          client: 'Client',
          keyContributions: 'Key Contributions',
          technologies: 'Technologies',
          skills: 'Core Skills & Stack',
          projects: 'Selected Projects',
          liveUrl: 'Live URL',
          repository: 'Repository',
          recentArticles: 'Recent Articles',
          contact: 'Contact',
          contactWebsiteLine: 'Website: https://dagadev.net/#contact',
          contactFormLine: 'Email / Form: Available directly on portfolio website.',
        };

    const lines: string[] = [
      `# ${dict.meta.title}`,
      ``,
      `> ${dict.meta.description}`,
      ``,
      `## ${labels.overview}`,
      `- **${labels.name}:** Diego Alonso García Guerrero (dagadev)`,
      `- **${labels.role}:** ${labels.roleValue}`,
      `- **${labels.location}:** Colombia`,
      `- **${labels.website}:** https://dagadev.net${isEs ? '/es' : ''}`,
      `- **GitHub:** https://github.com/Ripdiegozz`,
      `- **LinkedIn:** https://www.linkedin.com/in/dagadev`,
      ``,
      `## ${labels.about}`,
      dict.about.lead,
      ``,
      dict.about.support,
      ``,
      `## ${labels.experience}`,
    ];

    for (const item of dict.experience.items) {
      lines.push(`### ${item.role} @ ${item.company} (${item.period})`);
      lines.push(`- **${labels.location}:** ${item.location}`);
      if (item.client) lines.push(`- **${labels.client}:** ${item.client}`);
      if (item.highlights && item.highlights.length > 0) {
        lines.push(`- **${labels.keyContributions}:**`);
        for (const h of item.highlights) {
          lines.push(`  - ${h}`);
        }
      }
      if (item.skills && item.skills.length > 0) {
        lines.push(`- **${labels.technologies}:** ${item.skills.join(', ')}`);
      }
      lines.push(``);
    }

    lines.push(`## ${labels.skills}`);
    for (const group of dict.skills.categories) {
      lines.push(`### ${group.title}`);
      lines.push(`- ${group.skills.join(', ')}`);
      lines.push(``);
    }

    lines.push(`## ${labels.projects}`);
    for (const proj of dict.projects.items) {
      lines.push(`### ${proj.name}`);
      lines.push(`${proj.description}`);
      if (proj.stack && proj.stack.length > 0) {
        lines.push(`- **Stack:** ${proj.stack.join(', ')}`);
      }
      if (proj.liveUrl) lines.push(`- **${labels.liveUrl}:** ${proj.liveUrl}`);
      if (proj.repoUrl) lines.push(`- **${labels.repository}:** ${proj.repoUrl}`);
      lines.push(``);
    }

    if (allPosts.length > 0) {
      lines.push(`## ${labels.recentArticles}`);
      for (const post of allPosts.slice(0, 5)) {
        const postUrl = isEs ? `https://dagadev.net/es/blog/${post.id}/` : `https://dagadev.net/blog/${post.id}/`;
        lines.push(`- [${post.data.title}](${postUrl}) — ${post.data.description}`);
      }
      lines.push(``);
    }

    lines.push(`## ${labels.contact}`);
    lines.push(`- ${labels.contactWebsiteLine}`);
    lines.push(`- ${labels.contactFormLine}`);

    return lines.join('\n');
  }

  // 2. Blog index: /blog and /es/blog
  if (cleanPath === '/blog' || cleanPath === '/es/blog') {
    const isEs = cleanPath.startsWith('/es');
    const allPosts = sortPostsByDateDesc((await getCollection('posts')).filter(isPublished));
    const labels = isEs
      ? {
          subtitle:
            'Artículos y notas de ingeniería sobre arquitectura full-stack, herramientas de IA y sistemas distribuidos.',
          published: 'Publicado',
          tags: 'Etiquetas',
          summary: 'Resumen',
        }
      : {
          subtitle:
            'Articles and engineering notes on full-stack architecture, AI tooling, and distributed systems.',
          published: 'Published',
          tags: 'Tags',
          summary: 'Summary',
        };

    const lines: string[] = [
      `# Diego Alonso García — Blog`,
      ``,
      `> ${labels.subtitle}`,
      ``,
    ];

    for (const post of allPosts) {
      const date = formatBlogDate(post.data.pubDate, isEs ? 'es' : 'en');
      const postUrl = isEs ? `https://dagadev.net/es/blog/${post.id}/` : `https://dagadev.net/blog/${post.id}/`;
      lines.push(`## [${post.data.title}](${postUrl})`);
      lines.push(`- **${labels.published}:** ${date}`);
      lines.push(`- **${labels.tags}:** ${post.data.tags.join(', ')}`);
      lines.push(`- **${labels.summary}:** ${post.data.description}`);
      lines.push(``);
    }

    return lines.join('\n');
  }

  // 3. Individual Blog Post: /blog/:slug or /es/blog/:slug
  const blogMatch = cleanPath.match(/^(?:\/es)?\/blog\/([^/]+)$/);
  if (blogMatch) {
    const slug = blogMatch[1];
    const posts = await getCollection('posts');
    const post = posts.find((p) => p.id === slug && isPublished(p));

    if (post) {
      const isEs = cleanPath.startsWith('/es');
      const date = formatBlogDate(post.data.pubDate, isEs ? 'es' : 'en');
      const labels = isEs
        ? {
            author: 'Autor',
            date: 'Fecha',
            tags: 'Etiquetas',
            canonicalUrl: 'URL canónica',
          }
        : {
            author: 'Author',
            date: 'Date',
            tags: 'Tags',
            canonicalUrl: 'Canonical URL',
          };

      const lines: string[] = [
        `# ${post.data.title}`,
        ``,
        `> ${post.data.description}`,
        ``,
        `- **${labels.author}:** Diego Alonso García Guerrero`,
        `- **${labels.date}:** ${date}`,
        `- **${labels.tags}:** ${post.data.tags.join(', ')}`,
        `- **${labels.canonicalUrl}:** https://dagadev.net${cleanPath}/`,
        ``,
        `---`,
        ``,
        post.body ?? '',
      ];

      return lines.join('\n');
    }
  }

  return null;
}

export function createMarkdownResponse(markdown: string): Response {
  const tokens = estimateTokens(markdown);

  return new Response(markdown, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Vary': 'Accept',
      'x-markdown-tokens': String(tokens),
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  });
}
