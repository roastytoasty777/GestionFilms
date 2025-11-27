import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, switchMap, of } from 'rxjs';
import { UserFilmList } from '../model/UserFilmList';

@Injectable({
  providedIn: 'root',
})
export class UserFilmListService {
  api: string = 'http://localhost:3000/UserFilmList';

  constructor(private http: HttpClient) {}

  getUserFilmList(username: string): Observable<UserFilmList | null> {
    return this.http.get<UserFilmList[]>(`${this.api}?username=${username}`).pipe(
      map(lists => lists.length > 0 ? lists[0] : null)
    );
  }

  createOrUpdateUserFilmList(username: string, list: Partial<UserFilmList>): Observable<UserFilmList> {
    return this.getUserFilmList(username).pipe(
      switchMap(existingList => {
        if (existingList) {
          // Update existing list
          const updatedList = { ...existingList, ...list };
          return this.http.put<UserFilmList>(`${this.api}/${existingList.id}`, updatedList);
        } else {
          // Create new list
          const newList: UserFilmList = {
            username: username,
            favorites: list.favorites || [],
            watchLater: list.watchLater || [],
            watched: list.watched || []
          };
          return this.http.post<UserFilmList>(this.api, newList);
        }
      })
    );
  }

  toggleFavorite(username: string, filmId: number): Observable<UserFilmList> {
    return this.getUserFilmList(username).pipe(
      switchMap(list => {
        const favorites = list?.favorites || [];
        const index = favorites.indexOf(filmId);
        
        if (index > -1) {
          // Remove from favorites
          favorites.splice(index, 1);
        } else {
          // Add to favorites
          favorites.push(filmId);
        }

        return this.createOrUpdateUserFilmList(username, { favorites });
      })
    );
  }

  toggleWatchLater(username: string, filmId: number): Observable<UserFilmList> {
    return this.getUserFilmList(username).pipe(
      switchMap(list => {
        const watchLater = list?.watchLater || [];
        const index = watchLater.indexOf(filmId);
        
        if (index > -1) {
          // Remove from watch later
          watchLater.splice(index, 1);
        } else {
          // Add to watch later
          watchLater.push(filmId);
        }

        return this.createOrUpdateUserFilmList(username, { watchLater });
      })
    );
  }

  toggleWatched(username: string, filmId: number): Observable<UserFilmList> {
    return this.getUserFilmList(username).pipe(
      switchMap(list => {
        const watched = list?.watched || [];
        const index = watched.indexOf(filmId);
        
        if (index > -1) {
          // Remove from watched
          watched.splice(index, 1);
        } else {
          // Add to watched
          watched.push(filmId);
        }

        return this.createOrUpdateUserFilmList(username, { watched });
      })
    );
  }

  isFavorite(username: string, filmId: number): Observable<boolean> {
    return this.getUserFilmList(username).pipe(
      map(list => list?.favorites?.includes(filmId) || false)
    );
  }

  isWatchLater(username: string, filmId: number): Observable<boolean> {
    return this.getUserFilmList(username).pipe(
      map(list => list?.watchLater?.includes(filmId) || false)
    );
  }

  isWatched(username: string, filmId: number): Observable<boolean> {
    return this.getUserFilmList(username).pipe(
      map(list => list?.watched?.includes(filmId) || false)
    );
  }
}

