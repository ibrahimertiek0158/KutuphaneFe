import { Component, OnInit } from '@angular/core';
import { Book } from '../../models/bookModel';
import { BookService } from '../../services/book.service';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit {
  books: Book[] = [];
  filteredBooks: Book[] = [];
  dataLoaded = false;
  userId: number = 0;

  constructor(
    private bookService: BookService,
    private activatedRoute: ActivatedRoute,
    private toastrService: ToastrService,
    private authService: AuthService,
  ) {}

  isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  ngOnInit(): void {
    this.getAllBooks();
  }
  filterBooks(): void {
    this.filteredBooks = this.books;
  }

  getAllBooks(): void {
    this.bookService.getBookByCategory().subscribe((response) => {
      this.books = response.data;
      this.filteredBooks = this.books;
      this.dataLoaded = true;
    });
  }
}
