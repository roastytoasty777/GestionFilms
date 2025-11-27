import { Component } from '@angular/core';
import { User } from '../model/User';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../service/auth';
import { CommonModule } from '@angular/common';
import { ToastService } from '../ui/toast.service';


@Component({
  selector: 'app-register',
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './register.html',
  styles: ``,
})
export class Register {
  user = new User();
  confirmPassword: string = '';
  erreur = 0;
  erreurMessage: string = '';

  constructor(private auth: Auth, private router: Router, private toast: ToastService) { }

  onRegister() {
    // Validation
    if (!this.user.username || !this.user.password || !this.confirmPassword) {
      this.erreur = 1;
      this.erreurMessage = 'Veuillez remplir tous les champs';
      this.toast.show('Veuillez remplir tous les champs', 'Erreur', 'danger');
      return;
    }

    if (this.user.password !== this.confirmPassword) {
      this.erreur = 1;
      this.erreurMessage = 'Les mots de passe ne correspondent pas';
      this.toast.show('Les mots de passe ne correspondent pas', 'Erreur', 'danger');
      return;
    }

    if (this.user.password.length < 3) {
      this.erreur = 1;
      this.erreurMessage = 'Le mot de passe doit contenir au moins 3 caractères';
      this.toast.show('Le mot de passe doit contenir au moins 3 caractères', 'Erreur', 'danger');
      return;
    }

    // Set default role as USER
    this.user.roles = ['USER'];

    // Attempt to register
    this.auth.SignUp(this.user).subscribe({
      next: (isRegistered: Boolean) => {
        if (isRegistered) {
          this.toast.show('Inscription réussie', 'Bienvenue', 'success');
          this.router.navigate(['/login']);
          this.erreur = 0;
        } else {
          this.erreur = 1;
          this.erreurMessage = 'Ce nom d\'utilisateur existe déjà';
          this.toast.show('Ce nom d\'utilisateur existe déjà', 'Erreur', 'danger');
        }
      },
      error: (err) => {
        console.error('Erreur lors de l\'inscription', err);
        this.erreur = 1;
        this.erreurMessage = 'Erreur lors de l\'inscription';
        this.toast.show('Erreur lors de l\'inscription', 'Erreur', 'danger');
      }
    });
  }
}

