import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';

import { environment } from '../environments/environment';

if (environment.appCheckDebugToken) {
  (self as any)['FIREBASE_APPCHECK_DEBUG_TOKEN'] = environment.appCheckDebugToken;
}

import { routes } from './app.routes';
import { registerLocaleData } from '@angular/common';
import en from '@angular/common/locales/en';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideHttpClient } from '@angular/common/http';
import { provideNativeDateAdapter } from '@angular/material/core';
import { initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';

registerLocaleData(en);

const firebaseConfig = {
  apiKey: 'AIzaSyASVxWE5zqZrifRelwoIt1ZFGwyOjEuv6o',
  authDomain: 'citypass-35440.firebaseapp.com',
  projectId: 'citypass-35440',
  storageBucket: 'citypass-35440.firebasestorage.app',
  messagingSenderId: '989567102188',
  appId: '1:989567102188:web:23ef1a27f6326d493c89c9',
};

const firebaseApp = initializeApp(firebaseConfig);

initializeAppCheck(firebaseApp, {
  provider: new ReCaptchaV3Provider('debug')
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideAnimationsAsync(),
    provideHttpClient(),
    provideNativeDateAdapter(),
    { provide: 'FIREBASE_APP', useValue: firebaseApp }
  ]
};
