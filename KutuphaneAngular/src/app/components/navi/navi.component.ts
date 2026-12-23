import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navi',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navi.component.html',
  styleUrl: './navi.component.css',
})
export class NaviComponent {
  constructor(
    private router: Router,
    private authService: AuthService,
  ) {}

  ngOnInit(): void {}

  isLoggedIn(): boolean {
    return this.authService.isAuthenticated();
  }

  isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  logOut(): void {
    this.authService.logOut();
    this.router.navigate(['/login']);
  }

  getUserName(): string {
    return this.authService.getUserName();
  }
}
