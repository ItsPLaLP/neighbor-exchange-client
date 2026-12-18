import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: '/neighbor-exchange-client/',
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js'],
  },
});
