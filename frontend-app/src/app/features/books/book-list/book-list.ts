import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookService } from '../../../service/book.service'; 
import { Book } from '../../../models/book.model';
import { NgForm } from '@angular/forms';

@Component({
  selector: 'app-book-management-system',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './book-list.html',
  styleUrl: './book-list.css'
})
export class BookManagerComponent implements OnInit {
  // array to books fetched from backend
  books: Book[] = [];
  //representing the current book in the form
  currentBook: Book = this.getEmptyBook();
  //flag to determine if we are in edit mode or add mode
  isEditMode = false;
  pending = false; //managin api call state to prevent multiple submissions

  constructor(private bookService: BookService) {}

  ngOnInit(): void {
    this.refreshList(); //load books when component initializes
  }
  //fetches books from backend and updates the local list
  refreshList() {
    this.bookService.getBooks().subscribe((data: Book[]) => this.books = data);
  }
  //orm submission for Add or Update
  onSubmit(form: NgForm) {     
    if (this.pending) return;
    this.pending = true;
    //Create a copy of the current book 
    const bookToSave = { ...this.currentBook };
     // Update books
    if (this.isEditMode) {
      const bookId = this.currentBook.id!;
       // Find index of book being edited
      const index = this.books.findIndex(b => b.id === bookId);
      if (index === -1) {
        this.pending = false;
        return;
      }
      // Optimistically update the book in the list
      const original = { ...this.books[index] };
      this.books[index] = { ...bookToSave };
    // Call backend API to update book
      this.bookService.updateBook(bookId, bookToSave).subscribe({
        next: (serverBook) => {
          this.books[index] = serverBook;
          this.resetForm(form);        
          this.pending = false;
        },
        error: () => {
          this.books[index] = original;
          this.pending = false;
          alert('Update failed – changes reverted.');
        }
      });
    } else {
      // Add new book
      const tempId = Math.max(0, ...this.books.map(b => b.id || 0)) + 1;
      const optimistic = { ...bookToSave, id: tempId };

      this.books = [...this.books, optimistic];
      // Send book to backend
      this.bookService.addBook(bookToSave).subscribe({
        next: (serverBook) => {
          // Replace temporary book with server response
          const idx = this.books.findIndex(b => b.id === tempId);
          if (idx !== -1) this.books[idx] = serverBook;

          this.resetForm(form);        
          this.pending = false;
        },
        error: () => {
          this.books = this.books.filter(b => b.id !== tempId);
          this.pending = false;
          alert('Failed to add book.');
        }
      });
    }
  }
  // Load selected book into form for editing
  editBook(book: Book) {
    // Copy book data to form model
    this.currentBook = { ...book };
    if (book.publicationDate) {
      this.currentBook.publicationDate = book.publicationDate.split('T')[0];
    }
    this.isEditMode = true;
  }
  // Delete a book from the list
  deleteBook(id: number) {
    // Prevent multiple delete requests
    if (this.pending) return;
    if (!confirm('Are you sure you want to delete this book?')) return;

    this.pending = true;
    // Backup current list for rollback
    const oldBooks = [...this.books];
    this.books = this.books.filter(b => b.id !== id);
    // Call backend delete API
    this.bookService.deleteBook(id).subscribe({
      next: () => {
        this.pending = false;
      },
      error: () => {
        this.books = oldBooks;
        this.pending = false;
        alert('Delete failed');
      }
    });
  }

  resetForm(form: NgForm) {
    this.currentBook = this.getEmptyBook();
    this.isEditMode = false;
    this.pending = false;

    form.reset(this.currentBook);   
  }

  private getEmptyBook(): Book {
    return {
      id: 0,
      title: '',
      author: '',
      isbn: '',
      publicationDate: ''
    }
  }
}