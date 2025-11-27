import { Component, OnInit } from '@angular/core';
import { FilmService } from '../service/film-service';
import { Film } from '../model/film';
import { ConfirmService } from '../ui/confirm.service';
import { ToastService } from '../ui/toast.service';
import { LoadingService } from '../ui/loading.service';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Auth } from '../service/auth';
import { UserFilmListService } from '../service/user-film-list.service';

@Component({
  selector: 'app-films',
  imports: [CommonModule, FormsModule],
  templateUrl: './films.html',
})
export class Films implements OnInit {
  constructor(private fs: FilmService,
    public auth: Auth,
    private confirmService: ConfirmService,
    private toast: ToastService,
    public loading: LoadingService,
    private userFilmListService: UserFilmListService) {}
  TFilms!: Film[];
  filteredFilms: Film[] = [];
  searchText: string = '';
  filmStates: { [filmId: number]: { favorite: boolean, watchLater: boolean, watched: boolean } } = {};
  getAllFilms() {
    this.fs.getAllFilms().subscribe((data )=> 
      {
      this.TFilms = data;
      this.applyFilter();
      if (this.auth.isloggedIn && this.auth.loggedUser) {
        this.loadFilmStates();
      }
      console.log(this.TFilms);
    });
  }

  applyFilter() {
    const term = (this.searchText || '').toLowerCase().trim();
    if (!term) {
      this.filteredFilms = this.TFilms.slice();
      return;
    }
    this.filteredFilms = this.TFilms.filter(f =>
      (f.title || '').toLowerCase().includes(term)
      || (f.director || '').toLowerCase().includes(term)
      || (f.category || '').toLowerCase().includes(term)
      || String(f.id).includes(term)
      || String(f.year).includes(term)
    );
  }
  async deleteFilm(id: number) {
    const ok = await this.confirmService.confirm('Êtes-vous sûr de vouloir supprimer ce film ?', 'Supprimer le film');
    if (!ok) return;
    this.loading.start();
    this.fs.deleteFilm(id).subscribe(() => {
      this.toast.show('Le film a été supprimé.', 'Supprimé', 'success');
      this.getAllFilms();
      this.loading.stop();
    }, (err) => {
      console.error('Erreur lors de la suppression', err);
      this.toast.show('La suppression a échoué. Voir la console.', 'Erreur', 'danger');
      this.loading.stop();
    });
  }
  // inline edit state
  editingId: number | null = null;
  editedFilm: Film = new Film();

  startEdit(f: Film) {
    this.editingId = f.id;
    // shallow copy to avoid mutating list until saved
    this.editedFilm = Object.assign(new Film(), f);
  }

  cancelEdit() {
    this.editingId = null;
    this.editedFilm = new Film();
  }

  saveEdit(form?: NgForm) {
    if (this.editingId == null) return;
    if (form && form.invalid) {
      this.toast.show('Le formulaire contient des erreurs. Vérifiez les champs.', 'Erreur', 'warning');
      return;
    }
    const id = this.editingId;
    this.loading.start();
    this.fs.updateFilm(id, this.editedFilm).subscribe(() => {
      this.editingId = null;
      this.toast.show('Le film a été mis à jour.', 'Mise à jour', 'success');
      this.getAllFilms();
      this.loading.stop();
    }, (err) => {
      console.error('Erreur lors de la mise à jour', err);
      this.toast.show('La mise à jour a échoué. Voir la console pour les détails.', 'Erreur', 'danger');
      this.loading.stop();
    });
  }
  ngOnInit(): void {
    this.getAllFilms();
    if (this.auth.isloggedIn && this.auth.loggedUser) {
      this.loadFilmStates();
    }
  }

  loadFilmStates() {
    if (!this.auth.loggedUser || !this.TFilms) return;
    this.TFilms.forEach(film => {
      if (!this.filmStates[film.id]) {
        this.filmStates[film.id] = { favorite: false, watchLater: false, watched: false };
      }
      this.userFilmListService.isFavorite(this.auth.loggedUser!, film.id).subscribe(isFav => {
        this.filmStates[film.id] = { ...this.filmStates[film.id], favorite: isFav };
      });
      this.userFilmListService.isWatchLater(this.auth.loggedUser!, film.id).subscribe(isWL => {
        this.filmStates[film.id] = { ...this.filmStates[film.id], watchLater: isWL };
      });
      this.userFilmListService.isWatched(this.auth.loggedUser!, film.id).subscribe(isWatched => {
        this.filmStates[film.id] = { ...this.filmStates[film.id], watched: isWatched };
      });
    });
  }

  toggleFavorite(filmId: number) {
    if (!this.auth.loggedUser) {
      this.toast.show('Veuillez vous connecter', 'Connexion requise', 'warning');
      return;
    }
    const currentState = this.filmStates[filmId]?.favorite || false;
    this.filmStates[filmId] = { ...this.filmStates[filmId], favorite: !currentState };
    this.userFilmListService.toggleFavorite(this.auth.loggedUser, filmId).subscribe({
      next: () => {
        // State already updated optimistically
      },
      error: () => {
        // Revert on error
        this.filmStates[filmId] = { ...this.filmStates[filmId], favorite: currentState };
        this.toast.show('Erreur lors de la mise à jour', 'Erreur', 'danger');
      }
    });
  }

  toggleWatchLater(filmId: number) {
    if (!this.auth.loggedUser) {
      this.toast.show('Veuillez vous connecter', 'Connexion requise', 'warning');
      return;
    }
    const currentState = this.filmStates[filmId]?.watchLater || false;
    this.filmStates[filmId] = { ...this.filmStates[filmId], watchLater: !currentState };
    this.userFilmListService.toggleWatchLater(this.auth.loggedUser, filmId).subscribe({
      next: () => {
        // State already updated optimistically
      },
      error: () => {
        // Revert on error
        this.filmStates[filmId] = { ...this.filmStates[filmId], watchLater: currentState };
        this.toast.show('Erreur lors de la mise à jour', 'Erreur', 'danger');
      }
    });
  }

  toggleWatched(filmId: number) {
    if (!this.auth.loggedUser) {
      this.toast.show('Veuillez vous connecter', 'Connexion requise', 'warning');
      return;
    }
    const currentState = this.filmStates[filmId]?.watched || false;
    this.filmStates[filmId] = { ...this.filmStates[filmId], watched: !currentState };
    this.userFilmListService.toggleWatched(this.auth.loggedUser, filmId).subscribe({
      next: () => {
        // State already updated optimistically
      },
      error: () => {
        // Revert on error
        this.filmStates[filmId] = { ...this.filmStates[filmId], watched: currentState };
        this.toast.show('Erreur lors de la mise à jour', 'Erreur', 'danger');
      }
    });
  }

  isFavorite(filmId: number): boolean {
    return this.filmStates[filmId]?.favorite || false;
  }

  isWatchLater(filmId: number): boolean {
    return this.filmStates[filmId]?.watchLater || false;
  }

  isWatched(filmId: number): boolean {
    return this.filmStates[filmId]?.watched || false;
  }

  trackByFilmId(index: number, film: Film) {
    return film.id;
  }

  getCategoryColorClass(category: string): string {
    const categoryMap: { [key: string]: string } = {
      'Science Fiction': 'bg-primary',
      'Action': 'bg-danger',
      'Crime': 'bg-dark',
      'Drama': 'bg-info',
      'Fantasy': 'bg-warning',
      'Adventure': 'bg-success',
      'Thriller': 'bg-secondary',
      'Comedy': 'bg-warning',
      'Horror': 'bg-dark',
      'Romance': 'bg-danger',
      'Animation': 'bg-primary',
      'Documentary': 'bg-secondary'
    };
    
    // Normalize category name (case-insensitive)
    const normalizedCategory = (category || '').trim();
    const colorClass = categoryMap[normalizedCategory] || 'bg-secondary';
    return colorClass;
  }

  getCategoryBorderClass(category: string): string {
    const categoryMap: { [key: string]: string } = {
      'Science Fiction': 'border-primary',
      'Action': 'border-danger',
      'Crime': 'border-dark',
      'Drama': 'border-info',
      'Fantasy': 'border-warning',
      'Adventure': 'border-success',
      'Thriller': 'border-secondary',
      'Comedy': 'border-warning',
      'Horror': 'border-dark',
      'Romance': 'border-danger',
      'Animation': 'border-primary',
      'Documentary': 'border-secondary'
    };
    
    const normalizedCategory = (category || '').trim();
    const borderClass = categoryMap[normalizedCategory] || 'border-secondary';
    return borderClass;
  }
}
