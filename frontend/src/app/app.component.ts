import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <div class="app-container">
      <!-- Header -->
      <header class="app-header">
        <div class="header-content">
          <div class="logo-section">
            <div class="logo-icon">
              <mat-icon>terminal</mat-icon>
            </div>
            <div class="logo-text">
              <h1 class="app-title">CodeBase Expert</h1>
              <p class="app-subtitle">AI-Powered Code Intelligence</p>
            </div>
          </div>
          <div class="header-actions">
            <button mat-button class="nav-btn" *ngIf="currentStep === 'chat'" (click)="resetUpload()">
              <mat-icon>upload</mat-icon>
              New Project
            </button>
          </div>
        </div>
      </header>

      <!-- Main Content -->
      <main class="main-content">
        <div class="container">
          <!-- Hero Section -->
          <div class="hero-section scale-in" *ngIf="currentStep === 'upload'">
            <div class="hero-badge">✨ Powered by Advanced RAG</div>
            <h1 class="hero-title">Understand Any Codebase<br/>in Seconds</h1>
            <p class="hero-subtitle">
              Upload your code and ask questions in natural language.<br/>
              Get instant insights powered by AI and vector search.
            </p>
            <div class="hero-features">
              <div class="feature-item">
                <mat-icon>code</mat-icon>
                <span>Multi-Language</span>
              </div>
              <div class="feature-item">
                <mat-icon>psychology</mat-icon>
                <span>Smart Analysis</span>
              </div>
              <div class="feature-item">
                <mat-icon>flash_on</mat-icon>
                <span>Instant Answers</span>
              </div>
            </div>
          </div>

          <!-- Upload Step -->
          <div *ngIf="currentStep === 'upload'" class="fade-in">
            <app-upload (uploadComplete)="onUploadComplete($event)"></app-upload>
          </div>

          <!-- Chat Step -->
          <div *ngIf="currentStep === 'chat'" class="fade-in">
            <app-chat [projectId]="projectId"></app-chat>
          </div>
        </div>
      </main>

      <!-- Footer -->
      <footer class="app-footer">
        <div class="footer-content">
          <p class="footer-text">Built with LangChain • ChromaDB • Groq • Angular</p>
          <p class="footer-copyright">© 2026 CodeBase Expert</p>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    .app-header {
      background: rgba(255, 255, 255, 0.98);
      backdrop-filter: blur(10px);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      position: sticky;
      top: 0;
      z-index: 1000;
      border-bottom: 1px solid rgba(0, 0, 0, 0.05);
    }

    .header-content {
      max-width: 1400px;
      margin: 0 auto;
      padding: 16px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .logo-section {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .logo-icon {
      width: 48px;
      height: 48px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
    }

    .logo-icon mat-icon {
      color: white;
      font-size: 28px;
      width: 28px;
      height: 28px;
    }

    .logo-text {
      display: flex;
      flex-direction: column;
    }

    .app-title {
      font-size: 22px;
      font-weight: 700;
      color: #1F2937;
      margin: 0;
      line-height: 1.2;
    }

    .app-subtitle {
      font-size: 13px;
      color: #6B7280;
      margin: 0;
      font-weight: 500;
    }

    .header-actions {
      display: flex;
      gap: 12px;
    }

    .nav-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 500;
    }

    .main-content {
      flex: 1;
      padding: 48px 20px;
    }

    .hero-section {
      text-align: center;
      margin-bottom: 64px;
      padding: 32px 0;
    }

    .hero-badge {
      display: inline-block;
      background: rgba(255, 255, 255, 0.25);
      backdrop-filter: blur(10px);
      color: white;
      padding: 8px 20px;
      border-radius: 50px;
      font-size: 14px;
      font-weight: 600;
      margin-bottom: 24px;
      border: 1px solid rgba(255, 255, 255, 0.3);
    }

    .hero-title {
      font-size: 56px;
      font-weight: 800;
      color: white;
      margin-bottom: 24px;
      text-shadow: 0 2px 20px rgba(0, 0, 0, 0.2);
      line-height: 1.2;
      letter-spacing: -0.02em;
    }

    .hero-subtitle {
      font-size: 20px;
      color: rgba(255, 255, 255, 0.95);
      line-height: 1.6;
      max-width: 700px;
      margin: 0 auto 40px;
      font-weight: 400;
    }

    .hero-features {
      display: flex;
      justify-content: center;
      gap: 48px;
      margin-top: 48px;
    }

    .feature-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      color: white;
    }

    .feature-item mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 12px;
      padding: 10px;
    }

    .feature-item span {
      font-size: 14px;
      font-weight: 600;
    }

    .app-footer {
      background: rgba(255, 255, 255, 0.98);
      backdrop-filter: blur(10px);
      border-top: 1px solid rgba(0, 0, 0, 0.05);
      padding: 24px;
    }

    .footer-content {
      max-width: 1400px;
      margin: 0 auto;
      display: flex;
      justify-content: space-between;
      align-items: center;
      color: #6B7280;
      font-size: 13px;
    }

    .footer-text {
      margin: 0;
      font-weight: 500;
    }

    .footer-copyright {
      margin: 0;
    }

    @media (max-width: 768px) {
      .hero-title {
        font-size: 36px;
      }

      .hero-features {
        flex-direction: column;
        gap: 24px;
      }

      .footer-content {
        flex-direction: column;
        gap: 12px;
        text-align: center;
      }
    }
  `]
})
export class AppComponent {
  currentStep: 'upload' | 'chat' = 'upload';
  projectId = '';

  onUploadComplete(result: any) {
    this.projectId = result.projectId || result.project_id;
    this.currentStep = 'chat';
  }

  resetUpload() {
    this.currentStep = 'upload';
    this.projectId = '';
  }
}
