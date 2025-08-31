/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_WALLET_CONNECT_PROJECT_ID: string
  readonly VITE_ALCHEMY_API_KEY: string
  readonly VITE_SENDSHIELD_CORE_ADDRESS: string
  readonly VITE_ENCRYPTED_USDC_ADDRESS: string
  readonly VITE_COMPLIANCE_ENGINE_ADDRESS: string
  readonly VITE_APP_ENV: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}