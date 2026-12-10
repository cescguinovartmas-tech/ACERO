import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.sisku.iron',
  appName: 'IRON',
  webDir: 'dist',
  backgroundColor: '#09090b',
  ios: {
    contentInset: 'never',
    backgroundColor: '#09090b',
  },
}

export default config
