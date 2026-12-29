import { mobile } from '@e2e-dev/mobile';
import type { E2EConfig } from 'e2e';

export default {
  targets: [
    {
      name: 'ios',
      engine: mobile({
        platform: 'ios',
        device: 'iPhone 17 Pro',
      }),
      app: {
        bundleId: 'com.medly.app',
        linkBase: 'medly://',
      },
    },
  ],
  workers: 1,
} satisfies E2EConfig;
