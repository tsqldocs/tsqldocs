import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { gitConfig } from './shared';
import { Logo } from '@/components/logo';
import { ToolsNavMenu, ToolsMobileList } from '@/components/tools-nav-menu';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <Logo />,
    },
    links: [
      { type: 'main', url: '/docs', text: 'Docs' },
      { type: 'main', url: '/tutorials', text: 'Tutorials' },
      { type: 'main', url: '/cheatsheet', text: 'Cheat sheet' },
      { type: 'main', url: '/docs/recipes', text: 'Recipes' },
      {
        type: 'custom',
        on: 'nav',
        children: <ToolsNavMenu />,
      },
      {
        type: 'custom',
        on: 'menu',
        children: <ToolsMobileList />,
      },
      { type: 'main', url: '/blog', text: 'Blog' },
    ],
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
  };
}
