/**
 * Modern Chat Component with Professional UI
 */

import { Component, Input, OnInit, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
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
    <div class="chat-wrapper">
      <!-- Chat Header with Project Info & Strategy -->
      <div class="chat-header">
        <div class="header-left">
          <div class="project-badge">
            <mat-icon>folder_open</mat-icon>
            <span>{{ projectId }}</span>
          </div>
        </div>
        <mat-form-field appearance="outline" class="strategy-selector">
          <mat-label>Strategy</mat-label>
          <mat-select [(ngModel)]="retrievalStrategy">
            <mat-option value="basic">
              <mat-icon>search</mat-icon>
              Basic Search
            </mat-option>
            <mat-option value="hybrid">
              <mat-icon>auto_awesome</mat-icon>
              Hybrid (Recommended)
            </mat-option>
            <mat-option value="reranked">
              <mat-icon>sort</mat-icon>
              Re-ranked
            </mat-option>
            <mat-option value="multi_query">
              <mat-icon>workspaces</mat-icon>
              Multi-Query
            </mat-option>
          </mat-select>
        </mat-form-field>
      </div>

      <!-- Messages Container -->
      <div class="messages-area" #messagesContainer>
        <!-- Welcome Message -->
        <div class="welcome-card" *ngIf="messages.length <= 1">
          <div class="welcome-icon">
            <mat-icon>psychology</mat-icon>
          </div>
          <h3>Ready to Explore Your Code</h3>
          <p>Ask me anything about your codebase. I can help you understand functions, find implementations, explain architecture, and more.</p>
          
          <div class="quick-questions">
            <button mat-stroked-button *ngFor="let q of sampleQuestions" (click)="askSample(q)">
              <mat-icon>lightbulb</mat-icon>
              {{ q }}
            </button>
          </div>
        </div>

        <!-- Chat Messages -->
        <div *ngFor="let message of messages.slice(1)" class="message-wrapper">
          <!-- User Message -->
          <div *ngIf="message.role === 'user'" class="message user-message">
            <div class="message-avatar user-avatar">
              <mat-icon>person</mat-icon>
            </div>
            <div class="message-bubble">
              <div class="message-text">{{ message.content }}</div>
              <div class="message-time">{{ formatTime(message.timestamp) }}</div>
            </div>
          </div>

          <!-- Assistant Message -->
          <div *ngIf="message.role === 'assistant'" class="message assistant-message">
            <div class="message-avatar assistant-avatar">
              <mat-icon>smart_toy</mat-icon>
            </div>
            <div class="message-bubble">
              <div class="message-text" [innerHTML]="formatMarkdown(message.content)"></div>

              <!-- Visualization -->
              <div *ngIf="message.visualization" class="visualization-container">
                <app-visualization [data]="message.visualization" [sources]="message.sources || []"></app-visualization>
              </div>

              <div class="message-time">{{ formatTime(message.timestamp) }}</div>
            </div>
          </div>
        </div>

        <!-- Loading Indicator -->
        <div *ngIf="loading" class="message assistant-message">
          <div class="message-avatar assistant-avatar">
            <mat-icon>smart_toy</mat-icon>
          </div>
          <div class="message-bubble loading-bubble">
            <div class="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
            <span class="loading-text">Analyzing your code...</span>
          </div>
        </div>
      </div>

      <!-- Input Area -->
      <div class="input-section">
        <div class="input-wrapper">
          <mat-form-field appearance="outline" class="question-field">
            <textarea matInput
                      [(ngModel)]="currentQuestion"
                      (keydown.enter)="onEnter($event)"
                      rows="1"
                      cdkTextareaAutosize
                      cdkAutosizeMinRows="1"
                      cdkAutosizeMaxRows="4"
                      placeholder="Ask a question about your codebase..."></textarea>
          </mat-form-field>
          <button mat-fab
                  color="primary"
                  [disabled]="!canSend()"
                  (click)="sendQuestion()"
                  class="send-button"
                  matTooltip="Send (Enter)">
            <mat-icon>send</mat-icon>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .chat-wrapper {
      display: flex;
      flex-direction: column;
      height: calc(100vh - 180px);
      max-width: 1200px;
      margin: 0 auto;
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border-radius: 20px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
      overflow: hidden;
    }

    .chat-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 28px;
      background: white;
      border-bottom: 1px solid #E5E7EB;
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .project-badge {
      display: flex;
      align-items: center;
      gap: 8px;
      background: #F3F4F6;
      padding: 8px 16px;
      border-radius: 8px;
      font-weight: 600;
      color: #374151;
      font-size: 14px;
    }

    .project-badge mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
      color: #6B7280;
    }

    .strategy-selector {
      width: 220px;
    }

    .messages-area {
      flex: 1;
      overflow-y: auto;
      padding: 32px;
      background: linear-gradient(to bottom, #F9FAFB, #FFFFFF);
    }

    .welcome-card {
      text-align: center;
      max-width: 600px;
      margin: 60px auto;
      padding: 48px;
      background: white;
      border-radius: 20px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
    }

    .welcome-icon {
      width: 80px;
      height: 80px;
      margin: 0 auto 24px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .welcome-icon mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: white;
    }

    .welcome-card h3 {
      font-size: 28px;
      font-weight: 700;
      margin: 0 0 12px;
      color: #111827;
    }

    .welcome-card p {
      font-size: 16px;
      color: #6B7280;
      line-height: 1.6;
      margin: 0 0 32px;
    }

    .quick-questions {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .quick-questions button {
      justify-content: flex-start;
      text-align: left;
      padding: 16px 20px;
      border: 2px solid #E5E7EB;
      border-radius: 12px;
      font-size: 14px;
      transition: all 0.2s;
    }

    .quick-questions button:hover {
      border-color: #4F46E5;
      background: #F5F3FF;
    }

    .quick-questions button mat-icon {
      margin-right: 12px;
      color: #9CA3AF;
    }

    .message-wrapper {
      margin-bottom: 24px;
      animation: slideIn 0.3s ease-out;
    }

    .message {
      display: flex;
      gap: 12px;
      max-width: 85%;
    }

    .user-message {
      margin-left: auto;
      flex-direction: row-reverse;
    }

    .message-avatar {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .user-avatar {
      background: #4F46E5;
    }

    .user-avatar mat-icon {
      color: white;
      font-size: 24px;
    }

    .assistant-avatar {
      background: linear-gradient(135deg, #06B6D4, #10B981);
    }

    .assistant-avatar mat-icon {
      color: white;
      font-size: 24px;
    }

    .message-bubble {
      flex: 1;
      padding: 16px 20px;
      border-radius: 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    }

    .user-message .message-bubble {
      background: #4F46E5;
      color: white;
      border-bottom-right-radius: 4px;
    }

    .assistant-message .message-bubble {
      background: white;
      border-bottom-left-radius: 4px;
    }

    .message-text {
      font-size: 15px;
      line-height: 1.6;
      word-wrap: break-word;
    }

    .message-time {
      font-size: 12px;
      margin-top: 8px;
      opacity: 0.7;
    }

    .sources-indicator {
      margin-top: 16px;
      padding: 12px 16px;
      background: #F0F9FF;
      border: 1px solid #BAE6FD;
      border-radius: 8px;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: #0369A1;
    }

    .sources-indicator mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: #0284C7;
    }

    .sources-indicator span {
      font-weight: 500;
    }

    .view-hint {
      margin-left: auto;
      font-size: 12px;
      opacity: 0.8;
    }

    .confidence-badge {
      background: #FEF3C7;
      color: #92400E;
      padding: 4px 12px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 700;
    }

    .confidence-badge.high {
      background: #D1FAE5;
      color: #065F46;
    }

    .source-meta {
      display: flex;
      gap: 16px;
      margin-bottom: 12px;
    }

    .meta-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      color: #6B7280;
    }

    .meta-item mat-icon {
      font-size: 16px;
    }

    .loading-bubble {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .typing-indicator {
      display: flex;
      gap: 6px;
    }

    .typing-indicator span {
      width: 8px;
      height: 8px;
      background: #9CA3AF;
      border-radius: 50%;
      animation: bounce 1.4s infinite;
    }

    .typing-indicator span:nth-child(2) {
      animation-delay: 0.2s;
    }

    .typing-indicator span:nth-child(3) {
      animation-delay: 0.4s;
    }

    @keyframes bounce {
      0%, 60%, 100% { transform: translateY(0); }
      30% { transform: translateY(-8px); }
    }

    .loading-text {
      color: #6B7280;
      font-size: 14px;
    }

    .input-section {
      padding: 20px 28px 24px;
      background: white;
      border-top: 1px solid #E5E7EB;
    }

    .input-wrapper {
      display: flex;
      gap: 16px;
      align-items: center;
      background: #F3F4F6;
      border-radius: 16px;
      padding: 8px 8px 8px 20px;
      border: 2px solid transparent;
      transition: all 0.2s ease;
    }

    .input-wrapper:focus-within {
      background: white;
      border-color: #4F46E5;
      box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.1);
    }

    .question-field {
      flex: 1;
    }

    .question-field ::ng-deep .mat-mdc-form-field-subscript-wrapper {
      display: none;
    }

    .question-field ::ng-deep .mat-mdc-text-field-wrapper {
      background: transparent !important;
      padding: 0 !important;
    }

    .question-field ::ng-deep .mat-mdc-form-field-flex {
      padding: 0 !important;
      align-items: center;
    }

    .question-field ::ng-deep .mdc-notched-outline {
      display: none !important;
    }

    .question-field ::ng-deep .mat-mdc-form-field-infix {
      padding: 8px 0 !important;
      min-height: auto !important;
      border: none !important;
    }

    .question-field ::ng-deep .mat-mdc-floating-label {
      display: none !important;
    }

    .question-field ::ng-deep textarea {
      font-size: 15px;
      line-height: 1.5;
      color: #1F2937;
    }

    .question-field ::ng-deep textarea::placeholder {
      color: #9CA3AF;
    }

    .send-button {
      flex-shrink: 0;
      width: 48px !important;
      height: 48px !important;
      box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
      transition: all 0.2s ease;
    }

    .send-button:hover:not(:disabled) {
      transform: scale(1.05);
      box-shadow: 0 6px 16px rgba(79, 70, 229, 0.4);
    }

    .send-button:disabled {
      background: #D1D5DB !important;
      box-shadow: none;
    }

    .send-button mat-icon {
      font-size: 22px;
      width: 22px;
      height: 22px;
    }

    @keyframes slideIn {
      from {
        opacity: 0;
        transform: translateY(10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @media (max-width: 768px) {
      .chat-wrapper {
        border-radius: 0;
      }

      .message {
        max-width: 95%;
      }
    }
  `]
})
export class ChatComponent implements OnInit, AfterViewChecked {
  @Input() projectId!: string;
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;

  messages: ChatMessage[] = [];
  currentQuestion = '';
  loading = false;
  retrievalStrategy = 'hybrid';
  private shouldScroll = false;

  sampleQuestions = [
    'Which language is this code written in?',
    'Show me the main application flow',
    'Explain the authentication mechanism',
    'Where are the API endpoints defined?'
  ];

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.messages.push({
      role: 'assistant',
      content: 'Welcome! Ask me anything about your codebase.',
      timestamp: new Date()
    });
  }

  ngAfterViewChecked() {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  canSend(): boolean {
    return this.currentQuestion.trim().length > 0 && !this.loading;
  }

  onEnter(event: any) {
    if (event.shiftKey) {
      return;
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

    this.messages.push({
      role: 'user',
      content: question,
      timestamp: new Date()
    });

    this.loading = true;
    this.shouldScroll = true;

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

        this.shouldScroll = true;
      },
      error: (error) => {
        this.loading = false;
        
        this.messages.push({
          role: 'assistant',
          content: '❌ Sorry, I encountered an error: ' + error.error?.detail || error.message,
          timestamp: new Date()
        });
        
        this.shouldScroll = true;
      }
    });
  }

  getFileName(path: string): string {
    return path.split(/[/\\]/).pop() || path;
  }

  truncateCode(code: string): string {
    return code.length > 500 ? code.substring(0, 500) + '\n...' : code;
  }

  formatMarkdown(text: string): string {
    return text
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br>');
  }

  formatTime(date: Date): string {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  }

  scrollToBottom() {
    try {
      this.messagesContainer.nativeElement.scrollTop = 
        this.messagesContainer.nativeElement.scrollHeight;
    } catch(err) { }
  }
}
