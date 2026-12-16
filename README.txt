MR CAKE BAKERY — WEBSITE + ANDROID-READY APP

WHAT IS INCLUDED
- Responsive bakery menu website.
- Cakes and Snacks categories, search, product photos, sample RWF prices.
- Shopping cart and WhatsApp order message.
- Admin panel to add/edit/delete products and set the bakery WhatsApp number.
- Installable Progressive Web App (PWA), suitable for Android phones.
- Capacitor setup instructions below for creating a native Android project.

IMPORTANT DEMO LIMITATIONS
- Admin PIN is currently 1234. Change it in app.js before publishing.
- Products and settings are stored in the browser on the device (localStorage). They do not automatically sync between phones/computers.
- This starter has no secure online database or real multi-user authentication. Do not use it for sensitive customer data as-is.
- Replace sample photos/prices with your real bakery product photos and confirmed prices.
- Add the bakery WhatsApp number under Admin > Settings before taking orders.

RUN THE WEBSITE
1. Upload the contents of this folder to a web host, keeping index.html at the root.
2. Or run a local static server from this folder, for example:
   python -m http.server 8000
3. Open http://localhost:8000
   (PWA installation requires HTTPS on a live website, or localhost during testing.)

INSTALL ON ANDROID
1. Publish the website over HTTPS.
2. Open its address in Chrome on Android.
3. Tap the three-dot menu > Install app (or Add to Home screen).
4. The app icon will appear on the phone and open full-screen.

OPTIONAL NATIVE ANDROID WRAPPER (Capacitor)
Requires Node.js and Android Studio:
1. In this folder run:
   npm init -y
   npm install @capacitor/core @capacitor/cli
   npx cap init "Mr Cake Bakery" "com.mrcakebakery.app" --web-dir .
2. Add Android:
   npm install @capacitor/android
   npx cap add android
   npx cap sync android
   npx cap open android
3. In Android Studio choose Build > Build Bundle(s) / APK(s) > Build APK(s).

BEFORE LAUNCH
- Change the demo admin PIN in app.js (search for 1234).
- Configure WhatsApp number in Admin > Settings.
- Replace demo product photos and prices.
- For a real business launch, connect a secure backend/database and proper admin login so changes sync across devices.
