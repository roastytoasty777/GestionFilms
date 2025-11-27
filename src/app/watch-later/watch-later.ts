import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FilmService } from '../service/film-service';
import { Film } from '../model/film';
import { Auth } from '../service/auth';
import { UserFilmListService } from '../service/user-film-list.service';
import { RouterLink, Router, NavigationEnd } from '@angular/router';
import { filter, Subscription } from 'rxjs';

@Component({
  selector: 'app-watch-later',
  imports: [CommonModule, RouterLink],
  templateUrl: './watch-later.html',
})
export class WatchLater implements OnInit, OnDestroy {
  films: Film[] = [];
  private subscription?: Subscription;
  
  constructor(
    private filmService: FilmService,
    public auth: Auth,
    private userFilmListService: UserFilmListService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (this.auth.isloggedIn && this.auth.loggedUser) {
      this.loadWatchLater();
    }
    // Reload when navigating to this route
    this.subscription = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      if (this.router.url === '/watch-later' && this.auth.isloggedIn && this.auth.loggedUser) {
        this.loadWatchLater();
      }
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  loadWatchLater() {
    if (!this.auth.loggedUser) return;
    
    this.userFilmListService.getUserFilmList(this.auth.loggedUser).subscribe(list => {
      if (list && list.watchLater && list.watchLater.length > 0) {
        this.filmService.getAllFilms().subscribe(allFilms => {
          this.films = allFilms.filter(film => list.watchLater.includes(film.id));
        });
      } else {
        this.films = [];
      }
    });
  }

  getCategoryColorClass(category: string): string {
    const categoryMap: { [key: string]: string } = {
      'Science Fiction': 'bg-primary',
      'Action': 'bg-danger',
      'Crime': 'bg-dark',
      'Drama': 'bg-info',
      'Fantasy': 'bg-warning',
      'Adventure': 'bg-success',
      'Thriller': 'bg-secondary'
    };
    const normalizedCategory = (category || '').trim();
    return categoryMap[normalizedCategory] || 'bg-secondary';
  }

  getCategoryBorderClass(category: string): string {
    const categoryMap: { [key: string]: string } = {
      'Science Fiction': 'border-primary',
      'Action': 'border-danger',
      'Crime': 'border-dark',
      'Drama': 'border-info',
      'Fantasy': 'border-warning',
      'Adventure': 'border-success',
      'Thriller': 'border-secondary'
    };
    const normalizedCategory = (category || '').trim();
    return categoryMap[normalizedCategory] || 'border-secondary';
  }
}

