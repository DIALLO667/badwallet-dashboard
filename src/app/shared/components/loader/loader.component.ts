import { Component, input } from '@angular/core';

@Component({
  selector: 'app-loader',
  standalone: true,
  template: `
    @if (visible()) {
      <div class="loader-wrap" [class.loader-wrap--overlay]="overlay()">
        <div class="spinner"></div>
        @if (label()) {
          <p class="loader-label">{{ label() }}</p>
        }
      </div>
    }
  `,
  styleUrl: './loader.component.scss',
})
export class LoaderComponent {
  visible = input<boolean>(false);
  overlay = input<boolean>(false);
  label = input<string>('');
}
