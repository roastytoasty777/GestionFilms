import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Auth } from '../service/auth';

@Component({
  selector: 'app-profile',
  imports: [CommonModule],
  templateUrl: './profile.html'
})
export class Profile {
  constructor(public auth: Auth) {}
}
