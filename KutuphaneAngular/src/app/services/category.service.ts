import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ListResponseModel } from '../models/listResponseModel';
import { Category } from '../models/category';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  apiUrl = 'https://localhost:44381/api/categories/';

  constructor(private httpClient: HttpClient) {}

  getCategories(): Observable<ListResponseModel<Category>> {
    return this.httpClient.get<ListResponseModel<Category>>(
      this.apiUrl + 'getall',
    );
  }
  getbyId(categoryId: number): Observable<Category> {
    return this.httpClient.get<Category>(
      this.apiUrl + 'getbyid?id=' + categoryId,
    );
  }

  add(category: Category): Observable<Category> {
    return this.httpClient.post<Category>(this.apiUrl + 'add', category);
  }

  update(category: Category): Observable<Category> {
    return this.httpClient.put<Category>(this.apiUrl + 'update', category);
  }
  delete(categoryId: number): Observable<void> {
    return this.httpClient.delete<void>(this.apiUrl + 'delete' + categoryId);
  }
}
