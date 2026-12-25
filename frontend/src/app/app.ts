import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../environments/environment';

interface SummarizeResponse {
  title: string;
  url: string;
  summary: string;
}

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly http = inject(HttpClient);

  url = '';
  loading = signal(false);
  error = signal('');
  result = signal<SummarizeResponse | null>(null);

  async onSummarize(): Promise<void> {
    const trimmedUrl = this.url.trim();
    if (!trimmedUrl || this.loading()) return;

    this.loading.set(true);
    this.error.set('');
    this.result.set(null);

    try {
      const data = await firstValueFrom(
        this.http.post<SummarizeResponse>(`${environment.apiUrl}/api/summarize`, {
          url: trimmedUrl,
        })
      );
      this.result.set(data);
    } catch (err: unknown) {
      const apiMessage =
        (err as { error?: { error?: string }; message?: string })?.error?.error ||
        (err as { message?: string })?.message ||
        'Failed to connect to the backend server.';
      this.error.set(apiMessage);
    } finally {
      this.loading.set(false);
    }
  }

  summaryLines(summary: string): string[] {
    return summary
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  }
}
