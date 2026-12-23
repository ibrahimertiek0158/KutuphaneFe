import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { LoginModel } from '../models/loginModel';
import { ResponseModel } from '../models/responseModel';
import { SingleResponseModel } from '../models/singleResponseModel';
import { LoginTokenModel, TokenModel } from '../models/tokenModel';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { SignupModel } from '../models/signupModel';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  apiUrl = 'https://localhost:44381/api/auth/';
  private isBrowser: boolean;
  private readonly accessTokenKey = 'accessToken';
  private readonly refreshTokenKey = 'refreshToken';
  private readonly accessTokenExpirationKey = 'accessTokenExpiration';

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private httpClient: HttpClient,
    private router: Router,
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  login(loginModel: LoginModel) {
    return this.httpClient
      .post<TokenModel>(this.apiUrl + 'login', loginModel)
      .pipe(tap((response) => this.saveTokens(response)));
  }

  signup(signupModel: SignupModel) {
    return this.httpClient
      .post<
        SingleResponseModel<TokenModel>
      >(this.apiUrl + 'register', signupModel)
      .pipe(tap((response) => this.saveLoginTokens(response.data)));
  }

  isAuthenticated() {
    return !!this.getAccessToken();
  }

  clearTokens(): void {
    if (!this.isBrowser) return;
    localStorage.removeItem(this.accessTokenKey);
    localStorage.removeItem(this.refreshTokenKey);
    localStorage.removeItem(this.accessTokenExpirationKey);
  }

  logOut() {
    const refreshToken = this.getRefreshToken();
    const accessToken = this.getAccessToken();

    if (refreshToken) {
      this.httpClient
        .post<ResponseModel>(
          this.apiUrl + 'logout',
          { refreshToken },
          accessToken
            ? {
                headers: { Authorization: `Bearer ${accessToken}` },
              }
            : {},
        )
        .subscribe({
          error: (error) => console.error('Logout isteği başarısız:', error),
        });
    }

    if (this.isBrowser) {
      localStorage.removeItem(this.accessTokenKey);
      localStorage.removeItem(this.refreshTokenKey);
      localStorage.removeItem(this.accessTokenExpirationKey);
    }
    this.clearTokens();
    this.router.navigate(['/login']);
  }

  refreshToken(): Observable<SingleResponseModel<TokenModel>> {
    const refreshToken = this.getRefreshToken();

    if (!refreshToken) {
      this.logOut();
      return throwError(() => new Error('Refresh token bulunamadı.'));
    }

    return this.httpClient
      .post<
        SingleResponseModel<TokenModel>
      >(this.apiUrl + 'refreshtoken', { refreshToken })
      .pipe(
        tap((response) => this.saveTokens(response.data)),
        catchError((error) => {
          this.logOut();
          return throwError(() => error);
        }),
      );
  }

  saveTokens(tokens: TokenModel): void {
    if (!this.isBrowser) return;

    localStorage.setItem(this.accessTokenKey, tokens.accessToken.token);
    localStorage.setItem(this.refreshTokenKey, tokens.refreshToken.token);
    localStorage.setItem(
      this.accessTokenExpirationKey,
      tokens.accessToken.expiration,
    );
  }

  private saveLoginTokens(tokens: LoginTokenModel): void {
    if (this.isTokenModel(tokens)) {
      this.saveTokens(tokens);
      return;
    }

    if (!this.isBrowser) return;

    localStorage.setItem(this.accessTokenKey, tokens.token);
    localStorage.removeItem(this.refreshTokenKey);
    localStorage.setItem(this.accessTokenExpirationKey, tokens.expiration);
  }

  private isTokenModel(tokens: LoginTokenModel): tokens is TokenModel {
    return (
      !!tokens &&
      !!(tokens as TokenModel).accessToken &&
      !!(tokens as TokenModel).refreshToken
    );
  }

  getErrorMessage(error: HttpErrorResponse): string {
    if (!error) {
      return 'Beklenmeyen bir hata oluştu.';
    }

    if (error.status === 0) {
      return 'Sunucuya bağlanılamadı. Backend adresini ve CORS ayarlarını kontrol edin.';
    }

    const payload = error.error;
    if (typeof payload === 'string' && payload.trim()) {
      return payload;
    }

    if (payload && typeof payload === 'object') {
      if (typeof payload.message === 'string' && payload.message.trim()) {
        return payload.message;
      }

      if (typeof payload.Message === 'string' && payload.Message.trim()) {
        return payload.Message;
      }

      if (Array.isArray(payload.Errors)) {
        const errors: Array<{
          ErrorMessage?: string;
          message?: string;
          Message?: string;
        }> = payload.Errors;
        const messages: string[] = errors
          .map(
            (item) => item.ErrorMessage || item.message || item.Message || '',
          )
          .filter((message) => message.trim().length > 0);
        if (messages.length) {
          return messages.join(' ');
        }
      }

      if (payload.errors && typeof payload.errors === 'object') {
        const messages: string[] = [];
        Object.keys(payload.errors).forEach((key) => {
          const value = payload.errors[key];
          if (Array.isArray(value)) {
            value.forEach((message) => {
              if (typeof message === 'string' && message.trim()) {
                messages.push(message);
              }
            });
          } else if (typeof value === 'string' && value.trim()) {
            messages.push(value);
          }
        });
        if (messages.length) {
          return messages.join(' ');
        }
      }
    }

    if (error.status === 401) {
      return 'E-posta veya parola hatalı.';
    }

    if (error.status >= 500) {
      return 'Sunucuda bir hata oluştu. Lütfen daha sonra tekrar deneyin.';
    }

    return error.statusText || 'Giriş işlemi başarısız.';
  }

  getAccessToken(): string | null {
    if (!this.isBrowser) return null;
    return localStorage.getItem(this.accessTokenKey);
  }

  getRefreshToken(): string | null {
    if (!this.isBrowser) return null;
    return localStorage.getItem(this.refreshTokenKey);
  }

  shouldRefreshToken(): boolean {
    if (!this.isBrowser) return false;

    if (!this.getAccessToken() || !this.getRefreshToken()) {
      return false;
    }

    const expiration = localStorage.getItem(this.accessTokenExpirationKey);
    if (!expiration) {
      return true;
    }

    return Date.now() >= new Date(expiration).getTime() - 5 * 60 * 1000;
  }

  getRoles(): string[] {
    const token = this.getAccessToken();
    if (!token) return [];

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const roleClaim =
        payload[
          'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'
        ] || payload['role'];

      if (!roleClaim) return [];

      return Array.isArray(roleClaim) ? roleClaim : [roleClaim];
    } catch (error) {
      console.error('Token ayrıştırma hatası', error);
      return [];
    }
  }

  getUserName(): string {
    const token = this.getAccessToken();
    if (!token) return '';
    try {
      // Türkçe karakterleri (ğ, ş, ı vb.) hatasız okumak için güvenli çözümleme
      const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join(''),
      );
      const payload = JSON.parse(jsonPayload);
      // .NET'in eklediği Name claim'i
      const nameClaim =
        payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] ||
        payload['name'] ||
        payload['unique_name'];
      return nameClaim || '';
    } catch (error) {
      console.error('Token ayrıştırma hatası', error);
      return '';
    }
  }

  getUserId(): number {
    const token = this.getAccessToken();
    if (!token) return 0;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const idClaim =
        payload[
          'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'
        ] ||
        payload['nameid'] ||
        payload['sub'];
      return idClaim ? Number(idClaim) : 0;
    } catch (error) {
      console.error('User ID çözümlenemedi', error);
      return 0;
    }
  }

  isAdmin(): boolean {
    const roles = this.getRoles();
    return roles.includes('admin');
  }

  hasRole(rolename: string): boolean {
    const roles = this.getRoles();
    return roles.some((role) => role.toLowerCase() === rolename.toLowerCase());
  }

  canAddProduct(): boolean {
    return this.isAdmin() || this.hasRole('product.add');
  }

  canUpdateProduct(): boolean {
    return this.isAdmin() || this.hasRole('product.update');
  }

  canDeleteProduct(): boolean {
    return this.isAdmin() || this.hasRole('product.delete');
  }

  canAddCategory(): boolean {
    return this.isAdmin() || this.hasRole('category.add');
  }

  canUpdateCategory(): boolean {
    return this.isAdmin() || this.hasRole('category.update');
  }

  canDeleteCategory(): boolean {
    return this.isAdmin() || this.hasRole('category.delete');
  }

  canAddImage(): boolean {
    return this.isAdmin() || this.hasRole('image.add');
  }

  canUpdateImage(): boolean {
    return this.isAdmin() || this.hasRole('image.update');
  }

  canDeleteImage(): boolean {
    return this.isAdmin() || this.hasRole('image.delete');
  }

  canAddCustomer(): boolean {
    return this.isAdmin() || this.hasRole('customer.add');
  }

  canUpdateCustomer(): boolean {
    return this.isAdmin() || this.hasRole('customer.update');
  }

  canDeleteCustomer(): boolean {
    return this.isAdmin() || this.hasRole('customer.delete');
  }

  canAddEmployee(): boolean {
    return this.isAdmin() || this.hasRole('employee.add');
  }

  canUpdateEmployee(): boolean {
    return this.isAdmin() || this.hasRole('employee.update');
  }

  canDeleteEmployee(): boolean {
    return this.isAdmin() || this.hasRole('employee.delete');
  }

  canAddOrder(): boolean {
    return this.isAdmin() || this.hasRole('order.add');
  }

  canUpdateOrder(): boolean {
    return this.isAdmin() || this.hasRole('order.update');
  }

  canDeleteOrder(): boolean {
    return this.isAdmin() || this.hasRole('order.delete');
  }

  canAddOrderDetail(): boolean {
    return this.isAdmin() || this.hasRole('orderDetail.add');
  }

  canUpdateOrderDetail(): boolean {
    return this.isAdmin() || this.hasRole('orderDetail.update');
  }

  canDeleteOrderDetail(): boolean {
    return this.isAdmin() || this.hasRole('orderDetail.delete');
  }

  canAddUser(): boolean {
    return this.isAdmin() || this.hasRole('user.add');
  }

  canUpdateUser(): boolean {
    return this.isAdmin() || this.hasRole('user.update');
  }

  canDeleteUser(): boolean {
    return this.isAdmin() || this.hasRole('user.delete');
  }

  canAddUserClaim(): boolean {
    return this.isAdmin() || this.hasRole('userClaim.add');
  }

  canUpdateUserClaim(): boolean {
    return this.isAdmin() || this.hasRole('userClaim.update');
  }

  canDeleteUserClaim(): boolean {
    return this.isAdmin() || this.hasRole('userClaim.delete');
  }

  canAddRole(): boolean {
    return this.isAdmin() || this.hasRole('role.add');
  }

  canUpdateRole(): boolean {
    return this.isAdmin() || this.hasRole('role.update');
  }

  canDeleteRole(): boolean {
    return this.isAdmin() || this.hasRole('role.delete');
  }

  canAddRoleClaim(): boolean {
    return this.isAdmin() || this.hasRole('roleClaim.add');
  }

  canUpdateRoleClaim(): boolean {
    return this.isAdmin() || this.hasRole('roleClaim.update');
  }

  canDeleteRoleClaim(): boolean {
    return this.isAdmin() || this.hasRole('roleClaim.delete');
  }

  canAddUserImage(): boolean {
    return this.isAdmin() || this.hasRole('userImage.add');
  }

  canUpdateUserImage(): boolean {
    return this.isAdmin() || this.hasRole('userImage.update');
  }

  canDeleteUserImage(): boolean {
    return this.isAdmin() || this.hasRole('userImage.delete');
  }
}
