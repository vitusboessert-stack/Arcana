import { SplashScreen } from '@capacitor/splash-screen';

// The HTML mark is already painted at full opacity under the storyboard.
export const handoff = () => SplashScreen.hide({ fadeOutDuration: 0 });
