import { Injectable } from '@angular/core';
import { User } from '../model/User';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Observable, map, switchMap, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  api: string = 'http://localhost:3000/User';

  public loggedUser?:string;
  public isloggedIn: Boolean = false;
  public roles?:string[];

  constructor(private router: Router, private http: HttpClient) { 
    // Load user state from localStorage on initialization
    const storedUser = localStorage.getItem('loggedUser');
    const storedLoginStatus = localStorage.getItem('isloggedIn');
    if (storedUser && storedLoginStatus === 'true') {
      this.loggedUser = storedUser;
      this.isloggedIn = true;
      // Fetch user roles from database
      this.getUserByUsername(storedUser).subscribe(user => {
        if (user) {
          this.roles = user.roles;
        }
      });
    }
  }

  logout() {
    this.isloggedIn= false;
    this.loggedUser = undefined;
    this.roles = undefined;
    localStorage.removeItem('loggedUser');
    localStorage.setItem('isloggedIn',String(this.isloggedIn));
    this.router.navigate(['/login']);
  }

  getAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.api);
  }

  getUserByUsername(username: string): Observable<User | undefined> {
    return this.http.get<User[]>(`${this.api}?username=${username}`).pipe(
      map(users => users.length > 0 ? users[0] : undefined)
    );
  }

  SignIn(user: User): Observable<Boolean> {
    return this.getUserByUsername(user.username).pipe(
      map((dbUser) => {
        if (dbUser && dbUser.password === user.password) {
          this.loggedUser = dbUser.username;
    this.isloggedIn = true;
          this.roles = dbUser.roles;
          localStorage.setItem('loggedUser', this.loggedUser);
          localStorage.setItem('isloggedIn', String(this.isloggedIn));
          return true;
        }
        return false;
      })
    );
  }

  SignUp(user: User): Observable<Boolean> {
    // First check if username already exists
    return this.getUserByUsername(user.username).pipe(
      switchMap((existingUser) => {
        if (existingUser) {
          // Username already exists
          return of(false);
        }
        // Create new user
        const userPayload: Partial<User> = {
          username: user.username,
          password: user.password,
          roles: user.roles || ['USER']
        };
        return this.http.post<User>(this.api, userPayload).pipe(
          map(() => true)
        );
      })
    );
  }

  isAdmin():Boolean{
  if (!this.roles) //this.roles== undefiened
  return false;
  return (this.roles.indexOf('ADMIN') >-1) ;
  ;
  }
}
