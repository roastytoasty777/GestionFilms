import { Routes } from '@angular/router';
import { Films } from './films/films';
import { AddFilm } from './add-film/add-film';
import { Login } from './login/login';
import { Register } from './register/register';
import { Profile } from './profile/profile';
import { Favorites } from './favorites/favorites';
import { WatchLater } from './watch-later/watch-later';
import { Watched } from './watched/watched';
import { AuthGuard } from './guards/auth.guard';

export const routes: Routes = [
    {path: 'films', component: Films, canActivate: [AuthGuard]},
    {path: 'add-Films', component: AddFilm, canActivate: [AuthGuard]},
    {path: 'login', component: Login},
    {path: 'register', component: Register},
    {path: 'profile', component: Profile, canActivate: [AuthGuard]},
    {path: 'favorites', component: Favorites, canActivate: [AuthGuard]},
    {path: 'watch-later', component: WatchLater, canActivate: [AuthGuard]},
    {path: 'watched', component: Watched, canActivate: [AuthGuard]},
    {path: '', redirectTo: 'films', pathMatch: 'full' }
];
