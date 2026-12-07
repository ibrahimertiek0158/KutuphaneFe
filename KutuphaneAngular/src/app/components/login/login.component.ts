import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
  FormGroup,
  Validators,
  FormBuilder,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private toastrService: ToastrService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.createLoginForm();
  }

  createLoginForm() {
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });
  }

  login() {
    if (this.loginForm.valid) {
      const loginModel = Object.assign({}, this.loginForm.value);

      this.authService.login(loginModel).subscribe({
        next: (response) => {
          this.toastrService.success(
            response.message || 'Giriş başarılı.',
            'Başarılı',
          );
          this.router.navigate(['products']);
        },
        error: (responseError: HttpErrorResponse) => {
          this.toastrService.error(
            this.authService.getErrorMessage(responseError),
            'Giriş başarısız',
          );
        },
      });
    } else {
      this.loginForm.markAllAsTouched();
      this.toastrService.warning(
        'Lütfen e-posta ve parola alanlarını doldurun.',
        'Eksik bilgi',
      );
    }
  }
}
