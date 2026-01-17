/**
 * Chat Component
 * Q&A interface for asking questions about the codebase
 */

import { Component, Input, OnInit } from '@angular/core';
import { ApiService, QueryRequest, QueryResponse, CodeChunk } from '../../services/api.service';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  sources?: CodeChunk[];
  visualization?: any;
  timestamp: Date;
}

@Component({
  selector: 'app-chat',
  template: `
    <div class="chat-container">
      <!-- Chat Header -->
      <mat-card class="chat-header">
        <div class="header-content">
          <div>
            <h2>💬 Ask About Your Code</h2>
            <p>Project: <strong>{{ projectId }}</strong></p>
          </div>
          
          <mat-form-field appearance="outline" class="strategy-select">
            <mat-label>Retrieval Strategy</mat-label>
            <mat-select [(ngModel)]="retrievalStrategy">
              <mat-option value="basic">Basic</mat-option>
              <mat-option value="hybrid">Hybrid</mat-option>
              <mat-option value="reranked">Re-ranked</mat-option>
              <mat-option value="multi_query">Multi-Query</mat-option>
            </mat-select>
          </mat-form-field>
        </div>
      </mat-card>

      <!-- Messages Area -->
      <div class="messages-container" #messagesContainer>
        <div *ngFor="let message of messages" 
             class="message"
             [class.user-message]="message.role === 'user'"
             [class.assistant-message]="message.role === 'assistant'">
          
          <!-- User Message -->
          <div *ngIf="message.role === 'user'" class="message-bubble user-bubble">
            <mat-icon>person</mat-icon>
            <div class="message-content">
              {{ message.content }}
            </div>
          </div>

          <!-- Assistant Message -->
          <div *ngIf="message.role === 'assistant'" class="message-bubble assistant-bubble">
            <mat-icon>smart_toy</mat-icon>
            <div class="message-content">
              <div [innerHTML]="formatMarkdown(message.content)"></div>

              <!-- Sources -->
              <div *ngIf="message.sources && message.sources.length > 0" class="sources-section">
                <h4>📄 Sources ({{ message.sources.length }})</h4>
                
                <mat-accordion>
                  <mat-expansion-panel *ngFor="let source of message.sources; let i = index">
                    <mat-expansion-panel-header>
                      <mat-panel-title>
                        <mat-icon class="source-icon">code</mat-icon>
                        {{ getFileName(source.file_path) }}
                        <span class="confidence-badge">{{ (source.confidence_score * 100).toFixed(0) }}%</span>
                      </mat-panel-title>
                      <mat-panel-description>
                        Lines {{ source.line_start }}-{{ source.line_end }} • {{ source.language }}
                      </mat-panel-description>
                    </mat-expansion-panel-header>

                    <div class="source-content">
                      <pre><code>{{ source.content }}</code></pre>
                    </div>
                  </mat-expansion-panel>
                </mat-accordion>
              </div>

              <!-- Visualization -->
              <div *ngIf="message.visualization" class="visualization-section">
                <app-visualization [data]="message.visualization"></app-visualization>
              </div>
            </div>
          </div>
        </div>

        <!-- Loading Indicator -->
        <div *ngIf="loading" class="loading-message">
          <mat-spinner diameter="30"></mat-spinner>
          <span>Analyzing code...</span>
        </div>
      </div>

      <!-- Input Area -->
      <mat-card class="input-area">
        <div class="input-container">
          <mat-form-field appearance="outline" class="question-input">
            <mat-label>Ask a question...</mat-label>
            <textarea matInput
                      [(ngModel)]="currentQuestion"
                      (keydown.enter)="onEnter($event)"
                      rows="2"
                      placeholder="e.g., How does authentication work?"></textarea>
          </mat-form-field>

          <button mat-fab
                  color="primary"
                  [disabled]="!canSend()"
                  (click)="sendQuestion()"
                  matTooltip="Send question">
            <mat-icon>send</mat-icon>
          </button>
        </div>

        <!-- Sample Questions -->
        <div class="sample-questions" *ngIf="messages.length === 0">
          <p><strong>Try asking:</strong></p>
          <mat-chip-listbox>
            <mat-chip (click)="askSample(q)" *ngFor="let q of sampleQuestions">
              {{ q }}
            </mat-chip>
          </mat-chip-listbox>
        </div>
      </mat-card>
    </div>
  `,
  styles: [`
    .chat-container {
      max-width: 1200px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      height: calc(100vh - 200px);
    }

    .chat-header {
      margin-bottom: 16px;
      padding: 16px 24px;
    }

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .header-content h2 {
      margin: 0 0 8px 0;
      color: #333;
    }

    .header-content p {
      margin: 0;
      color: #666;
    }

    .strategy-select {
      width: 200px;
    }

    .messages-container {
      flex: 1;
      overflow-y: auto;
      padding: 24px;
      background: rgba(255,255,255,0.5);
      border-radius: 12px;
      margin-bottom: 16px;
    }

    .message {
      margin-bottom: 24px;
      animation: fadeIn 0.3s ease-out;
    }

    .message-bubble {
      display: flex;
      gap: 12px;
      max-width: 85%;
    }

    .user-bubble {
      margin-left: auto;
      flex-direction: row-reverse;
    }

    .user-bubble .message-content {
      background: #3f51b5;
      color: white;
      border-radius: 18px 18px 4px 18px;
    }

    .assistant-bubble .message-content {
      background: white;
      border-radius: 18px 18px 18px 4px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    .message-content {
      padding: 16px 20px;
      flex: 1;
    }

    .message-bubble mat-icon {
      width: 40px;
      height: 40px;
      font-size: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f5f5f5;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .sources-section {
      margin-top: 24px;
      padding-top: 16px;
      border-top: 1px solid #eee;
    }

    .sources-section h4 {
      margin: 0 0 12px 0;
      color: #555;
    }

    .source-icon {
      width: 20px;
      height: 20px;
      font-size: 16px;
      margin-right: 8px;
    }

    .confidence-badge {
      margin-left: auto;
      background: #4caf50;
      color: white;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: bold;
    }

    .source-content pre {
      margin: 0;
      font-size: 13px;
      max-height: 300px;
      overflow-y: auto;
    }

    .visualization-section {
      margin-top: 16px;
    }

    .loading-message {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    .input-area {
      padding: 16px 24px;
    }

    .input-container {
      display: flex;
      gap: 16px;
      align-items: flex-end;
    }

    .question-input {
      flex: 1;
    }

    .sample-questions {
      margin-top: 16px;
    }

    .sample-questions p {
      margin: 0 0 8px 0;
      color: #666;
      font-size: 14px;
    }

    .sample-questions mat-chip {
      cursor: pointer;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class ChatComponent implements OnInit {
  @Input() projectId!: string;

  messages: ChatMessage[] = [];
  currentQuestion = '';
  loading = false;
  retrievalStrategy = 'hybrid';

  sampleQuestions = [
    'How does authentication work?',
    'Where is the database connection configured?',
    'Show me all API endpoints',
    'Explain the main application flow'
  ];

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    // Welcome message
    this.messages.push({
      role: 'assistant',
      content: '👋 Hello! I\'m ready to answer questions about your codebase. What would you like to know?',
      timestamp: new Date()
    });
  }

  canSend(): boolean {
    return this.currentQuestion.trim().length > 0 && !this.loading;
  }

  onEnter(event: any) {
    if (event.shiftKey) {
      return; // Allow new line with Shift+Enter
    }
    event.preventDefault();
    this.sendQuestion();
  }

  askSample(question: string) {
    this.currentQuestion = question;
    this.sendQuestion();
  }

  sendQuestion() {
    if (!this.canSend()) return;

    const question = this.currentQuestion.trim();
    this.currentQuestion = '';

    // Add user message
    this.messages.push({
      role: 'user',
      content: question,
      timestamp: new Date()
    });

    this.loading = true;

    const request: QueryRequest = {
      question,
      project_id: this.projectId,
      retrieval_strategy: this.retrievalStrategy,
      max_results: 5,
      include_visualization: true
    };

    this.apiService.queryCodebase(request).subscribe({
      next: (response: QueryResponse) => {
        this.loading = false;
        
        this.messages.push({
          role: 'assistant',
          content: response.answer,
          sources: response.sources,
          visualization: response.visualization,
          timestamp: new Date()
        });

        this.scrollToBottom();
      },
      error: (error) => {
        this.loading = false;
        
        this.messages.push({
          role: 'assistant',
          content: '❌ Sorry, I encountered an error: ' + error.message,
          timestamp: new Date()
        });
      }
    });
  }

  getFileName(path: string): string {
    return path.split('/').pop() || path;
  }

  formatMarkdown(text: string): string {
    // Simple markdown formatting
    return text
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
  }

  scrollToBottom() {
    setTimeout(() => {
      const container = document.querySelector('.messages-container');
      if (container) {
        container.scrollTop = container.scrollHeight;
      }
    }, 100);
  }
}
