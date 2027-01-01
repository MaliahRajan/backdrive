/** A reader is asked to sign in after this many lessons done, or this many minutes of use, whichever comes first.
 *  0 turns a rule off; with both at 0 nobody is asked. */
export const signInAfter = { lessons: 3, minutes: 20 };

/** A Google Tag Manager container ID, such as 'GTM-ABC1234'. Empty: Tag Manager is not loaded. */
export const gtmId: string = '';

/** Where readers can give money: a Buy Me a Coffee, Razorpay, Ko-fi or similar page of your own, starting https://.
 *  Empty: no donation button anywhere. */
export const donateUrl: string = '';

/** The web app's settings from the Firebase console (project bare-bots). They identify the project and are
 *  sent to every visitor, so they are not secrets. Never put a service account key in this repository. */
export const firebaseConfig = {
  apiKey: 'AIzaSyCcSgJ07WsGmgZNNZJWQF14LGtEw4UoAqY',
  authDomain: 'bare-bots.firebaseapp.com',
  projectId: 'bare-bots',
  storageBucket: 'bare-bots.firebasestorage.app',
  messagingSenderId: '998782163869',
  appId: '1:998782163869:web:df377e3eeb289f1a566d74',
  measurementId: 'G-MVZJT4J8BD',
};

export const site = {
  name: 'Barebots',
  /** Second half is set in the accent colour. */
  wordmark: ['bare', 'bots'],
  tagline: 'Move it until you get it.',
  description: 'Hands-on robotics: interactive lessons with every step shown, a walking robot you can drive in your browser, and build guides using open-source tools.',
  /** Where the site is published; link previews need the full address. */
  url: 'https://backdrive.m-maliah-rajan.workers.dev',
  repo: 'https://github.com/MaliahRajan/backdrive',
  youtube: 'https://www.youtube.com/@bare-bots',
};
