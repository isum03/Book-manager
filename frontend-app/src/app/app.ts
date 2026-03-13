import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router'; // 
import { BookManagerComponent } from './features/books/book-list/book-list';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, BookManagerComponent], 
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('frontend-app');
}