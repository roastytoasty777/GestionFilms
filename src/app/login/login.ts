import { Component } from '@angular/core';
import { User } from '../model/User';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../service/auth';
import { CommonModule } from '@angular/common';
import { ToastService } from '../ui/toast.service';


@Component({
  selector: 'app-login',
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './login.html',
  styles: ``,
})
export class Login {
  user = new User();
  constructor(private auth: Auth, private router: Router, private toast: ToastService) { }
  erreur = 0;

  onLoggedin() {
    console.log(this.user);
    this.auth.SignIn(this.user).subscribe({
      next: (isValidUser: Boolean) => {
    if (isValidUser) {
      this.toast.show('Connexion réussie', 'Bienvenue', 'success');
      this.router.navigate(['/films']);
      this.erreur = 0;
    } else {
      this.toast.show('Nom d\'utilisateur ou mot de passe incorrect', 'Échec', 'danger');
      this.erreur = 1;
    }
      },
      error: (err) => {
        console.error('Erreur lors de la connexion', err);
        this.toast.show('Erreur lors de la connexion', 'Échec', 'danger');
        this.erreur = 1;
      }
    });
  }

  onLogout(){
    console.log("logout-------1");
    this.auth.logout();
  }
}
