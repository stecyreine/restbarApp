import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
} from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { NgOptimizedImage } from '@angular/common';
import { AuthService } from '../../../../core/services/auth.service';
import { LoginFormComponent } from '../../components/login-form/login-form';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrl: './login.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, NgOptimizedImage, LoginFormComponent],
})
export class LoginComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly isLoading = this.authService.isLoading;
  readonly error = signal<string | null>(null);

  onLogin(credentials: { email: string; password: string }): void {
    this.error.set(null);

    this.authService.login(credentials).subscribe({
      next: (response) => {
        const returnUrl = this.route.snapshot.queryParams['returnUrl'];
        const redirectUrl =
          returnUrl ||
          this.authService.getRedirectUrlForRole(response.user.role);
        this.router.navigateByUrl(redirectUrl);
      },
      error: (err) => {
        this.error.set(err.message || 'Identifiants incorrects');
      },
    });
  }
}
