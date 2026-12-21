import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ListResponseModel } from '../models/listResponseModel';
import { User } from '../models/user';
import { get } from 'http';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  apiUrl = 'https://localhost:44381/api/Users/';

  constructor(private httpClient: HttpClient) {}

  addUser(): Observable<ListResponseModel<User>> {
    return this.httpClient.get<ListResponseModel<User>>(this.apiUrl + 'add');
  }

  updateUser(): Observable<ListResponseModel<User>> {
    return this.httpClient.get<ListResponseModel<User>>(this.apiUrl + 'update');
  }

  deleteUser(): Observable<ListResponseModel<User>> {
    return this.httpClient.get<ListResponseModel<User>>(this.apiUrl + 'delete');
  }
  getAllUsers(): Observable<ListResponseModel<User>> {
    return this.httpClient.get<ListResponseModel<User>>(this.apiUrl + 'getall');
  }
  getUserById(): Observable<User> {
    return this.httpClient.get<User>(this.apiUrl + 'getbyid');
  }
  getUserBySearch(): Observable<ListResponseModel<User>> {
    return this.httpClient.get<ListResponseModel<User>>(
      this.apiUrl + 'getuser',
    );
  }

  getClaimsByUserId(): Observable<ListResponseModel<User>> {
    return this.httpClient.get<ListResponseModel<User>>(
      this.apiUrl + 'getclaimsbyuserid',
    );
  }

  getAllClaims(): Observable<ListResponseModel<User>> {
    return this.httpClient.get<ListResponseModel<User>>(
      this.apiUrl + 'getallclaims',
    );
  }

  addUserClaim(): Observable<ListResponseModel<User>> {
    return this.httpClient.get<ListResponseModel<User>>(
      this.apiUrl + 'adduserclaim',
    );
  }

  deleteUserClaim(): Observable<ListResponseModel<User>> {
    return this.httpClient.get<ListResponseModel<User>>(
      this.apiUrl + 'deleteuserclaim',
    );
  }

  updateUserClaim(): Observable<ListResponseModel<User>> {
    return this.httpClient.get<ListResponseModel<User>>(
      this.apiUrl + 'updateuserclaim',
    );
  }

  getUserByEmail(): Observable<User> {
    return this.httpClient.get<User>(this.apiUrl + 'getbyemail');
  }

  getUserByName(): Observable<ListResponseModel<User>> {
    return this.httpClient.get<ListResponseModel<User>>(
      this.apiUrl + 'getbyname',
    );
  }
}
