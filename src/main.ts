import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { AdminComponent } from './app/admin.component';

// /admin is the clinic dashboard; everything else is the public site.
const isAdmin = /^\/admin(\/|$)/.test(window.location.pathname);
bootstrapApplication(isAdmin ? AdminComponent : AppComponent).catch((err) => console.error(err));
