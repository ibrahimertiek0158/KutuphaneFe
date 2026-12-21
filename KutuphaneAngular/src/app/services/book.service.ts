import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ListResponseModel } from '../models/listResponseModel';
import { Book } from '../models/bookModel';

@Injectable({
  providedIn: 'root',
})
export class BookService {
  apiUrl = 'https://localhost:44381/api/Books/';

  constructor(private httpClient: HttpClient) {}

  getAllBooks(): Observable<ListResponseModel<Book>> {
    return this.httpClient.get<ListResponseModel<Book>>(this.apiUrl + 'getall');
  }

  getBookById(): Observable<Book> {
    return this.httpClient.get<Book>(this.apiUrl + 'getbyid');
  }
  getBookByCategory(): Observable<ListResponseModel<Book>> {
    return this.httpClient.get<ListResponseModel<Book>>(
      this.apiUrl + 'getbycategory',
    );
  }

  addBook(): Observable<ListResponseModel<Book>> {
    return this.httpClient.get<ListResponseModel<Book>>(this.apiUrl + 'add');
  }
  updateBook(): Observable<ListResponseModel<Book>> {
    return this.httpClient.get<ListResponseModel<Book>>(this.apiUrl + 'update');
  }
  deleteBook(): Observable<ListResponseModel<Book>> {
    return this.httpClient.get<ListResponseModel<Book>>(this.apiUrl + 'delete');
  }
}
