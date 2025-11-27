import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { FilmService } from '../service/film-service';
import { Film } from '../model/film';
import { ToastService } from '../ui/toast.service';
import { LoadingService } from '../ui/loading.service';

@Component({
  selector: 'app-add-film',
  imports: [CommonModule, FormsModule],
  templateUrl: './add-film.html',
})
export class AddFilm {
  film: Film = new Film();
  constructor(private fs: FilmService, private router: Router, private toast: ToastService, public loading: LoadingService) {}
  save() {
    if (!this.film.title || !this.film.director || !this.film.year || !this.film.category) {
      this.toast.show('Veuillez remplir tous les champs', 'Champs requis', 'warning');
      return;
    }
    const payload: Partial<Film> = {
      title: this.film.title,
      director: this.film.director,
      year: this.film.year,
      category: this.film.category,
      imageUrl: this.film.imageUrl,
    };
    this.loading.start();
    this.fs.createFilm(payload).subscribe(() => {
      this.loading.stop();
      this.toast.show('Le film a été créé avec succès.', 'Créé', 'success');
      this.router.navigate(['/films']);
    }, (err) => {
      console.error('Erreur lors de la création du film', err);
      this.loading.stop();
      this.toast.show('La création a échoué. Voir la console pour les détails.', 'Erreur', 'danger');
    });
  }
  cancel() {
    this.router.navigate(['/films']);
  }
}
