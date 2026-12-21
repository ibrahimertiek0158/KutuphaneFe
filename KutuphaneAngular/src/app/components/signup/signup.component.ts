import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './signup.component.html',
  styleUrl: './signup.component.css',
})
export class SignupComponent {
  signupForm!: FormGroup;
  showPassword: boolean = false;

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private toastrService: ToastrService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.createSignupForm();
  }

  createSignupForm() {
    this.signupForm = this.formBuilder.group({
      firstName: [''],
      lastName: [''],
      email: [''],
      password: [''],
      phoneNumber: [''],
      genderId: [''],
      birthDate: [''],
      educationLevelId: [''],
    });
  }

  signup() {
    if (this.signupForm.valid) {
      const signupModel = Object.assign({}, this.signupForm.value);

      (this.authService.signup(signupModel).subscribe((response) => {
        this.toastrService.success('Kayıt başarılı', 'Başarılı');
        this.router.navigate(['/login']);
      }),
        (responseError: HttpErrorResponse) => {
          this.toastrService.error(
            this.authService.getErrorMessage(responseError),
            'Kayıt Başarısız',
          );
        });
    } else {
      this.toastrService.warning('Lütfen formu eksiksiz doldurunuz.', 'Dikkat');
    }
  }
}
