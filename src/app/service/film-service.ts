import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Film } from '../model/film';

@Injectable({
  providedIn: 'root',
})
export class FilmService {
  api: string = 'http://localhost:3000/Film';
  constructor(private http:HttpClient) { }

  getAllFilms(): Observable<Film[]> {
    return this.http.get<Film[]>(this.api);
  }

  deleteFilm(id: number) {
    return this.http.delete(`${this.api}/${id}`);
  }

  updateFilm(id: number, film: Film) {
    return this.http.put(`${this.api}/${id}`, film);
  }

  createFilm(film: Partial<Film>) {
    // send only provided fields (no id) so backend can assign an auto-increment id
    return this.http.post<Film>(this.api, film);
  }
}
