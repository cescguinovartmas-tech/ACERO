# AIRON en iPhone (app nativa con Xcode)

Requisitos en el Mac: Xcode (App Store), Node.js 24 o superior y git.

```bash
git clone https://github.com/cescguinovartmas-tech/ACERO.git AIRON
cd AIRON
npm install
npm run ios        # compila la web, la copia al proyecto iOS y abre Xcode
```

En Xcode:
1. Xcode → Settings → Accounts → añade tu Apple ID.
2. Selecciona el proyecto **App** → pestaña *Signing & Capabilities* → *Team*: tu cuenta.
   Si el identificador `com.sisku.iron` está cogido, cámbialo por otro único.
3. Conecta el iPhone por cable, elígelo arriba como destino y pulsa ▶︎.
4. En el iPhone: Ajustes → Privacidad y seguridad → **Modo de desarrollador** → activar (se reinicia).
   La primera vez: Ajustes → General → VPN y gestión de dispositivos → confía en tu Apple ID.

Con un Apple ID gratuito la app caduca a los 7 días (vuelve a pulsar ▶︎ para renovarla).
Con la cuenta de desarrollador de pago (99 €/año) dura 1 año y se puede usar TestFlight.

Para actualizar tras cambios: `git pull && npm run ios` y ▶︎ en Xcode.
Los datos de la app nativa son independientes de la versión web: usa Perfil → Exportar / Importar para pasarlos.
