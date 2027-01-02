
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig(({mode}) => {
  const ios = mode === 'ios';
  const repository = process.env.GITHUB_REPOSITORY?.split('/')[1];
  const projectPath =
    process.env.GITHUB_ACTIONS === 'true' && repository && !repository.endsWith('.github.io')
      ? repository
      : '';
  const pagesPath = (process.env.PAGES_BASE_PATH ?? projectPath).replace(/^\/+|\/+$/g, '');
  const base = !ios && pagesPath ? `/${pagesPath}/` : '/';

  const appManifest = {
    id: base,
    start_url: base,
    scope: base,

    name: 'ARCANA — Pixel RPG Habit Tracker',
    short_name: 'ARCANA',
    description:
      'Offline pixel RPG habit tracker where daily habits fuel hero gear, boss battles, companions, and your personal sanctuary.',

    display: 'standalone' as const,
    orientation: 'portrait-primary' as const,
    theme_color: '#19191c',
    background_color: '#19191c',
  };
  return {
    base,
    define: {
      'import.meta.env.VITE_ARCANA_BUILD': JSON.stringify(process.env.GITHUB_SHA?.slice(0, 7) ?? 'local'),
    },

    // Keep the runtime cacheable across app-only releases.
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: { groups: [{ name: 'react-runtime', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ }] },
        },
      },
    },
    plugins: [
      react(),
      !ios && {
        name: 'alternate-icon-manifests',
        apply: 'build',
        generateBundle() {
          for (const file of fs.readdirSync('public/icons').filter(f => f.endsWith('-192.png'))) {
            const name = file.replace('-192.png', '');
            this.emitFile({
              type:'asset', fileName:name+'.webmanifest',
              source:JSON.stringify({...appManifest, icons:[
                {src:base+'icons/'+file, sizes:'192x192', type:'image/png'},
                {src:base+'icons/'+name+'.png', sizes:'512x512', type:'image/png', purpose:'any maskable'},
              ]}),
            });
          }
        },
      },
      {
        name: 'paint-launch-before-app-styles',
        apply: 'build',
        transformIndexHtml: {
          order: 'post',
          handler(html) {
            // Only the inline launch screen needs to paint before the app CSS arrives.
            return html.replace(/<link rel="stylesheet" /g,
              '<link rel="stylesheet" data-app-style media="print" fetchpriority="high" ');
          },
        },
      },
      tailwindcss(),

      VitePWA({
        disable: ios,
        registerType: 'prompt',
        strategies: 'injectManifest',
        srcDir: 'src',
        filename: 'sw.js',

        includeAssets: [
          'icon.svg',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
        ],

        manifest: {
          ...appManifest,
          icons: [
            {
              src: `${base}pwa-192x192.png?v=classic-v2`,
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: `${base}pwa-512x512.png?v=classic-v2`,
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: `${base}pwa-maskable-512x512.png?v=classic-v2`,
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },

        injectManifest: {
          globPatterns: ['**/*.{js,css,html,svg,png,jpg,jpeg,mp3,txt,webmanifest,webp,avif,ogg,m4a,wasm,ico,woff2,ttf}'],
          globIgnores: ['assets/aistudio/**', 'src/assets/**'],
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        },

        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),

      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',

        closeBundle(error?: Error): void {
          if (error || ios) return;

          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');

          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {
              recursive: true,
              force: true,
            });
          }
        },
      },
    ],

    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },

    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
