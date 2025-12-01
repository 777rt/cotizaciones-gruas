import 'zone.js/node';
import { renderApplication, provideServerRendering } from '@angular/platform-server';
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

/**
 * Minimal server-side render entry for Angular standalone bootstrap.
 * The function below is exported as the server renderer used by the SSR build.
 */
export default function render(params: { url?: string }) {
  return renderApplication((context) =>
    bootstrapApplication(AppComponent, {
      ...appConfig,
      providers: [...(appConfig.providers ?? []), provideServerRendering()]
    }, context),
    {
      document: '<app-root></app-root>',
      url: params.url ?? '/'
    }
  );
}
