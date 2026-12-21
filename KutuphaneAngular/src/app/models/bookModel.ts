export interface Book {
  bookId: number;
  bookIsbn: string;
  bookName: string;
  bookAuthor: string;
  bookDescription: string;
  categoryId: number;
  publicationDate: Date;
  pageCount: number;
  languageId: number;
  stockQuantity: number;
  avaliableQuantity: number;
  status: boolean;
}
