import { describe, expect, it, vi } from 'vitest';
import {
  isMarkdownRequested,
  estimateTokens,
  generateMarkdownForPath,
  createMarkdownResponse,
} from './markdown-negotiation';

vi.mock('astro:content', () => ({
  getCollection: vi.fn().mockResolvedValue([
    {
      id: 'hello-world',
      body: 'This is the test body content in markdown.',
      data: {
        title: 'Hello World Post',
        description: 'A test post description',
        pubDate: new Date('2026-08-22T00:00:00Z'),
        tags: ['tech', 'astro'],
        draft: false,
      },
    },
  ]),
}));

describe('Markdown for Agents content negotiation', () => {
  it('detects markdown request header', () => {
    const markdownReq = new Request('https://dagadev.net/', {
      headers: { accept: 'text/markdown, text/html' },
    });
    expect(isMarkdownRequested(markdownReq)).toBe(true);

    const xMarkdownReq = new Request('https://dagadev.net/', {
      headers: { accept: 'text/x-markdown' },
    });
    expect(isMarkdownRequested(xMarkdownReq)).toBe(true);

    const htmlReq = new Request('https://dagadev.net/', {
      headers: { accept: 'text/html,application/xhtml+xml' },
    });
    expect(isMarkdownRequested(htmlReq)).toBe(false);

    const emptyReq = new Request('https://dagadev.net/');
    expect(isMarkdownRequested(emptyReq)).toBe(false);
  });

  it('estimates token counts accurately', () => {
    expect(estimateTokens('')).toBe(0);
    expect(estimateTokens('Hello world')).toBe(3);
    expect(estimateTokens('a'.repeat(400))).toBe(100);
  });

  it('generates English markdown profile for root path', async () => {
    const md = await generateMarkdownForPath('/');
    expect(md).toBeDefined();
    expect(md).toContain('Diego Alonso García Guerrero');
    expect(md).toContain('## Overview');
    expect(md).toContain('Full-Stack Engineer at Wazuh');
    expect(md).toContain('## Experience');
    expect(md).toContain('## Core Skills & Stack');
    expect(md).toContain('## Selected Projects');
    expect(md).toContain('## Recent Articles');
    expect(md).toContain('## Contact');
  });

  it('generates Spanish markdown profile for /es path', async () => {
    const md = await generateMarkdownForPath('/es');
    expect(md).toBeDefined();
    expect(md).toContain('Diego Alonso García Guerrero');
    expect(md).toContain('https://dagadev.net/es');
    expect(md).toContain('## Resumen');
    expect(md).toContain('Ingeniero Full-Stack en Wazuh');
    expect(md).toContain('## Sobre mí');
    expect(md).toContain('## Experiencia');
    expect(md).toContain('## Stack técnico y habilidades');
    expect(md).toContain('## Proyectos destacados');
    expect(md).toContain('## Artículos recientes');
    expect(md).toContain('## Contacto');
    expect(md).toContain('**Contribuciones clave:**');
    expect(md).toContain('**Tecnologías:**');
    expect(md).toContain('**Repositorio:**');
    expect(md).toContain('**En vivo:**');
  });

  it('generates blog list markdown for /blog and /es/blog', async () => {
    const md = await generateMarkdownForPath('/blog');
    expect(md).toBeDefined();
    expect(md).toContain('Hello World Post');
    expect(md).toContain('A test post description');
    expect(md).toContain('**Published:**');
    expect(md).toContain('**Tags:**');
    expect(md).toContain('**Summary:**');

    const mdEs = await generateMarkdownForPath('/es/blog');
    expect(mdEs).toBeDefined();
    expect(mdEs).toContain('Hello World Post');
    expect(mdEs).toContain('**Publicado:**');
    expect(mdEs).toContain('**Etiquetas:**');
    expect(mdEs).toContain('**Resumen:**');
  });

  it('generates single article markdown for /blog/:slug and /es/blog/:slug', async () => {
    const md = await generateMarkdownForPath('/blog/hello-world');
    expect(md).toBeDefined();
    expect(md).toContain('# Hello World Post');
    expect(md).toContain('This is the test body content in markdown.');
    expect(md).toContain('Diego Alonso García Guerrero');
    expect(md).toContain('**Author:**');
    expect(md).toContain('**Date:**');
    expect(md).toContain('**Tags:**');
    expect(md).toContain('**Canonical URL:**');

    const mdEs = await generateMarkdownForPath('/es/blog/hello-world');
    expect(mdEs).toBeDefined();
    expect(mdEs).toContain('# Hello World Post');
    expect(mdEs).toContain('**Autor:**');
    expect(mdEs).toContain('**Fecha:**');
    expect(mdEs).toContain('**Etiquetas:**');
    expect(mdEs).toContain('**URL canónica:** https://dagadev.net/es/blog/hello-world/');
  });

  it('creates proper HTTP Response with markdown headers', () => {
    const markdown = '# Test Content\n\nSome text';
    const response = createMarkdownResponse(markdown);

    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('text/markdown; charset=utf-8');
    expect(response.headers.get('Vary')).toBe('Accept');
    expect(response.headers.get('x-markdown-tokens')).toBeDefined();
  });
});
