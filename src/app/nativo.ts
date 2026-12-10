import { Capacitor } from '@capacitor/core'
import { StatusBar, Style } from '@capacitor/status-bar'

/** Ajustes al arrancar dentro de la app nativa (iOS) */
export function iniciarNativo() {
  if (!Capacitor.isNativePlatform()) return
  document.documentElement.classList.add('nativa')
  void StatusBar.setStyle({ style: Style.Dark }).catch(() => {})
}
