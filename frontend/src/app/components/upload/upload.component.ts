/**
 * Modern Upload Component with Professional UI
 */

import { Component, EventEmitter, Output } from '@angular/core';
import { ApiService, UploadResponse } from '../../services/api.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-upload',
  template: `
    <div class="upload-container">
      <div class="upload-card">
        <!-- Header -->
        <div class="card-header">
          <div class="header-icon">
            <mat-icon>upload_file</mat-icon>
          </div>
          <h2>Upload Your Codebase</h2>
          <p>Get instant AI-powered insights into your code</p>
        </div>

        <!-- Configuration -->
        <div class="config-section">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Project Name</mat-label>
            <input matInput [(ngModel)]="projectId" placeholder="my-awesome-project">
            <mat-icon matPrefix>label</mat-icon>
            <mat-hint>Choose a memorable name for your project</mat-hint>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Chunking Strategy</mat-label>
            <mat-select [(ngModel)]="chunkingStrategy">
              <mat-option value="hybrid">
                <div class="option-content">
                  <mat-icon>auto_awesome</mat-icon>
                  <div>
                    <div class="option-title">Hybrid</div>
                    <div class="option-desc">Recommended - Best of all strategies</div>
                  </div>
                </div>
              </mat-option>
              <mat-option value="function_level">
                <div class="option-content">
                  <mat-icon>functions</mat-icon>
                  <div>
                    <div class="option-title">Function Level</div>
                    <div class="option-desc">Split by function boundaries</div>
                  </div>
                </div>
              </mat-option>
              <mat-option value="semantic">
                <div class="option-content">
                  <mat-icon>psychology</mat-icon>
                  <div>
                    <div class="option-title">Semantic</div>
                    <div class="option-desc">Intelligent context-aware splitting</div>
                  </div>
                </div>
              </mat-option>
              <mat-option value="fixed_size">
                <div class="option-content">
                  <mat-icon>straighten</mat-icon>
                  <div>
                    <div class="option-title">Fixed Size</div>
                    <div class="option-desc">Equal-sized chunks</div>
                  </div>
                </div>
              </mat-option>
            </mat-select>
            <mat-icon matPrefix>settings</mat-icon>
            <mat-hint>How to split your code for analysis</mat-hint>
          </mat-form-field>
        </div>

        <!-- Upload Area -->
        <div class="dropzone"
             [class.dragging]="isDragging"
             [class.has-files]="selectedFiles.length > 0"
             (drop)="onDrop($event)"
             (dragover)="onDragOver($event)"
             (dragleave)="onDragLeave($event)"
             (click)="fileInput.click()">
          
          <div *ngIf="selectedFiles.length === 0" class="dropzone-empty">
            <div class="upload-illustration">
              <mat-icon>cloud_upload</mat-icon>
            </div>
            <h3>Drag & Drop Files Here</h3>
            <p>or click to browse from your computer</p>
            <div class="supported-files">
              <span class="file-badge">.py</span>
              <span class="file-badge">.js</span>
              <span class="file-badge">.ts</span>
              <span class="file-badge">.java</span>
              <span class="file-badge">.cpp</span>
              <span class="more">+5 more</span>
            </div>
          </div>

          <div *ngIf="selectedFiles.length > 0" class="dropzone-files">
            <div class="files-header">
              <span class="files-count">
                <mat-icon>description</mat-icon>
                {{ selectedFiles.length }} file{{ selectedFiles.length > 1 ? 's' : '' }} selected
              </span>
              <button mat-button color="warn" (click)="clearFiles($event)">
                <mat-icon>clear_all</mat-icon>
                Clear All
              </button>
            </div>
            <div class="files-grid">
              <div *ngFor="let file of selectedFiles" class="file-item">
                <mat-icon class="file-type-icon">insert_drive_file</mat-icon>
                <div class="file-info">
                  <span class="file-name">{{ file.name }}</span>
                  <span class="file-size">{{ formatFileSize(file.size) }}</span>
                </div>
                <button mat-icon-button (click)="removeFile(file, $event)" class="remove-btn">
                  <mat-icon>close</mat-icon>
                </button>
              </div>
            </div>
          </div>

          <input #fileInput
                 type="file"
                 multiple
                 style="display: none"
                 (change)="onFileSelected($event)"
                 accept=".py,.js,.ts,.tsx,.jsx,.java,.cpp,.c,.h,.hpp,.go,.rs,.rb,.php,.cs">
        </div>

        <!-- Action Button -->
        <button mat-raised-button
                color="primary"
                class="upload-btn"
                [disabled]="!canUpload() || uploading"
                (click)="upload()">
          <mat-spinner *ngIf="uploading" diameter="20" class="btn-spinner"></mat-spinner>
          <mat-icon *ngIf="!uploading">rocket_launch</mat-icon>
          {{ uploading ? 'Processing...' : 'Start Analysis' }}
        </button>

        <!-- Progress -->
        <div *ngIf="uploading" class="progress-section">
          <mat-progress-bar mode="indeterminate" color="primary"></mat-progress-bar>
          <p class="progress-text">
            <mat-icon class="spinning">autorenew</mat-icon>
            Analyzing your codebase...
          </p>
        </div>

        <!-- Success Result -->
        <div *ngIf="uploadResult && !uploading" class="result-card success-card">
          <div class="result-icon">
            <mat-icon>check_circle</mat-icon>
          </div>
          <h3>Upload Successful!</h3>
          <div class="result-stats">
            <div class="stat-item">
              <span class="stat-value">{{ uploadResult.files_processed }}</span>
              <span class="stat-label">Files Processed</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ uploadResult.chunks_created }}</span>
              <span class="stat-label">Chunks Created</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ uploadResult.processing_time_seconds }}s</span>
              <span class="stat-label">Processing Time</span>
            </div>
          </div>
          <p class="redirect-text">Redirecting to chat interface...</p>
        </div>
      </div>

      <!-- Info Cards -->
      <div class="info-cards">
        <div class="info-card">
          <mat-icon>security</mat-icon>
          <h4>Secure & Private</h4>
          <p>Your code is processed locally and never stored permanently</p>
        </div>
        <div class="info-card">
          <mat-icon>speed</mat-icon>
          <h4>Lightning Fast</h4>
          <p>Advanced vector search provides instant answers</p>
        </div>
        <div class="info-card">
          <mat-icon>language</mat-icon>
          <h4>Multi-Language</h4>
          <p>Supports 10+ programming languages out of the box</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .upload-container {
      max-width: 900px;
      margin: 0 auto;
    }

    .upload-card {
      background: white;
      border-radius: 24px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
      padding: 48px;
      margin-bottom: 32px;
    }

    .card-header {
      text-align: center;
      margin-bottom: 40px;
    }

    .header-icon {
      width: 80px;
      height: 80px;
      margin: 0 auto 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 8px 24px rgba(102, 126, 234, 0.3);
    }

    .header-icon mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: white;
    }

    .card-header h2 {
      font-size: 32px;
      font-weight: 700;
      color: #111827;
      margin: 0 0 8px;
    }

    .card-header p {
      font-size: 16px;
      color: #6B7280;
      margin: 0;
    }

    .config-section {
      margin-bottom: 32px;
    }

    .full-width {
      width: 100%;
      margin-bottom: 20px;
    }

    .option-content {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 0;
    }

    .option-content mat-icon {
      color: #6B7280;
    }

    .option-title {
      font-weight: 600;
      color: #111827;
    }

    .option-desc {
      font-size: 12px;
      color: #9CA3AF;
    }

    .dropzone {
      border: 3px dashed #E5E7EB;
      border-radius: 20px;
      padding: 48px 32px;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      background: #F9FAFB;
      margin-bottom: 24px;
    }

    .dropzone:hover {
      border-color: #4F46E5;
      background: #F5F3FF;
      transform: translateY(-2px);
    }

    .dropzone.dragging {
      border-color: #4F46E5;
      background: #EEF2FF;
      border-style: solid;
      box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.1);
    }

    .dropzone.has-files {
      padding: 24px;
      background: white;
      border-color: #D1D5DB;
    }

    .dropzone-empty {
      padding: 20px;
    }

    .upload-illustration mat-icon {
      font-size: 80px;
      width: 80px;
      height: 80px;
      color: #9CA3AF;
      margin-bottom: 16px;
    }

    .dropzone-empty h3 {
      font-size: 20px;
      font-weight: 600;
      color: #374151;
      margin: 0 0 8px;
    }

    .dropzone-empty p {
      font-size: 14px;
      color: #6B7280;
      margin: 0 0 24px;
    }

    .supported-files {
      display: flex;
      justify-content: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .file-badge {
      background: #F3F4F6;
      color: #4B5563;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 600;
      font-family: 'JetBrains Mono', monospace;
    }

    .more {
      color: #9CA3AF;
      font-size: 13px;
      padding: 6px 12px;
    }

    .files-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      padding-bottom: 12px;
      border-bottom: 1px solid #E5E7EB;
    }

    .files-count {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 600;
      color: #374151;
    }

    .files-count mat-icon {
      color: #6B7280;
    }

    .files-grid {
      max-height: 300px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .file-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      background: #F9FAFB;
      border-radius: 12px;
      border: 1px solid #E5E7EB;
      transition: all 0.2s;
    }

    .file-item:hover {
      background: #F3F4F6;
      border-color: #D1D5DB;
    }

    .file-type-icon {
      color: #6B7280;
      flex-shrink: 0;
    }

    .file-info {
      flex: 1;
      text-align: left;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .file-name {
      font-size: 14px;
      font-weight: 600;
      color: #111827;
      word-break: break-word;
    }

    .file-size {
      font-size: 12px;
      color: #9CA3AF;
    }

    .remove-btn {
      color: #EF4444;
      flex-shrink: 0;
    }

    .upload-btn {
      width: 100%;
      height: 56px;
      font-size: 16px;
      font-weight: 600;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
      transition: all 0.3s;
    }

    .upload-btn:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(79, 70, 229, 0.4);
    }

    .btn-spinner {
      display: inline-block;
      margin-right: 8px;
    }

    .progress-section {
      margin-top: 24px;
      padding: 24px;
      background: #F9FAFB;
      border-radius: 12px;
    }

    .progress-text {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin: 16px 0 0;
      color: #6B7280;
      font-weight: 500;
    }

    .spinning {
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    .result-card {
      margin-top: 24px;
      padding: 32px;
      border-radius: 16px;
      text-align: center;
    }

    .success-card {
      background: linear-gradient(135deg, #D1FAE5 0%, #A7F3D0 100%);
      border: 2px solid #10B981;
    }

    .result-icon {
      width: 60px;
      height: 60px;
      margin: 0 auto 16px;
      background: #10B981;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .result-icon mat-icon {
      font-size: 36px;
      width: 36px;
      height: 36px;
      color: white;
    }

    .result-card h3 {
      font-size: 24px;
      font-weight: 700;
      color: #065F46;
      margin: 0 0 24px;
    }

    .result-stats {
      display: flex;
      justify-content: center;
      gap: 48px;
      margin-bottom: 20px;
    }

    .stat-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .stat-value {
      font-size: 32px;
      font-weight: 800;
      color: #047857;
    }

    .stat-label {
      font-size: 13px;
      color: #065F46;
      font-weight: 600;
    }

    .redirect-text {
      color: #059669;
      font-size: 14px;
      margin: 0;
      font-weight: 500;
    }

    .info-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
    }

    .info-card {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      padding: 24px;
      border-radius: 16px;
      text-align: center;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    }

    .info-card mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
      color: #4F46E5;
      margin-bottom: 12px;
    }

    .info-card h4 {
      font-size: 16px;
      font-weight: 700;
      color: #111827;
      margin: 0 0 8px;
    }

    .info-card p {
      font-size: 14px;
      color: #6B7280;
      margin: 0;
      line-height: 1.5;
    }

    @media (max-width: 768px) {
      .upload-card {
        padding: 32px 24px;
      }

      .result-stats {
        flex-direction: column;
        gap: 20px;
      }

      .info-cards {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class UploadComponent {
  @Output() uploadComplete = new EventEmitter<{ projectId: string }>();

  projectId = '';
  chunkingStrategy = 'hybrid';
  selectedFiles: File[] = [];
  uploading = false;
  isDragging = false;
  uploadResult: UploadResponse | null = null;

  constructor(
    private apiService: ApiService,
    private snackBar: MatSnackBar
  ) {
    this.projectId = `project_${Date.now()}`;
  }

  onFileSelected(event: any) {
    const files = Array.from(event.target.files) as File[];
    this.addFiles(files);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;

    if (event.dataTransfer?.files) {
      const files = Array.from(event.dataTransfer.files);
      this.addFiles(files);
    }
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  addFiles(files: File[]) {
    this.selectedFiles = [...this.selectedFiles, ...files];
  }

  removeFile(file: File, event: Event) {
    event.stopPropagation();
    this.selectedFiles = this.selectedFiles.filter(f => f !== file);
  }

  clearFiles(event: Event) {
    event.stopPropagation();
    this.selectedFiles = [];
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }

  canUpload(): boolean {
    return this.projectId.length > 0 && this.selectedFiles.length > 0;
  }

  upload() {
    if (!this.canUpload()) return;

    this.uploading = true;
    this.uploadResult = null;

    this.apiService.uploadCodebase(
      this.selectedFiles,
      this.projectId,
      this.chunkingStrategy
    ).subscribe({
      next: (result) => {
        this.uploading = false;
        this.uploadResult = result;
        
        this.snackBar.open('✅ Upload successful! Preparing your workspace...', 'Close', {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'top'
        });

        setTimeout(() => {
          this.uploadComplete.emit({ projectId: this.projectId });
        }, 2500);
      },
      error: (error) => {
        this.uploading = false;
        const errorMsg = error.error?.detail || error.message || 'Unknown error';
        this.snackBar.open('❌ Upload failed: ' + errorMsg, 'Close', {
          duration: 5000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['error-snackbar']
        });
        console.error('Upload error:', error);
      }
    });
  }
}
